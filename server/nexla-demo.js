// nexla-demo.js — proves the real Nexla data plane from the terminal.
// Run `npm run nexla-demo` after setting NEXLA_SERVICE_KEY + NEXLA_DATASET_ID.

import * as nexla from './nexla.js';

async function main() {
  const who = await nexla.whoami();
  console.log('Nexla identity:', who || '(check NEXLA_SERVICE_KEY)');
  const rows = await nexla.latestRecords(5);
  console.log(`\nPulled ${rows.length} live records from Nexset ${process.env.NEXLA_DATASET_ID}:`);
  rows.slice(0, 3).forEach((r, i) => console.log(`  [${i}]`, JSON.stringify(r).slice(0, 160)));
  const sig = await nexla.threatSignal();
  console.log('\nComputed threat signal:', sig);
}

main().catch(e => { console.error('\nFAILED:', e.message); process.exit(1); });
