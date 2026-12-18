# Phase 0 privacy notice update — for Lawyer review

Page: privacy.html. "Last updated" moves from December 17, 2026 (GoatCounter update, #239) to **December 18, 2026** (field-config.js NOTICE_LAST_UPDATED).
Spanish translations added in i18n.js. Nothing below is live until Luke approves and CHALLENGE_ENABLED in social-config.js is turned on.
Analytics are already handled by GoatCounter (#239); this PR adds only the **Challenge links** section and leaves the GoatCounter privacy notice intact.

## Added: "Challenge links"
- Finishing the daily game creates a shareable challenge link. Stored: nickname (if added), that day's five category scores, and a random per-browser ID used only for one-link-per-day and abuse limits.
- Anyone with the link can see that nickname and those scores. The random ID is never shown. Links are deleted after 30 days.
- No nickname, or under 13 -> the link says "your friend" instead of a name.
- Opening someone's link only loads their scores; the comparison happens on the device.

## Unchanged statements from #239 that stay true
- GoatCounter analytics disclosure (cookie-free aggregate counts, no nickname/scores/random ID sent, no ads, no data selling).
- Hosting providers (GitHub Pages, Supabase) receive IP addresses to deliver the site — the new social function runs on the same Supabase project and does not store IP or user agent.
- 13+ / United States audience, birth-year yes/no kept on device.

## Questions for Lawyer
1. Challenge links are created automatically at finish (not only when sharing). Is that OK, or should creation wait for a tap on Challenge a friend? (Code supports either; eager creation makes the link ready instantly.)
2. Under-13 players: links carry no name, but scores + a random browser ID are still stored for 30 days. OK?

## Later, when optional accounts / profiles arrive (not in this PR)
- New section for accounts: email or Apple/Google sign-in identifiers, what's stored (display name, emoji avatar, stats, 7-day history, streak + freeze), how to delete the account.
- Friends / leagues: who can see what (invite-link only, private by default), nudges, how to leave a league or remove a friend.
- Retention for profiles and deletion on request; "Clearing your browser data..." line changes because synced accounts survive it.
- The "There is no account" sentence in the first section must be rewritten.
- Under-13 handling for accounts (likely: no accounts under 13).
