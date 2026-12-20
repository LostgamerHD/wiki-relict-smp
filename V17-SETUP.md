# Relict SMP V17 — Community customization

Requires the existing V16 or V16.1 website (including its configured Worker/D1 bindings and earlier assets). Extract the ZIP and copy its contents into the repository root, merging the functions folder. Replace matching files, commit and deploy with your usual Cloudflare command. Do not replace wrangler.jsonc, remove old assets, or recreate the database.

The existing API initialization creates the custom_frames table automatically. No manual SQL migration is necessary. Existing users, threads, messages, seals, markers and profile settings are not reset.

* Click a member's portrait for contact actions. Hover still shows the member motto.
* Expand/collapse each sidebar section or hide the entire forum menu. On small screens it starts closed.
* Customization → Avatar frame editor: choose a shape, colors, border thickness, finish and emblem; save the design.
* My profile → Avatar frame → Custom avatar frame → Save profile.
* One custom design per account. Editing it updates all equipped instances; deleting it falls back to Classic.
* Click Soulchild and use Next thought to see additional contextual messages. Disable effects remains available.
* Includes the V16.1 flat wax seals and map marker emojis.

Tested against an in-memory SQLite approximation of D1, including existing forum routes and the custom-frame lifecycle. JavaScript syntax and static asset build checked. The local browser executable was unavailable; live visual testing on the deployed website is still needed.
