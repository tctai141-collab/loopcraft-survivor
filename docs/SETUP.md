# 🔧 SETUP — wiring the real sponsors

Three sponsors are load-bearing: **Zero** (payments), **Nexla** (live data), **Akash** (deploy + akashml brain). Do them in this order; each has a `npm run` proof.

---

## 1) Zero — real x402 payments  ✅ (already funded: $5 USDC)

On your laptop:
```bash
npm install
npm i -g @zeroxyz/cli
zero auth login          # approve in browser (account tctai141@gmail.com)
npm run zero-demo        # REAL search -> Pomerium check -> real payment -> runId
```
Proof to screenshot: the `paid ... USDC via x402` line and the `runId`.

---

## 2) akashml — the agent brain (Akash inference)

1. Sign in at **https://akashml.com**, create an API key.
2. Add to `.env`:
   ```
   AKASHML_API_KEY=sk-...
   AKASHML_BASE_URL=https://api.akashml.com/v1
   AKASHML_MODEL=Qwen/Qwen3-235B-A22B-Instruct
   ```
3. Now the colony's buy-decisions come from a real LLM on Akash (see `server/agents.js`). With no key it falls back to a transparent heuristic, so the game still runs.

---

## 3) Nexla — real-time data feed

1. Sign in to Nexla → create a **Flow** from a real-time source (a public REST feed works great: crypto prices, USGS quakes, etc.).
2. Grab your **Service Key** (Settings → API) and the **Nexset (data set) ID** of the flow's output.
3. Add to `.env`:
   ```
   NEXLA_SERVICE_KEY=<base64 service key>
   NEXLA_DATASET_ID=<nexset id>
   ```
4. Prove it:
   ```bash
   npm run nexla-demo     # pulls live records + prints the computed threat signal
   ```
   The game reads this via `GET /api/nexla/feed` to drive the waves.

---

## 4) Akash — deploy for a public URL  🎟️ coupon: `AKASHLOOP25` ($25 free)

**Easiest (web console, no local Docker):**
1. Go to **https://console.akash.network** and connect/create a wallet.
2. **Billing → redeem coupon `AKASHLOOP25`** ($25 in deploy credits).
3. Deploy: choose **"Deploy from GitHub"**, point it at `github.com/tctai141-collab/loopcraft-survivor` (it uses the `Dockerfile`), OR upload `deploy.yaml`.
4. Add your env vars (`ZERO_SESSION_TOKEN`, `NEXLA_*`, `AKASHML_API_KEY`) in the deploy config.
5. Accept a bid → you get a public URL. That's your live, decentralized deployment.

**If deploying by image instead:**
```bash
docker build -t <dockerhub-user>/loopcraft-survivor .
docker push  <dockerhub-user>/loopcraft-survivor
# put that image in deploy.yaml, then upload it in the console
```

---

## Run the game locally

```bash
npm start            # http://localhost:8787  (live mode: real Zero + Nexla when configured)
```
Offline safety-net: open `public/index.html` directly (simulated economy, always works).
