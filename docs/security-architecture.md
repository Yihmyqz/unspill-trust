# Security architecture

## Protected inference
For supported protected models, Unspill prepares context on the device, waits for the Tinfoil SDK to verify the connection and uses its encrypted transport. The source in this repository covers the SDK connection adapter, live router check, recording positive verification and cancelling readiness. The full SDK and entire inference path remain separate. See the [upstream SDK](https://github.com/tinfoilsh/tinfoil-js), [upstream visibility portal](https://visibility.tinfoil.sh/) and [Unspill verification guide](https://unspill.ai/verify/).

External-model recipients follow a different boundary. Unspill and the selected model provider can read the user-approved context on this separate HTTPS path. Search and connectors can disclose data to other services according to the chosen action. A receipt from a protected router does not prove the security of a third-party provider.

## Local storage
The record module uses WebCrypto AES-GCM, random 96-bit IVs and UTF-8 JSON. The authenticated additional data is the JSON array ["unspill-history", 1, vault, record]. The browser key imports with extractable=false. A wrong vault, record or altered ciphertext must fail authentication. A native adapter uses the same AAD convention; that adapter is not part of this repository.

## Threat model
The controls aim to reduce exposure to compromised storage, ordinary intermediaries and network observers within the applicable path. An unlocked or compromised device can access plaintext. Hardware roots, the client and SDK, correct service authorization and the expected workload remain trust dependencies. Copies exported, shared or downloaded by approved recipients can persist. The module tests do not prove deletion, retention or resistance to all side channels. Unspill does not claim a product-wide independent audit from this release.

## Check a real request
Use harmless test data. Select a protected model and leave search off. Run the [router check](https://chat.unspill.ai/?check=router), note the time and reported digest, then inspect one reply’s shield. A past reply record and a fresh connection check are different observations. Missing proof fields are unknown. Do not share network captures containing tokens. Verify source-to-binary correspondence separately.
