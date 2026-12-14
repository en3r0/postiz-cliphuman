# Identifying the upstream build

**Upstream:** https://github.com/gitroomhq/postiz-app (AGPL-3.0)

## Exact build

| | |
|---|---|
| Upstream release | **`v2.26.4`** |
| Upstream commit | **`2174aebd2a17663f7617c6e84d481e81a67130d0`** (2026-12-11) |
| Tracked source files changed | none: the build is a clean `git clone --depth 1 --branch v2.26.4` |
| Built with | Node `22.24.0`, `pnpm` `10.6.1` (upstream's `packageManager`), `pnpm install --frozen-lockfile && pnpm run build` |
| Deployed by ClipHuman | **2026-12-14** |
| Modification applied | **2026-12-14** (`apply.py` in this repository) |

So the complete corresponding source of what ClipHuman runs is:

1. upstream `gitroomhq/postiz-app` at commit `2174aebd2a17663f7617c6e84d481e81a67130d0`,
2. built as above,
3. with `apply.py` from this repository run against the build output.

The `modified/*.provider.js.orig` files are the build output of step 2, copied
from the running server before the modification. The `modified/*.provider.js`
files are the result of step 3. Either can be compared byte-for-byte against
your own build.

## Earlier builds

Before 2026-12-14 ClipHuman ran upstream `v2.26.0` (from 2026-11-16),
`v2.25.3` (from 2026-10-26), and before that a build installed on 2026-06-01.
All of them had the same TikTok, LinkedIn, Facebook and
Instagram changes. The YouTube change has been in production since 2026-09-20,
but this repository wasn't updated for it until 2026-12-14. See the git history
of this repository.

## After an upstream upgrade

The modification is deliberately brittle so that it cannot silently rot. When
Postiz is upgraded:

1. `apply.py` fails loudly on any string that moved.
2. The provider files are re-read and the expected strings refreshed.
3. This repository is updated to match what is actually running.

If this repository ever lags behind what ClipHuman is serving, that is a bug in
our process: please open an issue and it will be corrected.
