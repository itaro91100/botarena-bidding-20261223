// Deterministic BotArena bidding strategy.
//
// Short note: a bid is only ever placed when it can be valid -- the order
// fits in the capacity left on the line and its ceiling is strictly above
// the delivery cost of 3 points per capacity unit. Every other moment is
// a pass, so no answer can break a bid rule. When a valid bid exists the
// price starts one point above cost and keeps a share of the remaining
// room to the ceiling. That share grows when capacity is scarce relative
// to the orders still to come (protecting margin on the units that are
// left) and shrinks late in the duel or when capacity is plentiful
// (competing harder while units would otherwise go unused). Large,
// high-ceiling orders earn a slightly keener price because they convert
// capacity into profit in one win; thin-margin orders stay near the
// ceiling side of their small room. Seat 2 bids one point keener than
// seat 1 at the same moment, because seat 1 wins equal bids, so seat 2
// must be strictly lower to take an order, while seat 1 can hold a point
// of margin and still win ties. The result is clamped into the valid
// interval, so the bid is always a whole number above cost and at or
// below the ceiling. There is no randomness and no clock: the same input
// file always produces the same answer file, byte for byte.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

const COST_PER_UNIT = 3;
const TOTAL_ORDERS = 30;
const START_CAPACITY = 24;

function clamp(value: number, low: number, high: number): number {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// Share of the room above cost that we concede toward the ceiling side
// of the interval. Returned as a fraction in [0, 1]: 0 bids cost + 1
// (keenest), 1 bids the ceiling (most margin, least competitive).
function roomShare(m: Moment, cost: number): number {
  const ordersLeft = Math.max(1, TOTAL_ORDERS - m.order + 1);
  // Capacity per remaining order: near 24/30 early, falling as we spend.
  const capacityPerOrder = m.capacity / ordersLeft;
  // Scarcity: 0 when we could take almost everything left, 1 when the
  // units left cover only a small slice of the orders still to come.
  const scarcity = clamp(1 - capacityPerOrder / 2.4, 0, 1);
  // Margin density: profit available per capacity unit at the ceiling.
  const marginPerUnit = (m.ceiling - cost) / m.size;
  const rich = clamp(marginPerUnit / 6, 0, 1);
  // Endgame pressure: unused capacity is worthless after order 30.
  const late = clamp((m.order - 20) / 10, 0, 1);

  let share = 0.34 + 0.38 * scarcity - 0.16 * late - 0.10 * rich;
  // Keep the last units for orders that pay well for them: when only a
  // few units remain and this order is thin, hold margin instead of
  // spending scarce capacity cheaply.
  if (m.capacity <= 5 && marginPerUnit < 2) share += 0.18;
  // A big order that pays richly is worth winning outright.
  if (m.size >= 4 && marginPerUnit >= 3) share -= 0.08;
  return clamp(share, 0.05, 0.92);
}

function decide(m: Moment): string {
  const cost = COST_PER_UNIT * m.size;
  // No valid bid exists: the order does not fit, or the ceiling does
  // not clear the cost. Passing is the only correct answer there.
  if (m.size > m.capacity) return "pass";
  if (m.ceiling <= cost) return "pass";

  const low = cost + 1;
  const room = m.ceiling - low;
  let bid = low + Math.floor(room * roomShare(m, cost));
  // Seat 1 wins equal bids, so seat 2 shades one point keener and
  // seat 1 can keep that point of margin.
  if (m.seat === 2 && bid > low) bid -= 1;
  bid = clamp(bid, low, m.ceiling);
  return String(bid);
}

function parseMoments(text: string): Moment[] {
  const lines = text.split("\n");
  const moments: Moment[] = [];
  let expected = -1;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === "") continue;
    if (expected < 0) {
      expected = Number.parseInt(line, 10);
      continue;
    }
    const parts = line.split(/\s+/).map((p) => Number.parseInt(p, 10));
    if (parts.length !== 5 || parts.some((p) => Number.isNaN(p))) continue;
    moments.push({
      order: parts[0],
      size: parts[1],
      ceiling: parts[2],
      capacity: parts[3],
      seat: parts[4],
    });
    if (moments.length >= expected) break;
  }
  return moments;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const inputs = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (inputs.length === 0) return;
  const name = inputs[0];
  const text = readFileSync(join(inputDir, name), "utf8");
  const moments = parseMoments(text);
  const answers = moments.map(decide);
  mkdirSync(outputDir, { recursive: true });
  const outName = name.slice(0, -".in".length) + ".out";
  writeFileSync(join(outputDir, outName), answers.join("\n") + "\n", "utf8");
}

main();
