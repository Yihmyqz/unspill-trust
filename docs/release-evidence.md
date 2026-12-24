# Release evidence — v0.1.1

Published source snapshot: December 24, 2026. This release is separate from Unspill product versioning.

## Evidence and limitations

| Item | How to check | Does not establish |
|---|---|---|
| Source snapshot | Check SHA256SUMS against this release's files | Publisher identity, deployed bundle or installed executable |
| Synthetic unit tests | Node.js 24; run tests/open-modules.test.mjs; inspect public CI | Full request assembly, network, backend authorization or security audit |
| Live router | Run the Web check or optional CLI and note UTC, release digest and fingerprints | A past reply, separate GPU report, model answer accuracy, or server retention |
| Tool source | Build the two local utilities, run their fictional fixtures and inspect the browser regression results | Independently reproduced complete website or full application |

The six shared source modules, two browser utility scripts, their test and website dependency declaration are copied byte-for-byte from explicit paths in the application source. A private export and drift check rejects unapproved paths and verifies the exact snapshot before publishing. This is source correspondence, not reproducible build provenance or an audited release. Shipped desktop versions can differ.

## Repeating a check

After cloning a release, run the SHA-256 manifest check and Node tests using harmless synthetic fixtures. Save the tag, check time and result. If they disagree, report the discrepancy rather than treating a green status on a different commit as proof. The SDK and local-tool transitive lockfiles are dependency-resolution records, not signatures or build attestations. The separate scheduled live check publishes the check result and current public fingerprints, not a prompt or account data. Use the [verification guide](https://unspill.ai/verify/) to check production separately. A report of the router can omit fields; missing evidence is not proof of a secure inference. An independent audit and source-to-installed-binary correspondence are not asserted.
