/** Construct the same verified transport used by the Web client. */
export async function createProtectedClient(origin: string) {
  const url = new URL(origin);
  if (url.protocol !== "https:" || url.origin !== origin) throw new Error("An HTTPS origin is required.");
  const { SecureClient } = await import("tinfoil");
  return new SecureClient({ baseURL: origin, attestationBundleURL: origin + "/api", transport: "ehbp" });
}

/** Check the router without a prompt, file, account token or model request. */
export async function checkProtectedRouter(origin: string) {
  const client = await createProtectedClient(origin);
  await client.ready();
  const doc = client.getVerificationDocument();
  if (doc.securityVerified !== true) throw new Error("Router verification incomplete");
  return {
    "Checked at": new Date().toISOString(),
    "Router release": doc.releaseTag,
    "Release digest": doc.releaseDigest,
    "Code fingerprint": doc.codeFingerprint,
    "Enclave fingerprint": doc.enclaveFingerprint
  };
}
