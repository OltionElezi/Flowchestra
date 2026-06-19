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
  // eslint-disable-next-line no-console
  console.log(lines.join('\n'));
  return fail === 0;
}
