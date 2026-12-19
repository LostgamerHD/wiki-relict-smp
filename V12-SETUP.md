# Relict SMP V12 | Website patch

For a working V11.13 installation with the earlier V11.3, V11.4, V11.11 and V11.12 database updates. This archive contains changed and new files only. Keep your assets, worker.js, wrangler.jsonc, existing FORUM_DB binding and secrets. Back up the database and keep your previous Git commit available before updating.

## Installation

1. Unzip the patch locally. Open forum-v12-migration.sql with a text editor. Copy its contents.
2. Open your existing Cloudflare D1 database (relict-forum in the supplied project). In Console paste and execute that SQL. If your console accepts one statement at a time, run each complete statement ending in a semicolon in order. The script creates additional tables and indexes. It is safe to repeat. Do not recreate the database or run old migrations again.
3. Upload the extracted files and folders to the root of your GitHub project and commit together. Merge the functions folder so functions/api/forum.js is replaced. Keep the existing root forum.js as a separate path and replace it with the root file from this patch. Leave the existing deployment command in place.

    node prepare-assets.mjs && npx wrangler deploy

4. After the deployment succeeds, refresh the site. The asset preparation step excludes assets/ability-icons, so the old illustrations can stay in GitHub.
5. Check the Wiki dropdown and search for Reprisal. Test the Join form as a visitor. Sign in as admin and go to Forum → Administration → Applications. Review or delete the test entry. Verify a private invitation with a second approved account and inspect the alliance border in Members on desktop and mobile.

## Behavior

- Contact choices are Discord, email and other social platforms. Applications are stored in D1 until an admin deletes them. The old FormSubmit email relay is removed. Respond personally. Accepting an application only updates its status. Account approval and the server whitelist remain separate.
- Public rooms are for signed-in approved accounts. In private rooms, the owner invites members and invitees must accept before reading or writing. New members can see recent history. Room chat is text only. DMs retain image attachments. Open chats refresh every 8 seconds while the tab is visible and display the latest 200 messages.
- The feed sorts the latest 200 loaded posts including pinned posts. Replies support nested conversations. Public profiles show the active alliance in the top-right corner. Leaders can set their alliance color in Alliances → View alliance. Gold is the default.
- All seven Rings use the Preview 9.3 reference. Each Ring and ability has a shareable link such as /rings.html?ring=Pride#sovereigns-grasp. The existing model viewer, ring sprites and Soulchild remain. No Minecraft mod or plugin changes are needed.
- Tested against local SQLite with a D1-compatible test adapter. Browser layout and live Cloudflare deployment still need verification. For rollback, restore the previous Git commit and leave the additive tables in place.
