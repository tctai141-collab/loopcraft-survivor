// index.js — serves the game and exposes the LIVE Zero purchase endpoint.
// The front-end runs the game loop; when it decides the colony needs a capability
// it POSTs here, and THIS server performs the real Zero purchase (real USDC) and
// streams each step back over WebSocket so the in-game terminal shows the real thing.

import express from 'express';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as zero from './zero.js';
import * as nexla from './nexla.js';
import { authorizeSpend, SPEND_CAP } from './pomerium.js';
import { decideCapability } from './agents.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8787;

const app = express();
app.use(express.json());
app.use(express.static(join(__dirname, '..', 'public')));

const server = app.listen(PORT, () => console.log(`LOOPCRAFT: SURVIVOR on http://localhost:${PORT}`));
const wss = new WebSocketServer({ server });
const broadcast = (msg) => wss.clients.forEach(c => c.readyState === 1 && c.send(JSON.stringify(msg)));
const term = (kind, text) => broadcast({ type: 'zero', kind, text });

app.get('/api/health', async (_req, res) => {
  res.json({ ok: true, identity: await zero.whoami(), spendCap: SPEND_CAP });
});

// Live real-time data plane via Nexla — drives the game's threat waves.
app.get('/api/nexla/feed', async (_req, res) => {
  try {
    const signal = await nexla.threatSignal();
    broadcast({ type: 'nexla', signal });
    res.json(signal);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// The money shot: a real, autonomous, policy-gated Zero purchase.
// Body: { state: { integrity, threats, owned:[] }, authorized?: boolean }
app.post('/api/zero/buy', async (req, res) => {
  const state = req.body?.state ?? { integrity: 100, threats: 0, owned: [] };
  try {
    const choice = await decideCapability(state);
    if (!choice) return res.json({ skipped: true, reason: 'nothing worth buying' });
    term('sys', choice.reasoning);

    // 1) SEARCH
    term('cmd', `zero search "${choice.query}"`);
    const results = await zero.search(choice.query);
    const token = (results.match(/z_[A-Za-z0-9]+\.\d+/) || [])[0];
    if (!token) { term('sys', 'no capability found'); return res.json({ skipped: true }); }
    term('res', results.split('\n').slice(0, 2).join('\n'));

    // 2) INSPECT
    term('cmd', `zero get ${token} --formatted`);
    const detail = await zero.get(token);
    term('res', detail.split('\n').slice(0, 3).join('\n'));
    const url = (detail.match(/https?:\/\/\S+/) || [])[0];
    if (!url) { term('sys', 'capability has no callable URL'); return res.json({ skipped: true }); }

    // 3) POLICY GATE (Pomerium)
    const gate = authorizeSpend({ amount: choice.maxPay, capability: choice.effect });
    if (gate.needsAuthorization && !req.body?.authorized) {
      term('pom', `Pomerium: ${gate.reason}`);
      return res.json({ needsAuthorization: true, choice }); // front-end opens the gate modal
    }
    if (gate.needsAuthorization) term('pom', 'Pomerium: AUTHORIZED by Overseer — releasing payment');

    // 4) PAY (real x402 micropayment, hard-capped)
    term('cmd', `zero fetch ${url} --capability ${token} --max-pay ${choice.maxPay}`);
    const out = await zero.fetchCapability(url, { capability: token, maxPay: choice.maxPay });
    term('pay', `paid via x402 · ${out.payment?.amount ?? '?'} ${out.payment?.asset ?? 'USDC'}`);
    term('ok', `${choice.effect} acquired`);

    // 5) REVIEW
    if (out.runId) {
      await zero.review(out.runId, { success: !!out.ok, value: 5, reliability: 5,
        content: `Used for in-game "${choice.effect}" during LoopHack demo.` });
      term('rev', 'zero review --success --value 5');
    }
    res.json({ ok: out.ok, effect: choice.effect, payment: out.payment, runId: out.runId });
  } catch (e) {
    term('sys', `ERROR: ${e.message}`);
    res.status(500).json({ error: e.message });
  }
});
