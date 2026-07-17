// agents.js — the colony's decision-maker (the "brain").
// One responsibility: given the world state, decide WHICH capability to buy next.
//
// If akashml is configured (AKASHML_API_KEY), a real LLM on Akash's decentralized
// inference makes the call via an OpenAI-compatible API. Otherwise a transparent
// heuristic policy runs. Output shape is identical either way.

const CATALOG = [
  { query: 'real-time threat intel feed', effect: 'foresight', maxPay: 0.02 },
  { query: 'text to speech voice alert',  effect: 'rally',     maxPay: 0.03 },
  { query: 'seismic anomaly forecast api', effect: 'forecast',  maxPay: 0.04 },
  { query: 'evacuation map image generation', effect: 'shield', maxPay: 0.06 },
  { query: 'auto turret defense script',   effect: 'turret',    maxPay: 0.10 },
];
const byEffect = (e) => CATALOG.find(c => c.effect === e);

function heuristic(state, owned) {
  if (state.integrity < 45 && !owned.has('shield')) return byEffect('shield');
  if (state.threats >= 5 && !owned.has('turret'))   return byEffect('turret');
  if (!owned.has('rally'))     return byEffect('rally');
  if (!owned.has('foresight')) return byEffect('foresight');
  return CATALOG.find(c => !owned.has(c.effect)) || null;
}

// Real LLM decision via akashml (Akash decentralized inference, OpenAI-compatible).
async function akashmlChoose(state, owned) {
  const key = process.env.AKASHML_API_KEY;
  if (!key) return null; // not configured -> caller uses heuristic
  const base = process.env.AKASHML_BASE_URL || 'https://api.akashml.com/v1';
  const model = process.env.AKASHML_MODEL || 'Qwen/Qwen3-235B-A22B-Instruct';
  const available = CATALOG.filter(c => !owned.has(c.effect));
  if (!available.length) return null;

  const prompt = `You are the commander of an autonomous colony under attack.
State: integrity=${state.integrity}/100, active threats=${state.threats}, already owned=[${[...owned].join(', ') || 'none'}].
You may buy ONE capability from this marketplace to survive. Options (effect: what it does):
${available.map(c => `- ${c.effect}: "${c.query}" (max $${c.maxPay})`).join('\n')}
Reply with ONLY the single best effect word (one of: ${available.map(c => c.effect).join(', ')}).`;

  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 12, temperature: 0.3 }),
  });
  if (!res.ok) throw new Error(`akashml ${res.status}`);
  const data = await res.json();
  const word = (data.choices?.[0]?.message?.content || '').toLowerCase().trim();
  const pick = available.find(c => word.includes(c.effect));
  return pick ? { pick, model } : null;
}

export async function decideCapability(state) {
  const owned = new Set(state.owned || []);
  let viaModel = null, modelName = null;
  try { const r = await akashmlChoose(state, owned); if (r) { viaModel = r.pick; modelName = r.model; } }
  catch (e) { /* inference hiccup -> fall through to heuristic; logged by caller */ }
  const choice = viaModel || heuristic(state, owned);
  if (!choice) return null;
  return {
    ...choice,
    reasoning: viaModel
      ? `akashml (${modelName}) chose "${choice.effect}" for integrity=${state.integrity}, threats=${state.threats}.`
      : `Heuristic: integrity=${state.integrity}, threats=${state.threats} -> buy "${choice.effect}".`,
  };
}

export { CATALOG };
