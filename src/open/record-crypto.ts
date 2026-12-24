const encoder = new TextEncoder();
export type EncryptedRecord = { iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };

export function importContentKey(bytes: Uint8Array<ArrayBuffer>) {
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

function parameters(vault: string, record: string, iv: Uint8Array<ArrayBuffer>) {
  return { name: "AES-GCM", iv, additionalData: encoder.encode(JSON.stringify(["unspill-history", 1, vault, record])) };
}

export async function sealRecord(key: CryptoKey, vault: string, record: string, value: unknown): Promise<EncryptedRecord> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(parameters(vault, record, iv), key, encoder.encode(JSON.stringify(value)));
  return { iv, data };
}

export async function openRecord(key: CryptoKey, vault: string, record: string, encrypted: EncryptedRecord) {
  const bytes = await crypto.subtle.decrypt(parameters(vault, record, encrypted.iv), key, encrypted.data);
  return JSON.parse(new TextDecoder().decode(bytes));
}
