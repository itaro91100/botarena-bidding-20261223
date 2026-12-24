# botarena-bidding-20261223

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/itaro91100/botarena-bidding-20261223/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/itaro91100/botarena-bidding-20261223/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery
duel, written for make.fun's "Write a deterministic BotArena bidding
strategy" bounty.

## How it chooses a bid

The program reads the moments of duels from the single input file and
answers each line on its own: `pass`, or a whole-number bid.

- It only bids when a valid bid exists: the order's size fits in the
  capacity left on that line, and the price ceiling is strictly above
  the delivery cost of 3 points per capacity unit. Otherwise it
  passes, which is the only correct answer when no valid bid exists.
- When it bids, the price starts one point above cost and keeps a
  share of the remaining room up to the ceiling. The share rises when
  capacity is scarce relative to the orders still to come, protecting
  margin on the last units, and falls late in the duel or when
  capacity is plentiful, competing harder while units would otherwise
  go unused.
- Large orders with a rich margin per unit get a slightly keener
  price; thin orders near the end of the capacity keep more margin.
- Seat 2 bids one point keener than seat 1 at the same moment, because
  seat 1 wins equal bids: seat 2 must be strictly lower to win, while
  seat 1 can hold that point and still win ties.
- Every bid is clamped into the valid interval (above cost, at or
  below the ceiling), so no answer can break a bid rule.

## Determinism

There is no randomness and no clock anywhere in the strategy: each
answer is a pure function of the five numbers on its line, so running
the program twice on the same input writes the same answer file, byte
for byte.

## Run it

```sh
node main.ts
```

The program reads the one `.in` file in `MAKEFUN_INPUT_DIR` (falling
back to `/input`) and writes the matching `.out` file in
`MAKEFUN_OUTPUT_DIR` (falling back to `/output`), one answer per
moment, in order. It needs Node.js 22 or later and nothing installed:
only Node's built-in modules are used.

## Licence

MIT. See [LICENSE](LICENSE).
