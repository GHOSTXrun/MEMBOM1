# zats website

The public website is served from `main` by GitHub Pages at
`https://zatsmodel.run/`. The apex DNS points to GitHub Pages and the `CNAME`
file binds this repository to the custom domain. The generated site uses root
paths so that all routes and assets work on that domain.

## Official CA announcement

The live source is Vercel Edge Config `zats-ca-live`
(`ecfg_dmtpsd8k5nochj9nccj1fsuzwcxk`), item `official_ca`. The website
reads this item directly with a read-only token. The matching `ca.json` on
the separate `ca-live` branch is a fallback and audit record. Neither update
requires a GitHub Pages rebuild.

To announce a Mint or return to TBA, update the Edge Config item first, then
update `ca-live/ca.json` with the same record. Increase `revision` and change
`updatedAt` for each announcement. The write credential belongs in the Vercel
account or a local authenticated CLI session, never in this public repository.

```json
{"status":"tba","ca":null,"updatedAt":"2026-11-27T00:00:00Z","revision":1}
```

For a published Solana Mint, use `"status":"live"` and put the full Mint
address in `ca`. Verify the Mint on Solana mainnet before publishing it.

Visible pages poll Edge Config every two seconds and check again on focus.
Vercel's propagation and the visitor's network determine actual visibility;
the two-second interval is not a delivery guarantee. If Edge Config is
unavailable, the page falls back to the GitHub record. GitHub's raw file is
cached and should not be used as the primary real-time feed.

The chart, current price, holders, and trades use the existing public market
API at `zatoshi-model.com`. The price readout uses its Birdeye overview route
because its older RPC-based price route currently fails. The site's zats
protocol claims and calculated fields still require the actual zats program;
they are not verified by testing an unrelated token address.
