#!/usr/bin/env python3
"""Apply ClipHuman's scope-trim patches to a compiled Postiz install.

Usage:  sudo python3 apply.py [POSTIZ_ROOT]     (default /opt/postiz)

Patches EVERY dist copy of the provider files (backend, orchestrator, commands)
— the orchestrator fires the actual scheduled sends and loads its own copy, so
patching only the backend is not enough. After applying, restart:
    sudo systemctl restart postiz-backend postiz-frontend postiz-orchestrator

Each edit is an exact-string replacement with an expected occurrence count.
If Postiz is upgraded and a string no longer matches, the script FAILS LOUDLY
instead of half-applying — that is the signal to re-review the provider code
and refresh these patches. Idempotent: re-running on a patched tree is a no-op.

A timestamped .bak copy of every file is written next to it before editing.
See README.md in this directory for the rationale behind every change.
"""
import sys
import time
import os
import glob

ROOT = sys.argv[1] if len(sys.argv) > 1 else '/opt/postiz'
SOCIAL_GLOB = os.path.join(
    ROOT, 'apps', '*', 'dist',
    'libraries', 'nestjs-libraries', 'src', 'integrations', 'social')

I = '            '  # 12-space indent used by the compiled provider files

# file -> list of (old, new, expected_count). new == '' means delete the line.
PATCHES = {
    'tiktok.provider.js': [
        # Trim scopes to the 4 approved on the TikTok app.
        (I + "'user.info.profile',\n", '', 1),
        (I + "'user.info.stats',\n", '', 1),
        # The username field is gated by user.info.profile; requesting it
        # without the scope makes TikTok error the whole user-info call.
        ("fields=open_id,avatar_url,display_name,union_id,username'",
         "fields=open_id,avatar_url,display_name,union_id'", 2),
        (I + 'username: username,\n', I + 'username: display_name,\n', 2),
    ],
    'linkedin.provider.js': [
        # Personal posting only: openid + profile + w_member_social remain.
        (I + "'r_basicprofile',\n", '', 1),
        (I + "'rw_organization_admin',\n", '', 1),
        (I + "'w_organization_social',\n", '', 1),
        (I + "'r_organization_social',\n", '', 1),
        # vanityName comes from /v2/me, which needs r_basicprofile; the call
        # now yields undefined, so fall back to the OIDC display name.
        (I + 'username: vanityName,\n', I + 'username: vanityName || name,\n', 2),
    ],
    'facebook.provider.js': [
        # Publish-only scope set for Meta App Review.
        (I + "'pages_manage_engagement',\n", '', 1),
        (I + "'read_insights',\n", '', 1),
    ],
    'instagram.provider.js': [
        (I + "'instagram_manage_comments',\n", '', 1),
        (I + "'instagram_manage_insights',\n", '', 1),
    ],
    'youtube.provider.js': [
        # Trim the two scopes Postiz's stock provider requests but ClipHuman
        # never calls (no Content Owner relationship; no analytics view).
        # analytics() already catches errors and returns [] on failure, so
        # losing yt-analytics.readonly is a silent no-op, not a crash.
        (I + "'https://www.googleapis.com/auth/youtubepartner',\n", '', 1),
        (I + "'https://www.googleapis.com/auth/yt-analytics.readonly',\n", '', 1),
    ],
}


def patch_file(path, edits):
    with open(path, encoding='utf-8') as f:
        text = f.read()
    pending = []
    for old, new, count in edits:
        found = text.count(old)
        if found == 0:
            if new and new in text:
                continue  # already applied
            if not new:
                continue  # deletion already applied (line gone)
            sys.exit(f'FAIL {path}: expected string not found and patched '
                     f'form absent:\n  {old!r}\nPostiz code drifted — '
                     'refresh the patches before deploying.')
        if found != count:
            sys.exit(f'FAIL {path}: {old!r} occurs {found}x, expected '
                     f'{count}x. Postiz code drifted — refresh the patches.')
        pending.append((old, new))
    if not pending:
        print(f'  ok (already patched) {path}')
        return
    bak = f'{path}.bak.{time.strftime("%Y%m%d%H%M%S")}'
    with open(bak, 'w', encoding='utf-8') as f:
        f.write(text)
    for old, new in pending:
        text = text.replace(old, new)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    print(f'  PATCHED {path}  (backup: {bak})')


def main():
    dirs = sorted(glob.glob(SOCIAL_GLOB))
    if not dirs:
        sys.exit(f'FAIL: no provider dirs match {SOCIAL_GLOB}')
    for d in dirs:
        print(f'{d}:')
        for fname, edits in PATCHES.items():
            path = os.path.join(d, fname)
            if not os.path.exists(path):
                sys.exit(f'FAIL: missing {path}')
            patch_file(path, edits)
    print('\nDone. Now restart: '
          'sudo systemctl restart postiz-backend postiz-frontend '
          'postiz-orchestrator')


if __name__ == '__main__':
    main()
