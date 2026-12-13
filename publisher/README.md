# HRY Publisher setup

Open https://hry433.github.io/publisher/admin.html, paste your GitHub token, pick a game folder, add art from SteamGridDB, write the description and tag, then click Publish. The page commits the game folder and updates games.json in one commit.

## Setup
1. GitHub: create a fine-grained token limited to `hry433/hry433.github.io`, with Contents: Read and write. Paste it into the page. Tick "Remember on this device" only on your own computer.
2. SteamGridDB: get a free API key and paste it into the page once.
3. Copy `admin.html` into the root of `hry433.github.io` and push.

No Firebase, no billing, no server. Anyone who opens the page can see the form, but publishing needs your token.

## Notes
- The token is stored in this browser's local storage when you tick "Remember". Don't use the page on a shared computer.
- Each publish is one commit, so GitHub Pages rebuilds once.
- Game files are read in the browser, so very large folders use a lot of memory. Keep builds reasonably small.
- SteamGridDB has art and titles only. Descriptions and genres stay manual.
- Not tested here: I couldn't reach GitHub or SteamGridDB from the sandbox. Test one small game first.
