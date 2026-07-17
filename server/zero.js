// zero.js — thin wrapper around the real `zero` CLI (Zero.xyz capability market).
// One responsibility: run search / get / fetch / review and return parsed JSON.
// Fails fast: if the CLI errors, we throw — no silent fallbacks.

import { execFile } from 'node:child_process';

const ZERO = process.env.ZERO_RUNNER || 'zero';

function run(args, { timeoutMs = 90_000 } = {}) {
  return new Promise((resolve, reject) => {
    execFile(ZERO, args, { timeout: timeoutMs, maxBuffer: 20 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(`zero ${args.join(' ')} failed: ${stderr || err.message}`));
      resolve({ stdout: stdout.trim(), stderr: stderr.trim() });
    });
  });
}

// Search for capabilities. Returns the raw text (each result carries a z_xxx.N token).
export async function search(query) {
  const { stdout } = await run(['search', query]);
  return stdout;
}

// Inspect one capability by token/slug/uid. `--formatted` gives a human summary.
export async function get(token, { formatted = true } = {}) {
  const args = ['get', token];
  if (formatted) args.push('--formatted');
  const { stdout } = await run(args);
  return stdout;
}

// Call a capability. 402 challenges are paid automatically (x402/MPP).
// ALWAYS pass a spend cap. Returns the parsed --json envelope { runId, ok, payment, body }.
export async function fetchCapability(url, { capability, data, maxPay, timeoutMs = 120_000 } = {}) {
  if (maxPay == null) throw new Error('refusing to call a paid capability without --max-pay');
  const args = ['fetch', url, '--capability', capability, '--max-pay', String(maxPay), '--json'];
  if (data != null) args.push('-d', typeof data === 'string' ? data : JSON.stringify(data));
  const { stdout } = await run(args, { timeoutMs });
  return JSON.parse(stdout);
}

// Leave a review after a paid call (required by Zero; strengthens the marketplace signal).
export async function review(runId, { success, accuracy, value, reliability, content }) {
  const args = ['review', runId, success ? '--success' : '--no-success'];
  if (accuracy != null) args.push('--accuracy', String(accuracy));
  if (value != null) args.push('--value', String(value));
  if (reliability != null) args.push('--reliability', String(reliability));
  if (content) args.push('--content', content);
  await run(args);
}

export async function whoami() {
  try { const { stdout } = await run(['auth', 'whoami']); return stdout; }
  catch { return null; }
}
