# 🟩 LOOPCRAFT: SURVIVOR

**A Minecraft-style survival game where autonomous AI agents shop the [Zero.xyz](https://zero.xyz) marketplace and spend *real money* to survive — every purchase governed by a Pomerium policy gate.**

> The currency is real. The decisions are the agent's.

Built at **LoopHack** (Loop Engineering Hackathon) — theme: *agents that plan, act, observe, and self-correct.*

---

## The idea

Autonomous agents are usually invisible — you hand them power and get back log files. LOOPCRAFT makes an agent swarm **watchable and governable**, and proves autonomy in the most undeniable way possible: **the agents face live threats they can't beat, discover a capability they were never told about, and pay real USDC for it — with no human in the loop.**

A colony of AI agents defends a blockworld against escalating waves. When they hit a wall, an agent opens the **Zero capability market**, finds the right tool (a voice alert, a threat forecast, an auto-turret), and buys it per-use via **x402 micropayments**. Anything above the auto-spend cap is held by a **Pomerium** gate for the Overseer to authorize. The game's economy *is* real money, and an AI decides how to spend it.

## How it maps to the judging criteria (20% each)

| Criterion | How LOOPCRAFT scores |
|---|---|
| **Autonomy** | Agents run plan→act→observe→self-correct on a live threat feed and **autonomously discover + purchase** capabilities with real money. No manual step. |
| **Idea** | Agent observability + **governed autonomous spend** — a real, current problem, shown as a game anyone understands in 10 seconds. |
| **Technical Implementation** | Real `zero` CLI integration (search→get→fetch→review), a Pomerium spend-gate, x402 payments, streamed to a live 3D client. |
| **Tool Use** | **Load-bearing sponsors:** Zero (agent wallet/market + real x402 payments), Nexla (real-time data feed), Akash (decentralized deploy + **akashml** inference brain), Pomerium (spend gate). |
| **Presentation** | A Minecraft world + a live payment terminal + the Pomerium "block it live" moment. Demoable in 3 minutes. |

## Sponsor stack (3 core, real)

- **Zero.xyz** — the agents' wallet and capability marketplace. Real search + real x402 payment. *(core)*
- **Nexla** — real-time data plane feeding the threat waves. Real service-key auth + live records. *(core)*
- **Akash** — decentralized deployment (public URL), **and** `akashml` inference as the agents' reasoning brain (OpenAI-compatible). *(core)*
- **Pomerium** — identity-aware policy gate: authorizes every agent spend over the cap.
- **ElevenLabs** *(bonus)* — agent voices; can be purchased *through Zero*.

Each has a proof: `npm run zero-demo`, `npm run nexla-demo`, and a live Akash URL. See [`docs/SETUP.md`](docs/SETUP.md).

## Architecture

```
public/index.html        3D voxel game (Three.js) + live Zero terminal + Pomerium modal
server/index.js          serves the game; /api/zero/buy (real purchase), /api/nexla/feed (live data)
server/zero.js           wrapper over the real `zero` CLI (search/get/fetch/review)
server/nexla.js          real Nexla client — service-key auth + live records -> threat signal
server/pomerium.js       spend-policy gate (mirrors the real Pomerium policy)
server/agents.js         decides which capability to buy (akashml LLM; heuristic fallback)
server/zero-demo.js      `npm run zero-demo`  — proves the real payment loop
server/nexla-demo.js     `npm run nexla-demo` — proves the real data feed
Dockerfile / deploy.yaml Akash deployment (coupon AKASHLOOP25 for $25 free credits)
```

**Two modes, one codebase:**
- **Demo mode** (open `public/index.html` directly): the economy is *simulated* so the game always runs — an offline safety-net for the stage.
- **Live mode** (`npm start` + a funded Zero wallet): the same UI, but purchases are **real** Zero calls with real USDC, gated by Pomerium.

## Run it

```bash
npm install

# 1) Prove the REAL Zero loop from the terminal (needs a funded Zero wallet):
zero auth login          # or connect the Zero MCP connector
zero wallet fund         # add a few dollars
npm run zero-demo        # real search → policy check → real x402 payment → review

# 2) Play the game (live mode):
npm start                # http://localhost:8787
```

Set keys in `.env` (see `.env.example`). Zero auth is handled by the CLI — no key in `.env`.

## Team

Built for LoopHack, July 17 2026. See `DEMO.md` for the 3-minute demo script.

## License

MIT
