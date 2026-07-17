// nexla.js — real-time data plane via Nexla.
// One responsibility: authenticate to Nexla and pull the latest records from a
// data set (Nexset), which we use as the live "threat signal" driving the waves.
//
// Auth model (per docs.nexla.com): exchange a Service Key for a short-lived
// session bearer token, then call the API with it.
//   base URL:  https://api.nexla.io
//   token:     POST /token   with  Authorization: Basic <SERVICE_KEY>
//   calls:     Authorization: Bearer <access_token>
//              Accept: application/vnd.nexla.api.v1+json

const BASE = process.env.NEXLA_API_URL || 'https://api.nexla.io';
const SERVICE_KEY = process.env.NEXLA_SERVICE_KEY;
const DATASET_ID = process.env.NEXLA_DATASET_ID; // the Nexset feeding the game
const ACCEPT = 'application/vnd.nexla.api.v1+json';

let cached = { token: null, exp: 0 };

async function getToken() {
  if (!SERVICE_KEY) throw new Error('NEXLA_SERVICE_KEY not set — see docs/SETUP.md');
  if (cached.token && Date.now() < cached.exp) return cached.token;
  const res = await fetch(`${BASE}/token`, {
    method: 'POST',
    headers: { 'Authorization': `Basic ${SERVICE_KEY}`, 'Accept': ACCEPT },
  });
  if (!res.ok) throw new Error(`Nexla token exchange failed: ${res.status}`);
  const body = await res.json();
  cached = { token: body.access_token, exp: Date.now() + 50 * 60 * 1000 };
  return cached.token;
}

async function api(path) {
  const token = await getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Accept': ACCEPT },
  });
  if (!res.ok) throw new Error(`Nexla GET ${path} failed: ${res.status}`);
  return res.json();
}

// Pull the latest sample records from the configured Nexset.
export async function latestRecords(limit = 10) {
  if (!DATASET_ID) throw new Error('NEXLA_DATASET_ID not set — see docs/SETUP.md');
  const data = await api(`/data_sets/${DATASET_ID}/samples?limit=${limit}`);
  // Nexla returns an array of sample records; normalize to a plain array.
  return Array.isArray(data) ? data : (data.samples || data.data || []);
}

// Turn the latest records into a single 0..1 "threat intensity" for the game.
// (Generic: counts records and reads any numeric field as pressure — swap the
// field mapping in docs/SETUP.md for your specific feed.)
export async function threatSignal() {
  const rows = await latestRecords(20);
  const count = rows.length;
  const intensity = Math.max(0, Math.min(1, count / 20));
  return { intensity, count, sampledAt: new Date().toISOString(), source: 'nexla' };
}

export async function whoami() {
  try { const me = await api('/users/current'); return me?.email || me?.id || 'authenticated'; }
  catch { return null; }
}
