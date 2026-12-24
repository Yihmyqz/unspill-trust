# Unspill Trust

**Privacy you can verify.**

[![Trust source verification](https://github.com/Yihmyqz/unspill-trust/actions/workflows/verify.yml/badge.svg)](https://github.com/Yihmyqz/unspill-trust/actions/workflows/verify.yml)

[Unspill](https://unspill.ai/) is a private AI assistant for everyday questions and sensitive documents. Unspill Trust publishes selected privacy-critical modules from the Web client and the source of two free local tools. Inspect the actual code, test it with fictional data and check the live router yourself.

[Open Source & Verification](https://unspill.ai/open-source/) · [Run the live router check](https://chat.unspill.ai/?check=router) · [Verification guide](https://unspill.ai/verify/) · [Release evidence](docs/release-evidence.md)

## What you can verify

| Evidence | Try it without an account | Source in this release |
|---|---|---|
| Protected connection | [Check the live router](https://chat.unspill.ai/?check=router) | [Router adapter](src/open/router-client.ts), [verification record](src/open/verification.ts) |
| Local encrypted records | Run the wrong-vault and altered-ciphertext tests | [Record encryption](src/open/record-crypto.ts) · [Guide](https://unspill.ai/security/local-encryption/) |
| Device pairing | Run key-grant and fingerprint tests | [Device crypto](src/open/device-crypto.ts) · [Guide](https://unspill.ai/security/device-sync/) |
| Explicit context inclusion | Run omitted/duplicate item tests | [Request scope](src/open/request-scope.ts) · [Model privacy](https://unspill.ai/security/model-privacy/) |
| PDF page selection | [Try the text extractor](https://unspill.ai/tools/pdf-page-extractor/) | [Selection](src/open/pdf-selection.ts), [tool](website/public/tools/pdf-page-extractor/tool.mjs) |
| Local English OCR | [Try the image tool](https://unspill.ai/tools/local-ocr/) | [Tool](website/public/tools/local-ocr/tool.js) |

The complete application, backend, model routing and workspace implementation remain proprietary. The published modules are not a self-hostable Unspill server or full client. A source release is not a product-wide audit, a signed desktop build, or a promise of identical privacy for every model.

## Run the independent source tests

Node.js 24. No package install, account or network request is needed for the tests after checkout.

```sh
git clone --branch v0.1.1 --depth 1 https://github.com/Yihmyqz/unspill-trust.git
cd unspill-trust
node --test tests/open-modules.test.mjs
shasum -a 256 -c SHA256SUMS
```

On Linux, use `sha256sum -c SHA256SUMS`. The manifest covers the reviewed release files, excluding itself. It detects changed bytes; it does not authenticate a publisher or prove the delivered app was built from them. [Public CI runs](https://github.com/Yihmyqz/unspill-trust/actions) are separate evidence of these synthetic tests.

## Check the current live router from a terminal

```sh
pnpm install --frozen-lockfile --ignore-scripts
npm run verify:router
```

This optional network check uses the SDK dependency and its reviewed transitive lockfile and the same adapter used by Web client source. The CLI contacts the Unspill chat origin using the SDK; it submits no prompt, files, account tokens or model requests. It reports UTC check time, release and fingerprint fields when present. The SDK and expected workload, client integrity and hardware roots remain trust dependencies. An unavailable or incomplete check is unconfirmed. This is not independent verification of a separate GPU report, every inference, or a past reply.

## Build and try the two tools independently

On Node.js 24, run:

```sh
npm run build:tools
npm run serve:tools
```

Open http://127.0.0.1:4173/ in a modern browser. Use the built-in fictional PDF and image samples without an account. The build downloads public upstream dependencies; after building, the utility server listens only on loopback, serves same-origin assets, refuses non-GET/HEAD requests, and has no upload endpoint. These are the two local tools, not a standalone Unspill AI application. Verify SHA256SUMS before building; generated files are not included in the source manifest.

See [browser regression results](https://github.com/Yihmyqz/unspill-trust/actions/workflows/verify.yml). The browser test blocks external and non-GET network requests and checks the fixture outputs. A separate [daily router check](https://github.com/Yihmyqz/unspill-trust/actions/workflows/live-router.yml) records status and public fingerprints at the time of the run; it sends no user inputs.

## Scope, versions and evidence

The current versioned source release is **v0.1.1**. The six shared modules and two browser tool scripts are extracted from the corresponding application source paths; private verification tests check the exact exported bytes. The version is independent of the Unspill product version. See [release evidence](docs/release-evidence.md) and [security architecture](docs/security-architecture.md). Native adapters, complete context projection and authorization are not part of this release. The complete website is not included. The two generic tools have their own minimal standalone build; only public utility modules and upstream dependencies are used. The tool dependency lockfile and the SDK transitive lockfile pin reviewed dependency versions and checksums. Neither is proof of a reproducibly built full application.

## Report a concern

[Report a vulnerability privately](https://github.com/Yihmyqz/unspill-trust/security/advisories/new) · [Security reporting](SECURITY.md) · [Contributing](CONTRIBUTING.md) · general improvements and fictional regression tests are welcome. Never post real chat data, documents, tokens or exploit details in public issues.

## License and brand

The reviewed source is Apache-2.0 ([LICENSE](LICENSE)); upstream dependencies retain their own terms ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). The license does not permit implying that your fork is an official Unspill service or endorsement. See [NOTICE](NOTICE). No rights are granted to the proprietary product outside this repository.
