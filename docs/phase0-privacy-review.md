# Phase 0 privacy notice update — for Lawyer review

Page: privacy.html. "Last updated" moves from November 30, 2026 to **December 18, 2026** (field-config.js NOTICE_LAST_UPDATED).
Spanish translations added in i18n.js. Nothing below is live until Luke approves and the switches in social-config.js are turned on.

## Added: "Usage counts"
- Daily Dose counts five things: finishing the daily game, tapping a share button, opening a challenge link, finishing a challenge, coming back on a later day.
- Each count is sent with only the day and a short label (which share button, or how many days since the last visit: 1, 2–6, 7–29, 30+). No ID, nickname or scores. Only daily totals are kept, never a record per player.
- Practice games and preview links aren't counted. If the browser blocks counts, the game works the same.

## Added: "Challenge links"
- Finishing the daily game creates a shareable challenge link. Stored: nickname (if added), that day's five category scores, and a random per-browser ID used only for one-link-per-day and abuse limits.
- Anyone with the link can see that nickname and those scores. The random ID is never shown. Links are deleted after 30 days.
- No nickname, or under 13 → the link says "your friend" instead of a name.
- Opening someone's link only loads their scores; the comparison happens on the device.

## Unchanged statements that stay true
- "We don't sell or share this data, and there are no ads or third-party analytics." Counts are first-party (our own Supabase function), no third-party SDK, cookie or ad tracker.
- Hosting providers (GitHub Pages, Supabase) receive IP addresses to deliver the site — the new function is on the same Supabase project. The function does not store IP or user agent.
- 13+ / United States audience, birth-year yes/no kept on device.

## Questions for Lawyer
1. Is "counts with no ID" adequately described, and do we need an opt-out control (we currently rely on it being non-identifying)?
2. Challenge links are created automatically at finish (not only when sharing). Is that OK, or should creation wait for a tap on Challenge a friend? (Code supports either; eager creation makes the link ready instantly.)
3. Under-13 players: links carry no name, but scores + a random browser ID are still stored for 30 days. OK?
4. Do Not Track: we still don't respond to it. Should counts honor DNT / Global Privacy Control? (One-line change if yes.)

## Later, when optional accounts / profiles arrive (not in this PR)
- New section for accounts: email or Apple/Google sign-in identifiers, what's stored (display name, emoji avatar, stats, 7-day history, streak + freeze), how to delete the account.
- Friends / leagues: who can see what (invite-link only, private by default), nudges, how to leave a league or remove a friend.
- Retention for profiles and deletion on request; "Clearing your browser data..." line changes because synced accounts survive it.
- The "There is no account" sentence in the first section must be rewritten.
- Under-13 handling for accounts (likely: no accounts under 13).
