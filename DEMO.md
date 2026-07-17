# 🎬 LOOPCRAFT: SURVIVOR — 3-minute demo script

Goal arc: **fear → relief → belief.** Keep hands off the keyboard as much as possible — the point is that it runs itself.

### 0:00–0:25 — The hook
> "Everyone here built an autonomous agent. Ours does the one thing that proves it's real: it spends its own money. This is LOOPCRAFT — a colony of AI agents defending a server, and when they can't win, they *buy* their way out. Real marketplace, real payments, no human in the loop."

Show the landing screen, click **Enter the server**, skip the intro.

### 0:25–1:15 — Autonomy on live data
- Point at the **colony** (left): each agent cycling PLAN → ACT → OBSERVE → CORRECT.
- Waves hit. Integrity drops. Say: *"Threats come from a live feed via Nexla. Watch the agents notice they're losing."*
- The **Zero terminal** (right) lights up on its own: `zero search "…"` → results → `zero get`. *"An agent just decided it needs a capability it doesn't have, and it's shopping Zero for it — I didn't tell it to."*

### 1:15–2:10 — The Pomerium moment (the money shot)
- A big purchase triggers the gate. Let the **Pomerium modal** pop.
> "Autonomy plus money is dangerous. So every spend over our cap hits a Pomerium policy gate. The agent wants to spend real USDC on an auto-turret — and it can't, until I authorize it."
- Click **Authorize**. The terminal shows `paid via x402`, balance drops. *"That was a real micropayment. The turret is now defending the base."*
- (If running `zero-demo` live, cut to the terminal showing the real `runId` + payment.)

### 2:10–2:45 — Belief / the stack
> "Every piece is load-bearing: Zero is the agents' wallet and market, Pomerium governs the spend, Nexla feeds the data, AWS Bedrock is the brain, and it's deployed on Akash. Five sponsors, one loop: plan, act, observe, self-correct — and pay."

Show the treasury total spent and capabilities acquired.

### 2:45–3:00 — Close
> "Agents that act on real-time data, spend real money to solve real problems, and stay inside the rules you set. That's autonomy you can actually ship. Thanks."

---

**Backup if wifi/API fails:** open `public/index.html` directly (demo mode) — the simulated economy runs identically. Never let a dead API kill the pitch.
