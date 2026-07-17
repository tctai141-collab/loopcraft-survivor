// zero-demo.js — proves the real Zero loop end-to-end from the terminal.
// Run `npm run zero-demo` once your Zero wallet is funded. Great for showing judges
// the payment is REAL even independent of the game UI.

import * as zero from './zero.js';
import { authorizeSpend } from './pomerium.js';

const QUERY = process.argv[2] || 'text to speech voice alert';
const MAX_PAY = Number(process.argv[3] || 0.03);

async function main() {
  const who = await zero.whoami();
  console.log('identity:', who || '(not authenticated — run `zero auth login` or connect the Zero MCP)');

  console.log(`\n$ zero search "${QUERY}"`);
  const results = await zero.search(QUERY);
  console.log(results);
  const token = (results.match(/z_[A-Za-z0-9]+\.\d+/) || [])[0];
  if (!token) throw new Error('no capability token found in search results');

  console.log(`\n$ zero get ${token} --formatted`);
  const detail = await zero.get(token);
  console.log(detail);
  const url = (detail.match(/https?:\/\/\S+/) || [])[0];
  if (!url) throw new Error('no callable URL in capability detail');

  const gate = authorizeSpend({ amount: MAX_PAY, capability: QUERY });
  console.log(`\n[pomerium] ${gate.reason}`);
  if (gate.needsAuthorization) {
    console.log('[pomerium] over cap — in the game this pauses for Overseer approval. Demo auto-approves.');
  }

  console.log(`\n$ zero fetch ${url} --capability ${token} --max-pay ${MAX_PAY}`);
  const out = await zero.fetchCapability(url, { capability: token, maxPay: MAX_PAY });
  console.log('paid:', out.payment, '| ok:', out.ok, '| runId:', out.runId);

  if (out.runId) {
    await zero.review(out.runId, { success: !!out.ok, value: 5, reliability: 5,
      content: 'End-to-end LoopHack demo purchase.' });
    console.log('reviewed ✓');
  }
}

main().catch(e => { console.error('\nFAILED:', e.message); process.exit(1); });
