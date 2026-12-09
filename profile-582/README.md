# Manual test — oxynote/oxynote#607

Profile settings on branch `fix/582-profile-display-name` at `140301bf`.

## Environment

Real stack, no mocks:

- PostgreSQL 18.6
- `server/core` built from the branch
- `server/auth-realtime` from the branch (Better Auth, email verification
  disabled)
- `web` Nuxt dev server from the branch
- Chromium driven by Playwright

## Steps

1. Signed up as `ada.lovelace.1796832071503@example.test`. Signup derives the
   display name from the email local part, so the account name was
   `ada.lovelace.1796832071503` (contains dots).
2. Opened Settings → Profile. The username field was pre-filled with the
   dotted name (`1-prefilled-dotted-name.png`).
3. Picked an avatar. Requests:
   - `PUT /api/users/image` → 201
   - `POST /api/auth/update-user` → 200, body `{"image":"..."}`
   The "Profile picture changed" toast appeared and the avatar changed
   (`2-avatar-changed.png`).
4. Changed the username to `Ada Lovelace` (space). `POST /api/auth/update-user`
   → 200, body `{"name":"Ada Lovelace"}`; "Username changed" toast appeared
   (`3-username-with-space.png`).
5. Logged out, logged back in, reopened Profile. Both the name `Ada Lovelace`
   and the new avatar persisted (`4-persisted-after-relogin.png`).

Before the fix, step 3's untouched dotted name fails validation and
`update-user` is never called, so the avatar change is dropped.

`network-log.json` is the captured request log from step 3 and 4.
