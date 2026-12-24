# Unspill Trust

**Privacy you can verify.**

[Unspill](https://unspill.ai/) is a private AI workspace. The Trust repository publishes selected privacy-critical source modules and local utility implementations so anyone can inspect them, run synthetic tests and understand their scope.

[Open source overview](https://unspill.ai/open-source/) · [Check a live connection](https://unspill.ai/verify/)

## Inspect the code

| Module | Purpose | Documentation |
|---|---|---|
| [Router adapter](src/open/router-client.ts) | Construct the protected SDK connection and check the live router without a prompt. | [Live verification](https://unspill.ai/verify/) |
| [Verification](src/open/verification.ts) | Require explicit positive verification evidence and cancel an in-progress readiness check. | [Architecture](https://unspill.ai/security/architecture/) |
| [Record encryption](src/open/record-crypto.ts) | Seal and authenticate browser history records with AES-GCM and vault/record-bound associated data. | [Local encryption](https://unspill.ai/security/local-encryption/) |
| [Device cryptography](src/open/device-crypto.ts) | Create device keys, compare pairing fingerprints, wrap and open a vault-key grant. | [Device sync](https://unspill.ai/security/device-sync/) |
| [Request scope](src/open/request-scope.ts) | Map prepared items to explicit inclusion decisions, rejecting duplicate identities. | [Model privacy](https://unspill.ai/security/model-privacy/) |
| [PDF selection](src/open/pdf-selection.ts) | Validate selected one-based page numbers. | [Data flow](https://unspill.ai/security/data-flow/) |
| [PDF text tool](website/public/tools/pdf-page-extractor/tool.mjs) | Extract text from selected PDF pages in a browser. | [Try the tool](https://unspill.ai/tools/pdf-page-extractor/) |
| [OCR tool](website/public/tools/local-ocr/tool.js) | Recognize English text in an image in a browser using same-origin OCR assets. | [Try the tool](https://unspill.ai/tools/local-ocr/) |

## Verify the modules locally

Use Node.js 24 or later. No dependencies, account or network access are required to run the module tests.

```sh
git clone https://github.com/Yihmyqz/unspill-trust.git
cd unspill-trust
node --test tests/open-modules.test.mjs
```

The fixtures contain synthetic data. They test positive verification evidence, cancellation, wrong record/vault identity, altered ciphertext, grant identity/epoch and page inclusion. They do not constitute an audit or a complete end-to-end inference test.

## Independently check the live router

Install the pinned SDK, then run the same router-check adapter used by the Web client:

```sh
npm install --ignore-scripts
npm run verify:router
```

The check makes a network request to the Unspill chat origin to verify its router. No prompt, files or account tokens are sent by this script. A successful check records the SDK's result and available release fingerprints at that time. It still relies on the upstream SDK and expected workload verification, and does not prove the installed client or every individual reply. Failure or missing evidence is unconfirmed.

## Scope and version

The initial components are extracted from the Unspill application source and are integrated into its Web client source tree. The source release does not establish that a particular browser session or signed desktop binary is built from these exact bytes. The native verifier, native key adapter, complete request projection, synchronization service, model routing, business logic and complete clients remain outside this repository. A desktop package may use an older version.

See [security architecture and scope](docs/security-architecture.md), the [sync protocol](docs/device-sync.md), and [release evidence](docs/release-evidence.md).

## Contribute

Use fictional examples only. Report suspected vulnerabilities privately via [SECURITY.md](SECURITY.md). General improvements, tests and documentation fixes are welcome.

Apache-2.0 for our published code. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for separate dependencies. Unspill's full application remains proprietary.
