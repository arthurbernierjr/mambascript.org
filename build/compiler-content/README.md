# Compiler documentation inputs

These are the reviewed documentation inputs missing from the published compiler package. They allow a standalone docs checkout to build every book chapter and test-guide page. Runtime code, syntax tables, the browser entry, README, changelog and main reference documents come from the locked npm package.

`manifest.json` records the compiler version, upstream revision and SHA-256 of each input. The book retains its CC BY 3.0 attribution in `book/README.md`; compiler documentation uses the included MIT license. `docs/unsupported.md` is an edited public explanation of the compiler limitations, not a copy of the development roadmap.

This site also maintains its own index of the public test guides in `docs/tests/README.md`.

When updating the compiler, review only these inputs against the recorded upstream revision: `book/README.md`, top-level `book/src/*.mamba`, `book/expected/*.txt`, `docs/tests/*.md`, and `LICENSE`. Review the limitations separately. Do not copy the whole compiler checkout, internal handoffs, audits, deployment files or credentials. Update the manifest version and hashes after review, then run the site gates from a clean checkout without sibling repositories.

`build/qa-native.mamba` is the compiler's MIT-licensed source audit helper adapted to resolve this site's installed compiler. Review it alongside `scripts/qa-native.mamba` upstream when upgrading.
