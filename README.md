# Lost Island

A 2D pixel-art survival adventure game that runs in the browser. You wash ashore on a mysterious island. Survive, craft, build a home, and explore four worlds with 30 biomes: Lost Island, the Frozen Expanse, the Ember Isles and the Enchanted Wilds.

Players can play as a guest, or create an account to keep their progress in the cloud (Firebase).

## What's in this repository

| Path | What it is |
|---|---|
| `index.html` | **The complete game.** HTML, CSS and JavaScript in one file. This is what GitHub Pages serves. |
| `src/` | The same game split into source parts, for easier editing. |
| `tools/build.sh` | Joins `src/` back into `index.html`. |
| `firestore.rules` | Security rules for Cloud Firestore. Each player can only read and write their own save. |
| `firebase.json`, `firestore.indexes.json` | Optional: lets you deploy the rules with the Firebase CLI. |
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

Until you do this, the game runs in guest mode: progress saves in each player's browser, and the account screen says online accounts aren't switched on yet.

1. Go to https://console.firebase.google.com and create a project. The free Spark plan is enough.
2. In the project, click **Add app → Web**. Copy the `firebaseConfig` object it shows.
3. Open `index.html`, find this line near the top:
   ```js
   window.LI_FIREBASE_CONFIG = null;
   ```
   Replace `null` with your config, for example:
   ```js
   window.LI_FIREBASE_CONFIG = {
     apiKey: "...",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
   If you also edit `src/`, make the same change in `src/p1.html`.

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

Multiplayer is **not built yet**. The account system is ready for it (unique usernames, public profiles, player IDs). Real-time shared worlds will need a real-time backend on top of GitHub Pages, for example Firebase Realtime Database or Firestore listeners with Cloud Functions, or a WebSocket server.
