// agents.js — the colony's decision-maker.
// One responsibility: given the world state, decide WHICH capability to buy next.
//
// If AWS Bedrock is configured (AWS_REGION + creds + BEDROCK_MODEL_ID), we ask the model.
// Otherwise we use a transparent heuristic policy. The output shape is identical either way.

const CATALOG = [
  { query: 'real-time threat intel feed', effect: 'foresight', maxPay: 0.02 },
  { query: 'text to speech voice alert',  effect: 'rally',     maxPay: 0.03 },
  { query: 'seismic anomaly forecast api', effect: 'forecast',  maxPay: 0.04 },
  { query: 'evacuation map image generation', effect: 'shield', maxPay: 0.06 },
  { query: 'auto turret defense script',   effect: 'turret',    maxPay: 0.10 },
];

// Heuristic: pick the capability that best answers the current pressure.
function heuristic(state, owned) {
  if (state.integrity < 45 && !owned.has('shield')) return byEffect('shield');
  if (state.threats >= 5 && !owned.has('turret'))   return byEffect('turret');
  if (!owned.has('rally'))     return byEffect('rally');
  if (!owned.has('foresight')) return byEffect('foresight');
  return CATALOG.find(c => !owned.has(c.effect)) || null;
}
const byEffect = (e) => CATALOG.find(c => c.effect === e);

// Optional: ask AWS Bedrock to choose (kept behind a flag; falls back to heuristic on any error).
async function bedrockChoose(state, owned) {
  const model = process.env.BEDROCK_MODEL_ID;
  if (!model || !process.env.AWS_REGION) return null; // not configured
  // TODO(team): call Bedrock Converse here with the catalog + state and parse the chosen effect.
  // Left as a clearly-marked integration point so we never fake a model call in the demo.
  return null;
}

export async function decideCapability(state) {
  const owned = new Set(state.owned || []);
  const viaModel = await bedrockChoose(state, owned);
  const choice = viaModel || heuristic(state, owned);
  if (!choice) return null;
  return {
    ...choice,
    reasoning: viaModel
      ? 'Bedrock selected this capability for the current threat state.'
      : `Heuristic: integrity=${state.integrity}, threats=${state.threats} → buy "${choice.effect}".`,
  };
}

export { CATALOG };
