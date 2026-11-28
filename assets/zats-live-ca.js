const edgeFeed = 'https://edge-config.vercel.com/ecfg_dmtpsd8k5nochj9nccj1fsuzwcxk/item/official_ca';
// This token is read-only and can access only the public CA announcement config.
const edgeReadToken = 'fc7b2f01-5b3d-4889-ba0e-8b9d289d857a';
const rawFeed = 'https://raw.githubusercontent.com/dellmodrun/ZATSMODEL/ca-live/ca.json';
const apiFeed = 'https://api.github.com/repos/dellmodrun/ZATSMODEL/contents/ca.json?ref=ca-live';
const addressPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function subscribeOfficialMint(onMint) {
  let latestRevision = -1;
  let currentMint = null;
  let stopped = false;
  let edgePending = false;
  let fallbackPending = false;
  let edgeFailure = 0;

  function accept(record) {
    if (!record || !Number.isSafeInteger(record.revision) || record.revision < latestRevision) return;
    if (record.status !== 'tba' && record.status !== 'live') return;
    const mint = record.status === 'tba' ? null : record.ca;
    if (mint !== null && (typeof mint !== 'string' || !addressPattern.test(mint))) return;
    if (stopped) return;
    latestRevision = record.revision;
    if (mint !== currentMint) {
      currentMint = mint;
      onMint(mint);
    }
  }

  async function getJson(url, headers = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`, {
        cache: 'no-store',
        headers,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`CA feed HTTP ${response.status}`);
      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  async function refreshEdge() {
    if (stopped || edgePending || document.hidden) return;
    edgePending = true;
    try {
      accept(await getJson(edgeFeed, { Authorization: `Bearer ${edgeReadToken}` }));
      edgeFailure = 0;
    } catch (_) {
      edgeFailure += 1;
      if (edgeFailure === 1 || edgeFailure % 15 === 0) void refreshFallback();
    } finally {
      edgePending = false;
    }
  }

  async function refreshFallback() {
    if (stopped || fallbackPending || document.hidden) return;
    fallbackPending = true;
    try {
      const file = await getJson(apiFeed);
      if (typeof file.content !== 'string') throw new Error('CA file missing');
      accept(JSON.parse(atob(file.content.replace(/\s/g, ''))));
    } catch (_) {
      try { accept(await getJson(rawFeed)); } catch (_) { /* Retain the last verified CA. */ }
    } finally {
      fallbackPending = false;
    }
  }

  function onVisible() { if (!document.hidden) void refreshEdge(); }
  void refreshEdge();
  const timer = setInterval(refreshEdge, 2000);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('focus', onVisible);
  window.addEventListener('online', onVisible);

  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('focus', onVisible);
    window.removeEventListener('online', onVisible);
  };
}
