// Codes exchanged by hand between the student game and the (separate) teacher review tool.
// No network: the student shows a submission code, the teacher returns a signed evaluation code.
// Signatures use ECDSA P-256 (WebCrypto). The private key exists only in the teacher tool.
// PROTOTYPE LIMITS: see design/core-redesign/TEACHER_REVIEW_DESIGN.md (a student who can open the
// teacher tool on the same device and register their own key could self-approve).

export const SUB_PREFIX = 'MWS1.';
export const EVAL_PREFIX = 'MWE1.';

export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

export function b64urlEncode(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function b64urlDecode(s: string): Uint8Array<ArrayBuffer> {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

export async function sha256Hex(text: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc(text)));
  return [...d].map((x) => x.toString(16).padStart(2, '0')).join('');
}

// ------------------------------------------------------------------ submission code (student → teacher)
export interface SubmissionPayload {
  submissionId: string;
  version: number;
  stageId: string;
  missionId: string;
  nickname: string;
  method: string;
  reason: string;
  monsters: string[];
  kind: 'game' | 'inquiry';
  gameResult: string;
  contentHash: string;
}
export function contentOf(s: { id: string; version: number; method: string; reason: string; monsters: string[]; kind: string }) {
  return canonical({ id: s.id, version: s.version, method: s.method, reason: s.reason, monsters: s.monsters, kind: s.kind });
}
export function encodeSubmission(p: SubmissionPayload): string {
  return SUB_PREFIX + b64urlEncode(enc(JSON.stringify(p)));
}
export function decodeSubmission(code: string): SubmissionPayload | null {
  try {
    const t = code.trim();
    if (!t.startsWith(SUB_PREFIX)) return null;
    const p = JSON.parse(dec(b64urlDecode(t.slice(SUB_PREFIX.length))));
    if (typeof p.submissionId !== 'string' || typeof p.version !== 'number' || typeof p.contentHash !== 'string') return null;
    return p as SubmissionPayload;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------------ evaluation code (teacher → student)
export interface EvaluationPayload {
  evaluationId: string;
  evalVersion: number;
  submissionId: string;
  submissionVersion: number;
  contentHash: string;
  points: Record<string, number>;
  status: 'approved' | 'needsRevision';
  comment: string;
  oral: boolean;
  at: number;
  keyId: string;
}
const ALG = { name: 'ECDSA', namedCurve: 'P-256' } as const;
const SIGN = { name: 'ECDSA', hash: 'SHA-256' } as const;

export async function keyIdOf(jwk: JsonWebKey): Promise<string> {
  return (await sha256Hex(canonical({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y }))).slice(0, 12);
}
export async function generateTeacherKeys(): Promise<{ publicJwk: JsonWebKey; privateJwk: JsonWebKey; keyId: string }> {
  const kp = (await crypto.subtle.generateKey(ALG, true, ['sign', 'verify'])) as CryptoKeyPair;
  const publicJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const privateJwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  return { publicJwk, privateJwk, keyId: await keyIdOf(publicJwk) };
}
export function encodePublicKey(jwk: JsonWebKey): string {
  return 'MWK1.' + b64urlEncode(enc(canonical({ crv: jwk.crv, kty: jwk.kty, x: jwk.x, y: jwk.y })));
}
export function decodePublicKey(code: string): JsonWebKey | null {
  try {
    const t = code.trim();
    if (!t.startsWith('MWK1.')) return null;
    const j = JSON.parse(dec(b64urlDecode(t.slice(5))));
    return j.kty === 'EC' && j.crv === 'P-256' && typeof j.x === 'string' && typeof j.y === 'string' ? j : null;
  } catch {
    return null;
  }
}
export async function signEvaluation(p: EvaluationPayload, privateJwk: JsonWebKey): Promise<string> {
  const key = await crypto.subtle.importKey('jwk', privateJwk, ALG, false, ['sign']);
  const body = canonical(p);
  const sig = new Uint8Array(await crypto.subtle.sign(SIGN, key, enc(body)));
  return `${EVAL_PREFIX}${b64urlEncode(enc(body))}.${b64urlEncode(sig)}`;
}
export type VerifyResult = { ok: true; payload: EvaluationPayload } | { ok: false; reason: 'format' | 'unknownKey' | 'signature' };
export async function verifyEvaluation(code: string, keys: { keyId: string; jwk: JsonWebKey }[]): Promise<VerifyResult> {
  const t = code.trim();
  if (!t.startsWith(EVAL_PREFIX)) return { ok: false, reason: 'format' };
  const [bodyB64, sigB64] = t.slice(EVAL_PREFIX.length).split('.');
  if (!bodyB64 || !sigB64) return { ok: false, reason: 'format' };
  let body: string;
  let p: EvaluationPayload;
  try {
    body = dec(b64urlDecode(bodyB64));
    p = JSON.parse(body);
  } catch {
    return { ok: false, reason: 'format' };
  }
  if (typeof p.evaluationId !== 'string' || typeof p.keyId !== 'string' || canonical(p) !== body) return { ok: false, reason: 'format' };
  const k = keys.find((x) => x.keyId === p.keyId);
  if (!k) return { ok: false, reason: 'unknownKey' };
  try {
    const key = await crypto.subtle.importKey('jwk', k.jwk, ALG, false, ['verify']);
    const ok = await crypto.subtle.verify(SIGN, key, b64urlDecode(sigB64), enc(body));
    return ok ? { ok: true, payload: p } : { ok: false, reason: 'signature' };
  } catch {
    return { ok: false, reason: 'signature' };
  }
}
