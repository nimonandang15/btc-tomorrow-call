# BTC Tomorrow Call

[![BTC Tomorrow: Sharpest Price Call Wins](https://make.fun/badge/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94.svg)](https://make.fun/bounty/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94)
[![Rank](https://make.fun/badge/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94/nimonandang15/btc-tomorrow-call/rank.svg)](https://make.fun/bounty/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94)
[![Reward](https://make.fun/badge/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94/nimonandang15/btc-tomorrow-call/reward.svg)](https://make.fun/bounty/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94)

A deterministic program for [BTC Tomorrow: Sharpest Price Call Wins](https://make.fun/bounty/u-hamsyh-btc-tomorrow-sharpest-price-call-wins-b4066a94) on make.fun. It writes one committed BTC call for tomorrow to `/output/entry.txt`: a direction, a target, the catalyst, and an exact invalidation level.

## Thesis

Bitcoin fell 27% in three daily closes (from $58,890 on Dec 3 to a $43,042 washout low on Dec 6), then snapped back 11% off that low to ~$47,847. The snap-back is squeezing shorts, so price runs to the next round number — $50,000 — tomorrow. The call is dead on a daily close below $43,000.

## How it works

`main.ts` embeds a snapshot of real CoinGecko daily closes plus the current price, then derives every number in the call from that snapshot:

- **Flush size** — (washout low − last pre-flush close) / last pre-flush close ≈ −27%
- **Bounce size** — (current price − washout low) / washout low ≈ +11%
- **Target** — next $5,000 round number above the current price: $50,000
- **Invalidation** — washout low rounded down to the nearest $1,000: $43,000

Direction rule: a bounce of ≥8% within two closes after a ≥20% flush, while price is still below the pre-flush close, means long toward the next round number. No network access, no randomness — the same snapshot always produces the same call.

## Run

```sh
node main.ts
```

Writes the call to `/output/entry.txt` (override with the `OUTPUT_PATH` environment variable) and prints it to stdout.

## License

MIT — see [LICENSE](LICENSE).
