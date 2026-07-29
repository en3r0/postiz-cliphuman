# Identifying the upstream build

**Upstream:** https://github.com/gitroomhq/postiz-app (AGPL-3.0)

ClipHuman deploys a built Postiz, and the deployed tree is not a git checkout,
so there is no upstream commit SHA recorded on the server. Rather than guess at
one, here is everything needed to identify the matching build precisely.

## Fingerprint of the deployed tree

| | |
|---|---|
| Source tree installed | **2026-06-01** (mtime of every top-level file) |
| Modification applied | **2026-07-17** (see the `.bak.20260717164240` originals) |
| Monorepo `package.json` version | `1.0.0` (upstream does not bump this) |
| `next` | `16.2.6` |
| `react` | `19.2.4` |
| `@nestjs/core` | `^11.1.21` |
| `pnpm` | `10.6.1` (pinned by upstream's `packageManager`) |

That dependency set brackets the upstream commit tightly: check out
`gitroomhq/postiz-app` at a commit from around 2026-06-01 whose root
`package.json` matches the versions above.

## The reliable check

Do not rely on dates. `apply.py` is the authoritative test: it refuses to touch
a tree whose provider files do not contain the exact strings it expects. If
`apply.py` runs cleanly against your checkout's build output, that build is
compatible with the modification published here.

The `modified/*.provider.js.orig` files are the **actual unmodified files from
the deployed tree**, so you can also identify the build by comparing them
directly against your own build output.

## After an upstream upgrade

The modification is deliberately brittle so that it cannot silently rot. When
Postiz is upgraded:

1. `apply.py` fails loudly on any string that moved.
2. The provider files are re-read and the expected strings refreshed.
3. This repository is updated to match what is actually running.

If this repository ever lags behind what ClipHuman is serving, that is a bug in
our process — please open an issue and it will be corrected.
