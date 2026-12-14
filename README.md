# Postiz — modified source, as run by ClipHuman

**This repository exists to satisfy the GNU AGPL v3, section 13.**

[Postiz](https://github.com/gitroomhq/postiz-app) is licensed AGPL-3.0.
[ClipHuman](https://cliphuman.com) runs a **modified** copy of it as a network
service, so anyone interacting with that service is entitled to the source of
the modified version. This repository is that offer, and it is free to anyone,
in perpetuity.

If you connected a social account through ClipHuman, or were redirected to
`connect.cliphuman.com` during an OAuth flow, **you interacted with the software
whose modifications are published here.**

---

## What was changed, and why

Postiz compiles a fixed OAuth scope list into each social provider and enforces
it server-side: `checkScopes` throws `NotEnoughScopes` unless *every* requested
scope was granted. Several of those scopes require platform review programs
ClipHuman does not use (LinkedIn's Community Management API, Meta's insights and
comments permissions) or were never approved on our developer apps (TikTok
profile/stats), or would need a restricted-scope security assessment (YouTube's
`youtubepartner`). The result was OAuth consent screens erroring outright, or token
exchanges being rejected, even though the *publishing* scopes were fine.

The modification trims each provider's scope list to exactly what ClipHuman
does: **connect an account, and publish a video post.** Nothing else is changed.

| Provider | Scopes removed | Additional change |
|---|---|---|
| `tiktok.provider.js` | `user.info.profile`, `user.info.stats` | stop requesting the `username` field in the two user-info calls (it is gated by `user.info.profile`, and requesting it without the scope errors the whole call); store `display_name` as the username |
| `linkedin.provider.js` | `r_basicprofile`, `rw_organization_admin`, `w_organization_social`, `r_organization_social` | `username: vanityName \|\| name` — `vanityName` comes from `/v2/me`, which needs `r_basicprofile` |
| `facebook.provider.js` | `pages_manage_engagement`, `read_insights` | — |
| `instagram.provider.js` | `instagram_manage_comments`, `instagram_manage_insights` | — |
| `youtube.provider.js` | `youtubepartner`, `yt-analytics.readonly` | — |

Resulting scope sets:

- **TikTok** — `video.list`, `user.info.basic`, `video.publish`, `video.upload`
- **LinkedIn** — `openid`, `profile`, `w_member_social`
- **Facebook** — `pages_show_list`, `business_management`, `pages_manage_posts`, `pages_read_engagement`
- **Instagram** — `instagram_basic`, `pages_show_list`, `pages_read_engagement`, `business_management`, `instagram_content_publish`
- **YouTube** — `userinfo.profile`, `userinfo.email`, `youtube`, `youtube.force-ssl`, `youtube.readonly`, `youtube.upload`

Since Postiz v2.26.4, the Facebook and Instagram providers also declare
`optionalScopes` for Postiz's comment and DM automations. Upstream asks for
those only when automations are switched on (`AUTOMATIONS_VERIFY_TOKEN`).
ClipHuman leaves automations off, so they are never requested, and this
modification does not touch them.

### Known trade-offs

- Postiz's built-in **analytics** for these platforms will fail if invoked
  (TikTok follower stats, Facebook `read_insights`, Instagram insights, LinkedIn
  organisation analytics, YouTube channel and video statistics). ClipHuman never
  calls them. YouTube's analytics call already catches the error and returns an
  empty result.
- YouTube Content ID / content-owner features would need `youtubepartner`;
  Postiz's provider never uses it and ClipHuman has no such features.
- LinkedIn **company-page** posting requires the organisation scopes and is
  therefore not available in this build. Personal posting is unaffected.
- The LinkedIn username becomes the display name rather than the vanity URL
  slug. Cosmetic.

---

## What is in this repository

| Path | What it is |
|---|---|
| `patches/*.diff` | unified diffs — **the clearest view of every change** |
| `modified/*.provider.js` | the five provider files exactly as they run in production |
| `modified/*.provider.js.orig` | the same five files before modification, for byte-for-byte comparison |
| `apply.py` | the tool that produces the modification, and the form in which it is maintained |
| `UPSTREAM.md` | which upstream build this applies to, and how to identify it |
| `LICENSE` | AGPL-3.0, under which all of the above is offered |

The complete unmodified upstream source is at
**https://github.com/gitroomhq/postiz-app**, also under AGPL-3.0. Combine it with
the diffs here and you have the complete corresponding source of what ClipHuman
runs. See `UPSTREAM.md` for how to identify the matching build.

## Reproducing the modification

```sh
sudo python3 apply.py /opt/postiz
sudo systemctl restart postiz-backend postiz-frontend postiz-orchestrator
```

`apply.py` performs exact-string replacements with expected occurrence counts.
If a string is missing or matches an unexpected number of times it **fails
without applying anything**, rather than half-patching — so it will refuse to
run against a build it does not recognise. It is idempotent: re-running against
an already-patched tree does nothing.

Note that Postiz keeps a compiled copy of the providers per app
(`apps/backend/dist/...` and `apps/orchestrator/dist/...`; older releases also
had `apps/commands`). `apply.py` patches every copy it finds: the orchestrator
sends the scheduled posts from its own copy. In the build ClipHuman runs, the
copies are byte-for-byte identical, so `modified/` holds one of each file.

## Honest scope of this offer

These modifications were made to Postiz's **compiled JavaScript** rather than its
TypeScript sources, because ClipHuman deploys a built Postiz rather than building
from source. `apply.py` is therefore the genuine preferred form for making and
maintaining this change — it is what we edit and re-apply after upgrades — and it
is published here in full alongside the resulting files.

If you want the equivalent change expressed against the TypeScript sources, or
anything else needed to exercise your rights under the licence, open an issue
here and we will provide it.

## Everything else

Only ClipHuman's modifications to Postiz are published here. ClipHuman's own
application is separate, communicates with Postiz over its public REST API, and
is not a derivative work of it. The AGPL covers this repository's contents; it
does not extend to that separate program.

Questions about this offer: open an issue, or contact privacy@cliphuman.com.
