# Lost Island

A 2D pixel-art survival adventure game that runs in the browser. You wash ashore on a mysterious island. Survive, craft, build a home, and explore five worlds with 34 biomes: Verdara (Tropical Island), Cryolune (Ice Kingdom), Ignivar (Fire Kingdom), Faevelia (Fairy Kingdom) and Aetherion (Sky Kingdom). In single player, Aetherion opens after the Faevelia story.

The home screen has three modes:

- **Single Player**: your own island. Works as a guest or with an account.
- **Multiplayer**: create a private server, share its invitation code (like `ISLAND-7K3P`), and play in the same world with friends.
- **World for Everyone**: public worlds anyone with an account can join. Players are placed in a world with space, and a new one opens when they're all full.

## What's in this repository

| Path | What it is |
|---|---|
| `index.html` | **The complete game.** HTML, CSS and JavaScript in one file. This is what GitHub Pages serves. |
| `src/` | The same game split into source parts, for easier editing. |
| `tools/build.sh` | Joins `src/` back into `index.html`. |
| `firestore.rules` | Security rules for Cloud Firestore (accounts, cloud saves, multiplayer characters). |
| `database.rules.json` | Security rules for the Realtime Database (multiplayer servers, live positions, shared world, chat, trades). |
| `firebase.json`, `firestore.indexes.json` | Optional: lets you deploy both rule files with the Firebase CLI. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |

There are no image, sound or font files to manage:

- **Sprites, icons, maps and the logo** are all drawn in code at runtime.
- **Music and sound effects** are made with the Web Audio API.
- **Fonts** (Pixelify Sans and Nunito) load from Google Fonts. If they can't load, the game falls back to system fonts.
- **The Firebase SDK** (v13.5.1) loads from Google's CDN only when accounts are switched on.

## Play it locally

Because the game is one file, you can open `index.html` directly in a browser to play as a guest.

To test accounts, serve the folder over HTTP instead (Firebase sign-in doesn't work from `file://`). In the repository folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. If you're using Firebase, add `localhost` to your Authorized domains (it's usually there already).

## Publish on GitHub Pages

1. Upload **all files in this folder** to the root of the `noend3000/lost-island` repository. `index.html` must be at the top level, not inside a subfolder. Include the hidden `.nojekyll` file.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the **main** branch and the **/ (root)** folder, then click **Save**.
4. After a minute or two the game is live at **https://noend3000.github.io/lost-island/**.

All paths are relative or full URLs, so the game works inside the `/lost-island/` subpath with no changes.

## Turn on accounts and cloud saves (Firebase)

The config is already in place. Steps 4 to 6 still need doing once in the Firebase console. If Firebase can't be reached, the game falls back to guest mode with saves kept in the browser.

1. Go to https://console.firebase.google.com and create a project. The free Spark plan is enough.
2. In the project, click **Add app → Web**. Copy the `firebaseConfig` object it shows.
3. The game is already connected to the **lost-island-fad95** project: the config is set near the top of `index.html` (and `src/p1.html`) as `window.LI_FIREBASE_CONFIG`. To switch projects, replace that object with another project's web config.

   The web config is meant to be public. Your players' data is protected by the security rules. **Never** put a service account key, private key or Admin SDK credentials in this project.
4. In **Authentication → Sign-in method**, enable **Email/Password**.
5. In **Authentication → Settings → Authorized domains**, add `noend3000.github.io`.
6. In **Firestore Database**, create a database. Then open the **Rules** tab, paste the contents of `firestore.rules` and click **Publish**.
   - Or use the Firebase CLI: run `npm i -g firebase-tools`, then `firebase login`, then `firebase use --add` (choose your project), then `firebase deploy --only firestore:rules`.
7. Commit the updated `index.html`. Players can now create accounts, log in, reset passwords and keep their progress across devices.

### Username login

`window.LI_ACCOUNT_OPTIONS = { usernameLogin: true }` lets players log in with their username. To make this work, the account email is stored in the public username lookup, so anyone who knows a username could find that player's email. Set it to `false` for email-only login, and emails won't be stored there.

### What is stored in Firestore

| Collection | Contents | Who can read |
|---|---|---|
| `usernames/{name}` | Username, user ID (and email if username login is on) | Anyone, one document at a time |
| `profiles/{uid}` | Username, level, avatar, playtime, number of achievements | Signed-in players |
| `saves/{uid}` | The full game save and settings | Only that player |
| `savemeta/{uid}` | Time of the last save and which device made it (stops an older device overwriting newer progress) | Only that player |

## Editing the game

Edit the files in `src/`, then run:

```bash
bash tools/build.sh
```

This rebuilds `index.html`. You can also edit `index.html` directly. If you do, `src/` will be out of date, so pick one way of working and stick to it.

## Saves

- Guest saves are stored in the browser's localStorage under `lost-island-save-v1`.
- When a player is logged in, the save is stored under `lost-island-save-v1:<user id>` and also synced to Firestore.
- Older saves from earlier versions of the game are migrated automatically.

## Multiplayer

Multiplayer is real: every character you see is another signed-in player connected through your Firebase Realtime Database. There are no bots and no fake player counts. Until the Realtime Database is set up, the Multiplayer and World for Everyone buttons say that online play isn't switched on yet.

### Switch it on (one time)

1. In the Firebase console (project **lost-island-fad95**), open **Build → Realtime Database** and click **Create Database**. Pick the location closest to your players, and start in **locked mode**.
2. At the top of the **Data** tab, copy the database URL, for example `https://lost-island-fad95-default-rtdb.asia-southeast1.firebasedatabase.app`.
3. In `index.html` (and `src/p1.html`), paste it into the config: `databaseURL: "https://..."`.
4. Open the **Rules** tab of the Realtime Database, replace everything with the contents of `database.rules.json`, and click **Publish**.
5. In **Firestore Database → Rules**, publish the updated `firestore.rules` (it adds the `mpchars` collection for multiplayer characters).
6. Commit the new files to GitHub.

With the CLI instead: `firebase deploy --only database,firestore:rules`.

### How it works

- **Servers**: each server has a fixed world seed, so every player generates the same worlds. Only changes (chopped trees, mined rocks, buildings, floors, chests, storage) are stored and shared. The server's starting world uses `rooms/{id}/obj` and `rooms/{id}/flr`; the other worlds use `rooms/{id}/w/{world}/obj` and `.../flr`.
- **World travel**: on a server all five worlds are open. Use a portal or the world button on the multiplayer bar. Everyone who travels to the same world on the same server meets in the same shared world. Your character (bag, gear, health, level, look) travels with you. The players list shows which world each player is in. If travel fails, you stay where you were. When you rejoin, you return to the world you were last in.
- **Chests** are claimed with a server transaction, so only the first player to open a chest gets its loot.
- **Time** comes from the server, so everyone shares the same day and night. Sleeping through the night is turned off on servers.
- **Your character**: multiplayer uses a separate character per account (inventory, gear, level) that travels with you between servers. It's saved in the browser and in Firestore `mpchars/{uid}`. Your single-player island is never changed by multiplayer.
- **Presence**: positions update about 8 times a second while moving. When a player closes the game or loses connection, the database removes them automatically. The game reconnects by itself after a short drop.
- **Owners** can rename the server, change the player limit, list it publicly, remove or ban players, transfer ownership, close the server (the world is saved and can be reopened) or delete it. World for Everyone servers have no owner powers.

### Security

`database.rules.json` makes the server enforce:

- **Members:** only members who aren't banned can read or change a server's world, chat or trades.
- **Owners:** only the owner can change settings, remove or ban players, close or delete the server. A banned player can't rejoin.
- **Your own data:** players can only write their own position, messages and trade offers.
- **Names:** usernames are unique, enforced by Firestore (`usernames/{name}` belongs to exactly one account, and `profiles/{uid}.username` can never change). Every name shown in multiplayer, on characters, in chat, in trades, player lists and server owners, is looked up from that registry by the player's account ID. A modified client can't appear under someone else's name. The older `unames` and `names` records in the Realtime Database are no longer used and are left untouched.
- **Chat:** messages are limited to 200 characters, with a short cooldown between messages.
- **The King:** `config/king` can't be written by anyone from the game. `king/protect` can only be changed by that UID.
- **Worlds:** world data is only accepted for the five real worlds.
- **Size and format:** world edits, trades and positions are size- and format-checked.

**Limits to be aware of.** There are no Cloud Functions on the free plan, so the game logic runs in the players' browsers. The rules stop players from changing other players' data or settings. They can't stop someone with a modified browser from giving their own character items, or from editing world objects on a server they belong to. Trades are honoured by both players' games. Server capacity is checked when joining. Hostile creatures and bosses are still separate for each player: you can fight side by side, but each player sees their own creatures.

### The King of Lost Island

One account, the game creator's, is the King. The King is identified **only** by a Firebase Authentication UID stored at `config/king` in the Realtime Database. The rules make `config` read-only for everyone, including the King, so it can only be set in the Firebase console. Usernames play no part, so nobody can copy or claim the role.

To set it (one time):

1. In the game, log in with the creator account and open the account page (top-right badge). Copy the **Player ID**. You can also find it in Firebase console → Authentication → Users, in the User UID column.
2. In Firebase console → **Realtime Database → Data**, hover the database root, click **+**, enter the key `config`, click **+** again on `config`, enter the key `king` and paste the UID as the value (a string). Click **Add**.

The King gets:

- a golden crown, a KING title above the name, and a royal aura
- a KING badge in player lists and chat
- a royal announcement when entering a server or another player's world

The **King protection** switch (shown only to the King, under the health bars) is stored at `king/protect`, and the rules allow only the `config/king` UID to change it. While it's ON, the King's health can't go down: not from creatures, bosses, cold, heat or hunger, and the King can't die. Everyone sees a golden shield and a *Protected* badge. Turning it OFF restores normal damage.

Lost Island has no player-versus-player combat: no player can ever damage another player. Damage from creatures and the environment is calculated in each player's own game. The server decides who the King is and whether protection is on, and no other account can change either.

## Usage on the free (Spark) plan

The Realtime Database free tier allows 100 simultaneous connections and 10 GB of downloads a month. A few friends playing for hours stay well inside this. Busy public worlds use more, so watch **Realtime Database → Usage**.
