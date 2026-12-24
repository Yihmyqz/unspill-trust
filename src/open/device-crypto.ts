const bytes = new TextEncoder();
export const encode = (value: unknown) => bytes.encode(JSON.stringify(value));
export const decode = (value: ArrayBuffer | Uint8Array) => JSON.parse(new TextDecoder().decode(value));

export function base64(value: ArrayBuffer | Uint8Array) {
  const data = new Uint8Array(value);
  let binary = "";
  for (let i = 0; i < data.length; i += 8192) binary += String.fromCharCode(...data.subarray(i, i + 8192));
  return btoa(binary);
}
export const from64 = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0));

const signingAlgorithm = {name: "ECDSA", namedCurve: "P-256"};
const wrappingAlgorithm = {name: "RSA-OAEP", hash: "SHA-256"};
export type Bundle = {sign: JsonWebKey; wrap: JsonWebKey};
export type Identity = {deviceId: string; bundle: Bundle; sign: CryptoKey; unwrap: CryptoKey};

export async function createIdentity(): Promise<Identity> {
  const [sign, wrap] = await Promise.all([
    crypto.subtle.generateKey(signingAlgorithm, false, ["sign","verify"]),
    crypto.subtle.generateKey({...wrappingAlgorithm, modulusLength: 3072, publicExponent: Uint8Array.of(1,0,1)}, false, ["encrypt","decrypt"]),
  ]);
  return {deviceId: crypto.randomUUID(), sign: sign.privateKey, unwrap: wrap.privateKey, bundle: {
    sign: await crypto.subtle.exportKey("jwk", sign.publicKey), wrap: await crypto.subtle.exportKey("jwk", wrap.publicKey),
  }};
}

// The joining device supplies this fingerprint out-of-band, e.g. in a QR code.
// Include the account, vault, device ID and both keys to prevent a mix-up.
export async function pairingFingerprint(owner: string, vault: string, id: string, bundle: Bundle) {
  const value = encode(["unspill-pair",1,owner,vault,id,bundle.sign.kty,bundle.sign.crv,bundle.sign.x,bundle.sign.y,
    bundle.wrap.kty,bundle.wrap.n,bundle.wrap.e]);
  return base64(await crypto.subtle.digest("SHA-256", value));
}
export async function sealGrant(raw: Uint8Array<ArrayBuffer>, bundle: Bundle, owner: string, vault: string, deviceId: string, epoch: number) {
  const key = await crypto.subtle.importKey("jwk", bundle.wrap, wrappingAlgorithm, false, ["encrypt"]);
  const label = encode(["unspill-grant",1,owner,vault,deviceId,epoch]);
  return base64(await crypto.subtle.encrypt({name:"RSA-OAEP",label}, key, raw));
}
export async function openGrant(grant: string, device: Identity, owner: string, vault: string, epoch: number) {
  const label = encode(["unspill-grant",1,owner,vault,device.deviceId,epoch]);
  return new Uint8Array(await crypto.subtle.decrypt({name:"RSA-OAEP",label}, device.unwrap, from64(grant)));
}

