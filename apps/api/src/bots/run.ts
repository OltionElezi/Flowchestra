/**
 * Bot runner / monitor.
 *   npm run bots            — run every scenario once, print a report, exit 0/1
 *   npm run bots:watch      — re-run on a loop (monitor), clearing the screen each cycle
 *
 * The bots drive the live API exactly like the web/mobile clients. Start the API first
 * (npm run dev:api) and the database (already provisioned).
 */
import { makeBots, buildScenarios } from './scenarios.js';
import { runScenarios, report } from './harness.js';

const watchArg = process.argv.indexOf('--watch');
const watchSeconds = watchArg >= 0 ? Number(process.argv[watchArg + 1] ?? 12) : 0;

async function cycle(n: number): Promise<boolean> {
  try {
    const bots = await makeBots();
    const scenarios = buildScenarios(bots);
    const results = await runScenarios(scenarios);
    return report(results, { cycle: n || undefined });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('\x1b[31mBot setup failed:\x1b[0m', (err as Error).message, '\n(Is the API running on', process.env.BOTS_API_URL ?? 'http://localhost:4000', '?)');
    return false;
  }
}

async function main() {
  if (!watchSeconds) {
    const ok = await cycle(0);
    process.exit(ok ? 0 : 1);
  }
  // Monitor mode — loop forever.
  let n = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    n += 1;
    process.stdout.write('\x1b[2J\x1b[H'); // clear screen
    await cycle(n);
    await new Promise((r) => setTimeout(r, watchSeconds * 1000));
  }
}

main();
