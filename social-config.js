/* Phase 0 social settings: first-party usage counts and no-account challenge links (?c=).
   Both switches stay false until Luke approves, the privacy notice update ships, and the
   "social" Edge Function plus migration 20261218120000_phase0_social are deployed.
   While false the game sends nothing new and share links stay exactly as before.
   ?social=mock (or ?c=demo) runs everything locally for previews: nothing leaves the browser.
   The publishable key is public by design (same key as field-config.js). This file has no secret. */
(function (root) {
  "use strict";
  root.BC_SOCIAL = {
    ANALYTICS_ENABLED: false,
    CHALLENGE_ENABLED: false,
    endpoint: "https://xhgrcbsshhpvmfwzjtmp.supabase.co/functions/v1/social",
    siteUrl: "https://dailydosetrivia.com/"
  };
})(typeof window !== "undefined" ? window : globalThis);
