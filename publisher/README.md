# HRY Publisher setup

Publishes a game from https://hry433.github.io/admin.html: pick a folder, fill details from Steam or the App Store, click Publish. The server commits the files and updates games.json in one commit.

## One-time setup
1. Firebase project `hry433-launcher`: upgrade to the Blaze plan (outbound calls to Steam, the App Store and GitHub need it).
2. Authentication > Sign-in method: enable Google. Authentication > Settings > Authorized domains: add `hry433.github.io`.
3. GitHub: create a fine-grained token limited to the repo `hry433/hry433.github.io`, with Contents: Read and write. Then store it:
   `firebase functions:secrets:set GITHUB_TOKEN`
4. Edit `functions/.env`: set `ADMIN_EMAILS` to your Google address (comma-separate more if needed).
5. Install and deploy from this folder:
   `cd functions && npm install && cd .. && firebase deploy --only functions`
6. Copy `admin.html` into the root of the `hry433.github.io` repo and push. It opens at https://hry433.github.io/admin.html.

## Notes
- Only verified admin emails pass the server check. The page itself can't publish for anyone else.
- Each publish is one commit, so GitHub Pages rebuilds once.
- Uploads are capped at 9 MB per publish (Firebase's request limit). Bigger games need Firebase Storage or GitHub Releases.
- Steam and App Store lookups run on the server, so browser CORS limits don't apply.
- The Steam `background_raw` image fills the Featured `hero` slot. Change it in the form if you want a different one.
- Not tested here: I couldn't reach Firebase or GitHub from the sandbox. Check the first publish carefully.
