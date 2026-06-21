/**
 * Tiny test harness for the bots — assertions, a scenario runner that isolates failures,
 * and an ANSI report. No framework dependency; runs under tsx.
 */
export class AssertionError extends Error {}

export function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new AssertionError(message);
}
export function assertEq(actual: unknown, expected: unknown, label: string): void {
  if (actual !== expected) throw new AssertionError(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
export function assertStatus(res: { status: number }, expected: number, label: string): void {
  if (res.status !== expected) throw new AssertionError(`${label}: expected HTTP ${expected}, got ${res.status}`);
}

export interface ScenarioResult { group: string; name: string; ok: boolean; ms: number; error?: string }

export interface Scenario { group: string; name: string; run: () => Promise<void> }

// Per-scenario latency budget (advisory). Scenarios bundle several API calls, so budgets
// are generous. AI/Realtime + heavy/cold paths (PDF, demo, intake, work-split) are exempt
// because their latency is dominated by the model / file render, not app code.
const LATENCY_EXEMPT = /pdf|copilot|intake|split|plan|demo|realtime|socket|reset-password|analytics|dashboard/i;
function budgetMs(r: ScenarioResult): number | null {
  if (r.group === 'AI' || r.group === 'Realtime') return null;
  if (LATENCY_EXEMPT.test(r.name)) return null;
  return 1500;
}

const c = {
  reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m',
  green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', cyan: '\x1b[36m', gray: '\x1b[90m',
};

export async function runScenarios(scenarios: Scenario[]): Promise<ScenarioResult[]> {
  const results: ScenarioResult[] = [];
  for (const s of scenarios) {
    const start = Date.now();
    try {
      await s.run();
      results.push({ group: s.group, name: s.name, ok: true, ms: Date.now() - start });
    } catch (err) {
      results.push({ group: s.group, name: s.name, ok: false, ms: Date.now() - start, error: (err as Error).message });
    }
  }
  return results;
}

export function report(results: ScenarioResult[], opts: { cycle?: number } = {}): boolean {
  const pass = results.filter((r) => r.ok).length;
  const fail = results.length - pass;
  const stamp = new Date().toISOString().slice(11, 19);

  const groups = [...new Set(results.map((r) => r.group))];
  const lines: string[] = [];
  lines.push(`${c.bold}${c.cyan}Flowchestra bot monitor${c.reset}  ${c.gray}${stamp}${opts.cycle ? ` · cycle ${opts.cycle}` : ''}${c.reset}`);
  for (const g of groups) {
    const rs = results.filter((r) => r.group === g);
    const gp = rs.filter((r) => r.ok).length;
    const head = gp === rs.length ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`;
    lines.push(`\n ${head} ${c.bold}${g}${c.reset} ${c.gray}(${gp}/${rs.length})${c.reset}`);
    for (const r of rs) {
      const mark = r.ok ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`;
      lines.push(`   ${mark} ${r.name} ${c.gray}${r.ms}ms${c.reset}`);
      if (!r.ok) lines.push(`     ${c.red}↳ ${r.error}${c.reset}`);
    }
  }
  const bar = fail === 0 ? `${c.green}` : `${c.red}`;
  lines.push(`\n${bar}${c.bold}${pass}/${results.length} passed${fail ? ` · ${fail} FAILED` : ' · all green'}${c.reset}`);

  // Latency surfacing (advisory — does not affect pass/fail): over-budget + slowest 5.
  const slow = results.filter((r) => r.ok && budgetMs(r) != null && r.ms > budgetMs(r)!);
  if (slow.length) {
    lines.push(`\n ${c.yellow}⚠ slow (over budget)${c.reset}`);
    for (const r of slow.sort((a, b) => b.ms - a.ms)) lines.push(`   ${c.yellow}${r.ms}ms${c.reset} ${r.group} · ${r.name} ${c.gray}(budget ${budgetMs(r)}ms)${c.reset}`);
  }
  const slowest = [...results].sort((a, b) => b.ms - a.ms).slice(0, 5);
  lines.push(` ${c.gray}slowest: ${slowest.map((r) => `${r.name} ${r.ms}ms`).join(' · ')}${c.reset}`);
  // eslint-disable-next-line no-console
  console.log(lines.join('\n'));
  return fail === 0;
}
