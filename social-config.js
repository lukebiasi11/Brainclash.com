/* Phase 0 challenge-link settings (?c=).
   Luke locked in Challenge a friend on Dec 20, 2026. CHALLENGE_ENABLED stays false on this
   branch until the social Edge Function is deployed with SOCIAL_DB_URL and SOCIAL_PUBLIC=on.
   Flip it to true, and bump this file's ?v= tag, as the last release switch.
   While false the game sends nothing new and share links stay on the classic site URL.
   ?social=mock (or ?c=demo) runs challenge previews locally: nothing leaves the browser.
   This file has no secret. */
(function (root) {
  "use strict";
  root.BC_SOCIAL = {
    CHALLENGE_ENABLED: false,
    endpoint: "https://xhgrcbsshhpvmfwzjtmp.supabase.co/functions/v1/social",
    siteUrl: "https://dailydosetrivia.com/"
  };
})(typeof window !== "undefined" ? window : globalThis);
