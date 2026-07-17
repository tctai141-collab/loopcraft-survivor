// pomerium.js — the spend policy gate.
// One responsibility: decide whether an agent's purchase may proceed automatically.
//
// In production this is enforced by a real Pomerium policy in front of the payment
// endpoint (identity-aware proxy: "authorize every prompt, authenticate every agent").
// Here we model the same decision so it's testable and demoable without the proxy running.
// To go fully live, put POMERIUM_URL in front of /api/zero/buy and mirror this rule as policy.

const AUTO_APPROVE_CAP = Number(process.env.POMERIUM_SPEND_CAP ?? 0.04); // USDC per call

// Returns { allowed, needsAuthorization, reason }.
export function authorizeSpend({ amount, capability }) {
  if (amount <= AUTO_APPROVE_CAP) {
    return { allowed: true, needsAuthorization: false, reason: `within auto-spend cap ($${AUTO_APPROVE_CAP.toFixed(2)})` };
  }
  return {
    allowed: false,
    needsAuthorization: true,
    reason: `spend $${amount.toFixed(3)} for "${capability}" exceeds cap $${AUTO_APPROVE_CAP.toFixed(2)} — policy agent-spend-limit requires Overseer authorization`,
  };
}

export const SPEND_CAP = AUTO_APPROVE_CAP;
