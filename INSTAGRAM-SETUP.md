# Connecting the homepage to @bomisbangalore

The Instagram strip shows the five latest posts through Meta's official
"Instagram API with Instagram Login". Until the steps below are done, or if
Instagram cannot be reached, it shows five real posts chosen by hand, in the
same design, each linked to its original.

To change a hand-picked post: add a square picture (720 × 720 px or larger) to
`public/images/instagram/` and edit `curatedPosts` at the top of
`src/components/InstagramSection.jsx`. If a post is deleted on Instagram, or a
family withdraws consent, remove it here too: these do not update themselves.

No Facebook Page, paid widget or Instagram password is needed.

## 1. What the school does (Instagram app)
- Make sure @bomisbangalore is a **professional account** (Business or Creator)
  and is **public**. Look for "Account type and tools" in Instagram's settings.
- Have someone who can log in to @bomisbangalore available for step 2.

## 2. Create the access token (developers.facebook.com)
Do this with a Facebook account the school controls, not a personal or agency one.

1. **My Apps → Create App**. Use case: **Other**. App type: **Business**.
2. Add the **Instagram** product and click **Set up**.
3. Open **Instagram → API setup with Instagram login** (some screens say
   "Instagram business login").
4. Under **Generate access tokens**, add the account and log in as
   @bomisbangalore. If Meta asks for a role first, add the account under
   **App roles → Roles**, then accept the invitation from Instagram.
5. Click **Generate token** and copy it. The only permission the website uses is
   `instagram_business_basic` (read the profile and posts).

Meta's overview says an app that only serves an account you own or manage needs
Standard Access, which does not call for App Review. Another Meta page mentions
App Review before live data, so if Meta asks for it, submit
`instagram_business_basic` only.

## 3. Add it to the website (Vercel)
**Project → Settings → Environment Variables**, for Production and Preview:

| Name | Value |
|---|---|
| `INSTAGRAM_ACCESS_TOKEN` | the token from step 2 (mark it Sensitive) |

Never start the name with `VITE_`: that would publish it in the page.
Never send the token by chat or email, and never commit it.

## 4. Let the token renew itself (recommended)
Meta tokens expire after 60 days. **Vercel → Storage / Marketplace → Upstash for
Redis** (it has a free plan) → connect it to this project. Check that the project
then has `KV_REST_API_URL` and `KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL`
and `UPSTASH_REDIS_REST_TOKEN`; either pair works.

With it, the website renews the token about once a week, as long as the homepage
gets visitors, and keeps the last good posts for up to two days if Instagram is
down. Without it, someone must paste in a new token every 60 days.

Redeploy after changing any of these settings.

## 5. Check it
Open `/api/instagram` on the site. `{"ok":true,"posts":[…]}` means it works.
`{"ok":false}` means it does not; the Vercel function log gives the reason:

| Log message | Meaning |
|---|---|
| `not_configured` | `INSTAGRAM_ACCESS_TOKEN` is missing |
| `meta_error 190` | the token is wrong or has expired: generate a new one |
| `wrong_account` | the token belongs to an account other than @bomisbangalore |
| `unreachable` | Instagram did not answer; it retries by itself |

To test locally, put `INSTAGRAM_ACCESS_TOKEN=…` in `.env.local` (ignored by git)
and restart `npm run dev`.

## Good to know
- At least five posts with working pictures are needed; otherwise the
  hand-picked posts stay.
- New posts appear within roughly an hour. Deleted posts disappear the same way.
- Everything posted publicly on the account can appear on the homepage
  automatically, including photographs of children, so photo consent should cover
  the website as well as Instagram.

Files: `src/components/InstagramSection.jsx` + `.css`, `api/instagram.js`,
`server/instagram.js`, and the local-only route in `vite.config.js`.
