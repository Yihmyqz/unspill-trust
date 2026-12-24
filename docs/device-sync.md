# Device sync primitives

Sync is opt-in. Account identity and access to vault contents are different.

- A browser device creates ECDSA P-256 signing and RSA-OAEP 3072-bit wrapping key pairs. Only public JWKs are exported by the identity function.
- The joining device presents a SHA-256 fingerprint over the JSON array containing "unspill-pair", protocol version 1, owner, vault, device ID and the public key fields in the implementation order. Compare this through an independent channel.
- A vault-key grant encrypts the raw content key under the joining device's RSA-OAEP public key. The OAEP label is UTF-8 JSON ["unspill-grant", 1, owner, vault, deviceId, epoch].
- Opening the grant under another owner, vault, device or epoch fails. A device request signature and server-side authorization are separate from key wrapping.

This repository documents the primitives used by the browser source, not the entire replication protocol or server. Revocation prevents future authorized access according to service rules; it cannot erase copies already held by the device. Offline copies can remain. See [device sync](https://unspill.ai/security/device-sync/).
