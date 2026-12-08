// btc-tomorrow-call — BTC Tomorrow: Sharpest Price Call Wins
//
// A small deterministic program: it derives one committed long call for
// tomorrow's BTC price from an embedded snapshot of real daily closes and
// writes it to /output/entry.txt. No network access, no randomness, no
// clock reads — the same snapshot always produces the same call.
//
// Thesis: after a steep multi-day flush, a fast snap-back off the washout
// low squeezes shorts, so price runs to the next round number. The call is
// dead on a daily close back below the washout low (rounded down).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

type DailyClose = { date: string; close: number };

// Real CoinGecko daily closes (USD), fetched 2026-12-08 ~18:51 WIB.
const CLOSES: DailyClose[] = [
  { date: "2026-11-25", close: 59759 },
  { date: "2026-11-26", close: 60374 },
  { date: "2026-11-27", close: 60510 },
  { date: "2026-11-28", close: 59872 },
  { date: "2026-11-29", close: 59331 },
  { date: "2026-11-30", close: 59963 },
  { date: "2026-12-01", close: 59552 },
  { date: "2026-12-02", close: 59633 },
  { date: "2026-12-03", close: 58890 },
  { date: "2026-12-04", close: 52886 },
  { date: "2026-12-05", close: 45365 },
  { date: "2026-12-06", close: 43042 },
  { date: "2026-12-07", close: 46403 },
  { date: "2026-12-08", close: 47418 },
];

// Live price at build time (USD), same snapshot as the closes above.
const NOW = 47847;

// The flush ran over three daily closes (Dec 4-6), so the last close
// before it sits three entries ahead of the washout low in the array.
const FLUSH_CLOSES = 3;
// Direction rule thresholds: a flush of at least 20% followed by a
// bounce of at least 8% off the low, while price is still below the
// pre-flush close, means long toward the next round number.
const FLUSH_MIN = 0.2;
const BOUNCE_MIN = 0.08;
// Target: next $5,000 round number above the current price.
// Invalidation: the washout low rounded down to the nearest $1,000.
const TARGET_STEP = 5000;
const INVALIDATION_STEP = 1000;
// Gate bounds from the competition rules: the entry text must be
// 1-400 characters of non-blank UTF-8 text.
const MIN_ENTRY_CHARS = 1;
const MAX_ENTRY_CHARS = 400;

function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

function main(): void {
  // Washout low: the lowest daily close in the snapshot.
  let lowIndex = 0;
  for (let i = 1; i < CLOSES.length; i++) {
    if (CLOSES[i].close < CLOSES[lowIndex].close) lowIndex = i;
  }
  const low = CLOSES[lowIndex];
  const preFlush = CLOSES[lowIndex - FLUSH_CLOSES];

  // Flush: how far the low fell from the last close before the flush.
  const flushPct = (low.close - preFlush.close) / preFlush.close;
  // Bounce: how far price has already snapped back off the low.
  const bouncePct = (NOW - low.close) / low.close;

  const flushSize = Math.round(Math.abs(flushPct) * 100);
  const bounceSize = Math.round(bouncePct * 100);
  const target = Math.ceil(NOW / TARGET_STEP) * TARGET_STEP;
  const invalidation = Math.floor(low.close / INVALIDATION_STEP) * INVALIDATION_STEP;

  // Committed direction: long only when the flush was deep, the bounce
  // is already strong, and price has not yet reclaimed the pre-flush
  // close — otherwise the snap-back thesis does not hold and there is
  // no call to make.
  const isSnapBack =
    flushPct <= -FLUSH_MIN && bouncePct >= BOUNCE_MIN && NOW < preFlush.close;
  if (!isSnapBack) {
    throw new Error("Snapshot does not show a flush-then-snap-back setup");
  }

  const call =
    `Bitcoin runs to ${formatUsd(target)} tomorrow — the snap-back off the ` +
    `${formatUsd(low.close)} washout low is squeezing shorts after a ` +
    `${flushSize}% three-day flush. ` +
    `Dead on a daily close below ${formatUsd(invalidation)}.`;

  // Gate: reject any call outside the competition's 1-400 char window.
  const tooShort = call.length < MIN_ENTRY_CHARS;
  const tooLong = call.length > MAX_ENTRY_CHARS;
  if (tooShort || tooLong || call.trim().length === 0) {
    throw new Error(
      `Call is ${call.length} chars, outside the ${MIN_ENTRY_CHARS}-${MAX_ENTRY_CHARS} gate`,
    );
  }

  const outPath = resolve(process.env.OUTPUT_PATH ?? "/output/entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, call, "utf8");
  console.log(call);
}

main();
