export type Verification = {
  client?: "mac" | "windows";
  status: "verified" | "unconfirmed" | "unavailable";
  checkedAt: number;
  enclaveHost?: string;
  releaseDigest?: string;
  releaseTag?: string;
};

export type VerificationDocument = {
  securityVerified: boolean;
  enclaveHost?: string;
  releaseDigest?: string;
  releaseTag?: string;
};

export function verificationRecord(doc: VerificationDocument | undefined, checkedAt: number): Verification {
  if (!doc) return { status: "unavailable", checkedAt };
  if (doc.securityVerified !== true) return { status: "unconfirmed", checkedAt };
  return { status: "verified", checkedAt, enclaveHost: doc.enclaveHost, releaseDigest: doc.releaseDigest, releaseTag: doc.releaseTag };
}


export function waitForVerification(client: { ready(): Promise<void> }, signal: AbortSignal) {
  signal.throwIfAborted();
  let cancel: () => void;
  const stopped = new Promise<never>((_, reject) => {
    cancel = () => reject(signal.reason);
    signal.addEventListener("abort", cancel, { once: true });
  });
  return Promise.race([Promise.resolve().then(() => {
    signal.throwIfAborted();
    return client.ready();
  }), stopped])
    .finally(() => signal.removeEventListener("abort", cancel));
}

