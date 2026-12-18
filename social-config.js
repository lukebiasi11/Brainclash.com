/* Phase 0 challenge-link settings (?c=).
   CHALLENGE_ENABLED stays false until Luke approves, the privacy notice update ships, and the
   "social" Edge Function plus migration supabase/plans/phase0-social/migration.sql are deployed.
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
