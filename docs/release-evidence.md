# Release evidence

Initial source snapshot: December 24, 2026. Node.js 24 test suite. Each file under src/open is copied from the corresponding application module path. Check the SHA-256 manifest to detect accidental divergence in the source snapshot. A checksum is not a signature or reproducible build proof. The production Web deployment, Mac and Windows release binaries, server behavior and upstream enclave measurements require their own evidence. No independent audit or reproduced complete release is asserted.

Run the tests with node --test tests/open-modules.test.mjs. To review the browser tools, inspect their code and pinned direct dependencies. The website builds and serves PDF.js and Tesseract.js assets from its own origin. No credentials or real user data are included.
