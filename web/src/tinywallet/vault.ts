// The authentication password is intentionally independent of this passphrase.
// Losing the passphrase and all backups makes the vault unrecoverable.
export type Envelope = {format: 1; kdf: 'PBKDF2-SHA-256'; iterations: number; salt: string; iv: string; ciphertext: string};
const ITERATIONS = 600000;
const encode = (bytes: Uint8Array) => {
  let value = '';
  for (let i = 0; i < bytes.length; i += 8192) value += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(value);
};
const decode = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));
async function derive(passphrase: string, salt: Uint8Array, iterations: number) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', hash:'SHA-256', salt, iterations}, material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
export async function seal(data: unknown, passphrase: string): Promise<Envelope> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(passphrase, salt, ITERATIONS);
  const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(data)));
  return {format:1, kdf:'PBKDF2-SHA-256', iterations:ITERATIONS, salt:encode(salt), iv:encode(iv), ciphertext:encode(new Uint8Array(ciphertext))};
}
export async function openVault(envelope: Envelope, passphrase: string): Promise<unknown> {
  if (envelope.format !== 1 || envelope.kdf !== 'PBKDF2-SHA-256' || !Number.isInteger(envelope.iterations) || envelope.iterations < ITERATIONS || envelope.iterations > 2000000) throw new Error('Unsupported vault');
  const salt = decode(envelope.salt), iv = decode(envelope.iv), ciphertext = decode(envelope.ciphertext);
  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16) throw new Error('Invalid vault');
  const key = await derive(passphrase, salt, envelope.iterations);
  const plaintext = await crypto.subtle.decrypt({name:'AES-GCM', iv}, key, ciphertext);
  return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(plaintext));
}
