Lost Island
A 2D pixel-art survival adventure game that runs in the browser. You wash ashore on a mysterious island. Survive, craft, build a home, and explore six worlds with 42 biomes: Verdara (Tropical Island), Cryolune (Ice Kingdom), Ignivar (Fire Kingdom), Faevelia (Fairy Kingdom), Aetherion (Sky Kingdom) and Magic Island (Realm of Wonders). In single player, Aetherion opens after the Faevelia story. Magic Island opens only when your own character reaches Level 100.
The home screen has three modes:
Single Player: your own island. Works as a guest or with an account.
Multiplayer: create a private server, share its invitation code (like `ISLAND-7K3P`), and play in the same world with friends.
World for Everyone: public worlds anyone with an account can join. Everyone is placed in the same shared public world, with no fixed player limit.
What's in this repository
Path	What it is
`index.html`	The complete game. HTML, CSS and JavaScript in one file. This is what GitHub Pages serves.
`src/`	The same game split into source parts, for easier editing.
`src/p4d.js`	Magic Island: map, creatures, companions, items, recipes and story.
`src/p9.js`	Magic Island in multiplayer: the personal Level 100 unlock record.
`src/p4e.js`	Taming and the Animal Collection: every aggressive creature, companions, levels, rarity.
`src/p4f.js`	Trees: chopping with hands or an axe, drops (wood, species leaves, saplings), planting and growth.
`src/p4g.js`	Stone Golem automatic storage: Master Storage Chest, item labels on Storage Boxes, sorting, 100-block working area, shared access and which game runs the shared helpers.
`src/p4h.js`	Iron Golem Spawner: one guardian golem per spawner, 25-block patrol, defence, respawning.
`src/p4i.js`	Farming: farmland, 35 crops, watering, rain, harvesting, tools, farm recipes, Farm tab.
`src/p4j.js`	Farm animals: cows, pigs, chickens, pens, breeding, eggs and milk.
`src/p4k.js`	Enchanting, part 1: the 68 enchantments, bows and arrows, books, and every enchantment effect with its limits.
`src/p4l.js`	Enchanting, part 2: Enchanting Table, Anvil, magic (mana and spells), and the enchantment display.
`src/p3x.js`	Bigger worlds: keeps each original map, grows the new land around it, land bridges, new waystones and treasure, and the storage keys for old saves and servers.
`src/p4m.js`	Item icons for farming, crops, seed packets, farm food, farm animals, Garden Shears and Garden Trowel.
`docs/item-icons.png`	A picture of every item icon in the game, for reference (the game draws the icons itself, so it does not load this file).
`src/p9b.js`	Hidden command box (Ctrl + Shift + Q).
`tools/build.sh`	Joins `src/` back into `index.html`.
`firestore.rules`	Security rules for Cloud Firestore (accounts, cloud saves, multiplayer characters).
`database.rules.json`	Security rules for the Realtime Database (multiplayer servers, live positions, shared world, chat, trades).
`firebase.json`, `firestore.indexes.json`	Optional: lets you deploy both rule files with the Firebase CLI.
`.nojekyll`	Tells GitHub Pages to serve the files as they are.
There are no image, sound or font files to manage:
Sprites, icons, maps and the logo are all drawn in code at runtime.
Music and sound effects are made with the Web Audio API.
Fonts (Pixelify Sans and Nunito) load from Google Fonts. If they can't load, the game falls back to system fonts.
The Firebase SDK (v13.5.1) loads from Google's CDN only when accounts are switched on.
Play it locally
Because the game is one file, you can open `index.html` directly in a browser to play as a guest.
To test accounts, serve the folder over HTTP instead (Firebase sign-in doesn't work from `file://`). In the repository folder, run:
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000. If you're using Firebase, add `localhost` to your Authorized domains (it's usually there already).
Publish on GitHub Pages
Upload all files in this folder to the root of the `noend3000/lost-island` repository. `index.html` must be at the top level, not inside a subfolder. Include the hidden `.nojekyll` file.
In the repository, go to Settings → Pages.
Under Build and deployment, set Source to Deploy from a branch, choose the main branch and the / (root) folder, then click Save.
After a minute or two the game is live at https://noend3000.github.io/lost-island/.
All paths are relative or full URLs, so the game works inside the `/lost-island/` subpath with no changes.
Turn on accounts and cloud saves (Firebase)
The config is already in place. Steps 4 to 6 still need doing once in the Firebase console. If Firebase can't be reached, the game falls back to guest mode with saves kept in the browser.
Go to https://console.firebase.google.com and create a project. The free Spark plan is enough.
In the project, click Add app → Web. Copy the `firebaseConfig` object it shows.
The game is already connected to the lost-island-fad95 project: the config is set near the top of `index.html` (and `src/p1.html`) as `window.LI_FIREBASE_CONFIG`. To switch projects, replace that object with another project's web config.
The web config is meant to be public. Your players' data is protected by the security rules. Never put a service account key, private key or Admin SDK credentials in this project.
In Authentication → Sign-in method, enable Email/Password.
In Authentication → Settings → Authorized domains, add `noend3000.github.io`.
In Firestore Database, create a database. Then open the Rules tab, paste the contents of `firestore.rules` and click Publish.
Or use the Firebase CLI: run `npm i -g firebase-tools`, then `firebase login`, then `firebase use --add` (choose your project), then `firebase deploy --only firestore:rules`.
Commit the updated `index.html`. Players can now create accounts, log in, reset passwords and keep their progress across devices.
Username login
`window.LI_ACCOUNT_OPTIONS = { usernameLogin: true }` lets players log in with their username. To make this work, the account email is stored in the public username lookup, so anyone who knows a username could find that player's email. Set it to `false` for email-only login, and emails won't be stored there.
What is stored in Firestore
Collection	Contents	Who can read
`usernames/{name}`	Username, user ID (and email if username login is on)	Anyone, one document at a time
`profiles/{uid}`	Username, level, avatar, playtime, number of achievements	Signed-in players
`saves/{uid}`	The full game save and settings	Only that player
`savemeta/{uid}`	Time of the last save and which device made it (stops an older device overwriting newer progress)	Only that player
Editing the game
Edit the files in `src/`, then run:
```bash
bash tools/build.sh
```
This rebuilds `index.html`. You can also edit `index.html` directly. If you do, `src/` will be out of date, so pick one way of working and stick to it.
Saves
Guest saves are stored in the browser's localStorage under `lost-island-save-v1`.
When a player is logged in, the save is stored under `lost-island-save-v1:<user id>` and also synced to Firestore.
Older saves from earlier versions of the game are migrated automatically.
Multiplayer
Multiplayer is real: every character you see is another signed-in player connected through your Firebase Realtime Database. There are no bots and no fake player counts. Until the Realtime Database is set up, the Multiplayer and World for Everyone buttons say that online play isn't switched on yet.
Switch it on (one time)
In the Firebase console (project lost-island-fad95), open Build → Realtime Database and click Create Database. Pick the location closest to your players, and start in locked mode.
At the top of the Data tab, copy the database URL, for example `https://lost-island-fad95-default-rtdb.asia-southeast1.firebasedatabase.app`.
In `index.html` (and `src/p1.html`), paste it into the config: `databaseURL: "https://..."`.
Open the Rules tab of the Realtime Database, replace everything with the contents of `database.rules.json`, and click Publish.
In Firestore Database → Rules, publish the updated `firestore.rules` (it adds the `mpchars` collection for multiplayer characters).
Commit the new files to GitHub.
With the CLI instead: `firebase deploy --only database,firestore:rules`.
How it works
Servers: each server has a fixed world seed, so every player generates the same worlds. Only changes (chopped trees, mined rocks, buildings, floors, chests, storage) are stored and shared. The server's starting world uses `rooms/{id}/obj` and `rooms/{id}/flr`; the other worlds use `rooms/{id}/w/{world}/obj` and `.../flr`.
Shared story and world travel: on a new server, Verdara (and the server's starting world, if it's a different one) is open, and the Ancient Portal is dormant. When any one player finishes all 7 Verdara main missions, the whole server unlocks Cryolune, Ignivar, Faevelia and Aetherion for everyone: players online now, and anyone who joins later. Nobody else has to repeat the missions. The unlock is saved in the server's data (`rooms/{rid}/story`), so it stays after leaving, reconnecting or changing worlds, in private servers and in World for Everyone. A player whose multiplayer character already finished Verdara on another server counts too: joining a locked server records their story there and unlocks it in about 40 seconds. The Worlds panel shows the server's progress (best player so far, missions done out of 7). Single player keeps its own story exactly as before.
Use a portal or the world button on the multiplayer bar to travel. Everyone who travels to the same world on the same server meets in the same shared world. Your character (bag, gear, health, level, look) travels with you. If travel fails, you stay where you were. When you rejoin, you return to the world you were last in; if that world isn't open on the server yet, you return to Verdara.
Chests are claimed with a server transaction, so only the first player to open a chest gets its loot.
Time comes from the server, so everyone shares the same day and night. Sleeping through the night is turned off on servers.
Your character: multiplayer uses a separate character per account (inventory, gear, level) that travels with you between servers. It's saved in the browser and in Firestore `mpchars/{uid}`. Your single-player island is never changed by multiplayer.
Presence: positions update up to about 7 times a second while moving. Each player only receives the positions of players in their own area of their world (see Server capacity). When a player closes the game or loses connection, the database removes them automatically. The game reconnects by itself after a short drop.
Owners can rename the server, change the player limit (2 to 100 players, or Unlimited), list it publicly, remove or ban players, transfer ownership, close the server (the world is saved and can be reopened) or delete it. World for Everyone servers have no owner powers and no player limit.
Security
`database.rules.json` makes the server enforce:
Members: only members who aren't banned can read or change a server's world, chat or trades.
Shared world: any member may change ordinary world objects (chests, golems, farms, animals, buildings), whoever placed them; see Shared world.
Owners: only the owner can change settings, remove or ban players, close or delete the server. A banned player can't rejoin.
Your own data: players can only write their own position, messages and trade offers.
Names: usernames are unique, enforced by Firestore (`usernames/{name}` belongs to exactly one account, and `profiles/{uid}.username` can never change). Every name shown in multiplayer, on characters, in chat, in trades, player lists and server owners, is looked up from that registry by the player's account ID. A modified client can't appear under someone else's name. The older `unames` and `names` records in the Realtime Database are no longer used and are left untouched.
Chat: messages are limited to 200 characters, with a short cooldown between messages.
King and Queen: `config/king` and `config/queen` can't be written by anyone from the game. `king/protect` can only be changed by the King's UID, and `queen/protect` only by the Queen's UID.
PvP: every attack is checked by the rules (membership, world, distance, cooldown, damage cap, spawn protection, King and Queen protection).
PvP defeats: one defeat per real hit, the loot bag and XP claim are each accepted once, and each loot item can be claimed by one player only (see Defeat by another player).
Worlds: world data is only accepted for the five real worlds.
Shared story: each finished Verdara mission is stored as its own record (`story/m/{uid}/q0`…`q6`), written by that player only, in order, one at a time, at least 5 seconds apart, and never changed or deleted. `story/done` is accepted only when one player's seven records all exist, can't be changed or deleted afterwards, and travel into, or edits of, a locked world are refused. Changing a value in the browser opens nothing.
Size and format: world edits, trades and positions are size- and format-checked.
Limits to be aware of. There are no Cloud Functions on the free plan, so the game logic runs in the players' browsers. The rules stop players from changing other players' data or settings. They can't stop someone with a modified browser from giving their own character items, from sending mission records for missions they didn't really play (the rules only make that slow and visible: in order, one at a time, under their own name), or from editing world objects on a server they belong to. Trades are honoured by both players' games. Server capacity is checked when joining. Hostile creatures and bosses are still separate for each player: you can fight side by side, but each player sees their own creatures.
The Creator King and the Creator Queen
Two accounts can hold a royal role: the Creator King (`/config/king`) and the Creator Queen (`/config/queen`). Each role is identified only by a Firebase Authentication UID stored in the Realtime Database. Usernames play no part, so nobody can copy or claim a role. The rules make `config` read-only for every game client, including the King and the Queen, so these values can only be set in the Firebase console. The royal role works whenever that account is signed in: in single player, private servers and World for Everyone.
Setting a royal UID (one time each, after publishing `database.rules.json`):
Get the UID. The person signs in to the game and opens the Account panel. The Royal status box shows their player ID (UID) with a Copy button. They send it to you. You can also find it in Firebase console → Authentication → Users: find their email and copy the User UID.
Store it. Firebase console → Realtime Database → Data. Open the `config` node (create it if needed: hover the top line, click +, key `config`). Click + next to `config`, enter the key `king` or `queen`, paste the UID as the value, and click Add. It must be the UID alone: no spaces, no quote marks, not inside another object.
Or with the Firebase CLI: `firebase database:set /config/queen --data '"THE_UID"'` (double quotes inside single quotes, so it's stored as text).
Check it. The person opens Account → Royal status and presses Check again. It should say "/config/queen matches your UID: you are the CREATOR QUEEN". If not, the box names the exact problem: rules not published, the value having spaces or quotes, or the value belonging to a different account.
The console and CLI use your owner access, which security rules don't restrict. No one using the game can create, change or delete `/config/king` or `/config/queen`.
How the game reads the royal UIDs. Each check reads `/config` twice:
Directly from the server: a REST request to `<databaseURL>/config.json` with the player's sign-in token. The same rules apply.
Through the live connection: the Firebase SDK's `get()`.
The Royal status box shows what each read returned:
the exact database address the game uses;
the keys found under `/config`;
the HTTP status;
what the live connection returned.
"Empty" appears only when the server itself confirms there is nothing at that exact path. A refused read, a missing database or a network problem is shown as an error, and the check retries on its own.
While you are not recognised, the game re-checks every 5 minutes, so a UID added while the game is open is picked up without reloading. Check again re-checks immediately.
If the box says `/config` has no keys, or shows a different key such as `"King"`, the UID is not where the game reads it:
a different database (compare the address);
a misspelled key;
Cloud Firestore instead of the Realtime Database.
What each royal gets:
Look: a crown (golden for the King; golden and pink for the Queen), a KING or QUEEN title beside the username, and a royal aura (golden; golden and pink).
Badges: a CREATOR KING or CREATOR QUEEN badge in player lists, server members and chat.
Announcements: a royal announcement when entering a server or travelling into another player's world.
Unlimited coins: the coin display shows ∞, every shop item can be bought, and buying never lowers the coin balance. The saved coin number stays a normal number, so there's no fake huge balance and nothing can overflow. Other players keep the normal coin system.
Protection switch: under the health bars and in the Character panel (key K), shown only to that royal. While it's ON:
no player can damage or defeat them
creatures, bosses, heat, cold, hunger and hazards can't lower their health
they can't die
everyone sees a golden shield and a PROTECTED badge
While it's OFF, they take normal damage and the normal PvP loot and XP rules apply. The setting stays the same on every server and in every world, after travel and reconnecting.
Who can change what (database rules):
`/config/king` and `/config/queen`: nobody from the game.
`/king/protect`: only the `config/king` UID.
`/queen/protect`: only the `config/queen` UID. The King can't change the Queen's switch, and the Queen can't change the King's.
PvP hits on a protected King or Queen are refused, and a protected King or Queen can't be recorded as defeated.
Limits on the free Spark plan: the role itself, the protection switches and PvP protection are enforced by the database rules. Unlimited coins, shop purchases, creature, boss, hazard and hunger protection run in the royal's own game, which reads the role and the switch from the database. That's because coins, shops and health are stored by each player's own game for everyone, not only for royals. So a modified browser could give itself coins, or ignore damage, whatever the database says. That's true for any player, royal or not. Making that impossible needs server-owned coins and health written only by Cloud Functions (Blaze plan).
Shared world (multiplayer)
In multiplayer the world is fully shared. Every signed-in player on the server can use ordinary world objects, whoever placed them. Nobody has to ask, invite or approve.
What everyone can do
Storage Boxes: open, take, store, move items between chests, set, rename or remove labels, and break them (empty them first, as before).
Master Storage Chests: open, store, take, and use them with any Stone Golem.
Stone Golems: open the menu, start, pause and resume organizing, check status and progress, view unsorted items and the error log, rename, change the Master Storage Chest, change the sorting setting, and pick it up (paused).
Buildings and structures: doors, gates, fences, walls, furniture, shelters and their storage, crafting stations, troughs, nests, animal shelters and decorations can be used and taken down.
Farms: plant, water, harvest, clear and remove any plot, and pick up dropped items.
Farm animals: feed, breed, name, milk, collect eggs, open pen gates and butcher.
Iron Golem Spawners: manage and pick up.
"Placed by" is still shown; it gives no extra rights.
What stays private
These stay private, in each player's own save:
inventory and equipment
appearance
level, XP and achievements
Magic Island unlock
account data
No shared-world change can touch them. The Creator King and Creator Queen systems are unchanged:
identity checks by UID
protection switches
unlimited coins
titles and effects
No duplicates, no losses
Chests and containers: every change to a chest, Master Chest, nest, trough or shelter storage is a server transaction on its latest contents. If two players grab the same stack, only one gets it. Your bag changes only after the server accepts.
Crops, milk, eggs, breeding and butchering are transactions on that crop or animal, so a crop is harvested once, a cow gives one milk, and a pair makes one baby.
Golem orders are transactions with an order number. Two players pressing Start at once start one sorting run. The golem always follows the newest order, and its own saves never overwrite an order another player just gave.
Only one golem per Master Storage Chest can carry a load at a time. The load is recorded in the chest with a receipt, as before.
Dropped items are added to a pile on the ground as a transaction, so two drops at once don't overwrite each other.
Who runs the golems and animals
Stone Golems, farm animals and Iron Golems move on exactly one game at a time, so they never work twice.
Stone Golems and farm animals: every player's game works out the same host from the server's player list: the player in that world with the smallest account id.
Iron Golems: their placer runs them while in that world.
Everyone else: sees them walk along the path the host shares.
If the host leaves: the next player takes over. A player whose connection drops is taken off the list by the server, usually within a minute, and the next one continues. An interrupted golem load is finished safely.
Database rules
In `database.rules.json`, the write rule for world objects (`rooms/<id>/obj` and `rooms/<id>/w/<world>/obj`) no longer checks an owner. It still requires all of these:
being signed in
being a member of the server and not banned
the server being open
the world being unlocked (Magic Island: your own Level 100 unlock)
the 1,000-character limit
A new object can only name you as its placer.
Everything else is unchanged:
player data (`users/<uid>`, `magic/<uid>`, presence, roster)
`/config/king` and `/config/queen`
PvP, loot and XP rules
Firestore rules
The old chest access lists (`rooms/<id>/acl`) are no longer used but are not deleted.
Publish the rules: Firebase console → Realtime Database → Rules → paste `database.rules.json` → Publish.
Honest limitations
The server checks who may write world objects, not what the change is. A modified browser run by a member could empty or break shared chests. This is what a fully shared world allows.
Creatures are still separate in each player's game, so an Iron Golem fights the creatures in its host's game.
PvP (multiplayer only)
On every multiplayer server, private and World for Everyone, in all five worlds, players can fight each other with the normal attack key (E or the Act button). The attack goes to whatever is closest in front of you: a creature or another player. Single player never has PvP.
Interface: health bars above every player, damage numbers, hit flashes, a red arrow over the player you'd hit, a PvP badge, an In combat status, a Nearby chip showing the closest player and distance, combat notifications, "Defeated by…" and "Victory" messages, and defeat announcements in chat.
Fair-play rules: 0.5 s between attacks, 3 seconds of protection after respawning or arriving in a world, a small knockback, and armour reduces damage as it does against creatures. The Nearby chip also shows the other player's level.
Defeat by another player: full loot and XP transfer
When another player lands the killing blow:
Everything you carry and wear drops in a loot bag where you fell: resources, food, tools, weapons, armour (with its durability), torch, charm and all your gold. The bag is drawn on the ground for everyone in that world and stays there when you disconnect.
All your lifetime XP goes to the winner, not just the XP toward your next level. The winner's level is recalculated with the normal level-up rules, so several levels can be gained at once, with the usual health, energy and recipe rewards.
You restart at Level 1 with 0 XP and wake up at camp with the normal 3 seconds of protection. Your account, name, appearance, pets, achievements and story progress are kept.
Collecting: stand on the bag and press E or Act, then Take all. For the first 30 seconds only the winner can take from it; after that anyone in that world can. Each item can be taken by one player only. An empty bag disappears.
Messages: you see who defeated you, how much XP they took and that your loot was dropped. The winner sees Victory with the XP gained and any new levels. Everyone gets a chat announcement.
What doesn't count: creature, boss, hunger, heat and cold deaths keep the normal collapse (30% of carried resources and food). So does a fight where a player hurt you but something else finished you off. A Phoenix Feather still saves you. While Creator King protection is ON, the King can't be defeated, so nothing is dropped or transferred. With protection OFF, the King follows the same rules. Single player never changes.
What the database checks (`database.rules.json`):
A defeat is accepted only once per real hit. The defeat record is `kills/{victim}_{hit time}`, and it must name a hit from that killer: recent (≤15 s), in the same world as the victim. It's written by the victim's own account, at most once, and never edited.
It must arrive together with its loot bag, with matching killer, world, XP and item count. The bag must lie next to where the victim stood, and hold at most 48 well-formed items.
The XP must fit the level the victim showed everyone (level is part of presence).
The winner's XP claim (`xpc/{id}`) can be made once, only by the real winner.
Each loot item (`loot/{id}/c/{slot}`) can be claimed once, only by a member standing next to the bag, in the same world and alive. During the first 30 seconds, only the winner can claim.
Records stay put: items, claims and defeat records can't be changed or deleted, and a bag can be removed only once it's empty.
To stop refresh tricks, the defeated player's reset (Level 1, empty bag) is saved before the loot is written. Refreshing or reconnecting can't bring the items back or repeat the transfer.
Limit on the free Spark plan: characters (bag, gear, XP, level) are stored by each player's own game, not by a server. The rules make the transfer happen once and stop items being duplicated through the shared bag. A modified browser could still hide items before dying, refuse to reset, or give itself items or XP directly. Making that impossible needs server-owned characters: inventory and XP written only by Cloud Functions, which require the Blaze (pay-as-you-go) plan.
How attacks are checked
Each attack is written to `rooms/{id}/hits/{victim}/{attacker}`. `database.rules.json` accepts it only if:
the attacker is the signed-in account and a member of the server, and isn't banned
both players are online and alive, in the same world, and within 2.5 tiles
at least 0.45 s has passed since the attacker's last attack
the damage is between 1 and 60 (the game's real maximum is 55)
the target respawned more than 3 seconds ago
the target is not the Creator King or Creator Queen with protection ON
Only the hit player can read their hits. Defeat records (`rooms/{id}/kills`) can only be written by the defeated player and must name someone who actually hit them.
Limits on the free (Spark) plan
The rules stop illegal attacks, but each player's health still lives in their own browser. A modified game could ignore hits it legitimately received, or report a false health value. Making health fully server-owned needs Cloud Functions, which require the pay-as-you-go Blaze plan.
Magic Island (sixth world)
Magic Island is a world of floating islands under a starry sky. It has eight biomes: Glowing Forest, Giant Mushroom Grove, Fairy Gardens, Enchanted Lake (with a magical waterfall), Crystal Caves, Wizard Towers, Hidden Ruins and the Floating Isles, joined by floating bridges.
It has its own music scale, colour tints, glowing plants and drifting light.
Unlock: personal Level 100
Personal. Every player must reach Level 100 with their own character. Another player's level, achievements or unlock never opens it for you, and finishing the shared Verdara story doesn't open it either. The story still opens the original five worlds for the whole server, exactly as before.
Single player. Your single-player character must reach Level 100 once. The unlock is then kept in that save, even if your level drops later.
Multiplayer (private servers and World for Everyone). When your multiplayer character reaches Level 100, the game writes a permanent record to `/magic/{your UID}` in the Realtime Database. The rules allow this record only:
for your own signed-in UID;
once (it can't be changed or deleted);
with a level of 100 or more.
The same record works on every server, so the unlock survives reconnecting, joining another server, or losing levels in a PvP defeat.
What the database refuses. Without your own record, the database refuses:
travel into Magic Island (presence, roster and saved position);
edits to Magic Island tiles.
So following another player's portal, or changing a variable in the browser, doesn't get anyone in.
Honest limitation. The level number itself is calculated by the game in the player's browser, like the rest of the character. The database can't recalculate XP, so a determined cheater with a modified game could claim Level 100. Making this cheat-proof needs a trusted server that tracks XP, for example Cloud Functions, which require the Blaze plan.
Reaching it. Level 100 takes about 204,000 XP in total.
The Magic Portal
In single player, a Magic Portal stands next to the Ancient Portal in Verdara. It glows only for players who have unlocked Magic Island, and stays sealed and dark for everyone else.
The Worlds panel shows:
Locked: "Magic Island — LOCKED" and "Reach Level 100 personally to unlock this mysterious world."
Unlocked: "MAGIC ISLAND — UNLOCKED"
In multiplayer you can travel from the Worlds panel. Every player with access meets in the same shared Magic Island on that server.
Creatures and companions
Hostile: Crystal Dragons, Spell Guardians and Magical Golems.
Boss: the Elder Crystal Dragon. It wakes after you set four Ancient Runes in the Star Seal in the Hidden Ruins.
Tameable: Moonlight Fox and Enchanted Deer love moonberries; the Fairy Wolf loves fairy dust. Feed one three times and it becomes your companion:
Fox: lights the way and finds fairy dust.
Deer: heals you slowly.
Wolf: fights hostile creatures near you.
Companions travel with you to every world. Other players see them in multiplayer. Switch companions in the Character panel.
Resources, gear and story
New resources: Magic Crystals, Moonstones, Ancient Runes and Enchanted Wood, plus moonberries. Fairy Dust is the same item as in Faevelia.
New gear (recipes unlock at Level 100):
Arcane Pickaxe and Enchanted Axe
Crystal Blade and Moonstone Staff
the four-piece Arcane armor set: +10 defence and fast regeneration
Fairy Lantern, Rune Amulet and Moonlight Wings
Moonberry Pie and Starlight Elixir
Shop: Archmage Lumen's apprentice runs the Arcane Emporium.
Story: five Magic Island missions, plus three side quests and three achievements.
Taming and the Animal Collection
Every aggressive creature in all six worlds can be tamed: 29 species, plus the five bosses once they are weakened below 30% health. The gentle Moonlight Fox, Enchanted Deer and Fairy Wolf from Magic Island are part of the same system.
Taming
Carry the creature's favourite food, stand next to it and press H. On a phone, tap Tame.
A pink taming bar shows progress. The creature stops attacking while it eats.
How many portions it needs depends on its rarity: Common 1, Uncommon 2, Rare 3, Epic 4, Legendary 5, Mythical 6.
Hitting a creature resets its taming. Taming a boss counts as defeating it for the story.
Each tamed animal has a 15% chance to be one rarity higher than usual ("lucky!").
The Tameable creatures tab of the Animal Collection lists every species with its food.
Some examples:
Creature	Food
Wild Boar	Raw Meat
Crab	Raw Fish
Snow Wolf	Raw Meat ×2
Polar Bear	Raw Fish ×4
Fire Imp	Firebloom Petal ×2
Magma Slime	Magmite ×2
Shadow Wolf	Raw Meat ×3
Storm Elemental	Cloudsilk ×4
Crystal Dragon	Magic Crystal ×5
Magma Titan (boss)	Magmite ×6, weakened first
Companions
One active companion at a time. The others stay stored in the collection.
Stays close. It follows you between worlds and catches up if it falls behind.
Who it fights:
creatures that attack you;
creatures you attack;
in multiplayer, a player who attacked you in the last 8 seconds.
Who it never attacks: you, and peaceful players. It stops once the threat is gone.
Fighting styles: bite, charge, ranged bolts, area slams, swooping flyers, venom and healing. Each species has its own signature ability.
Rarity extras: higher rarities add Tough Hide, Loyal Heart, Fury, Shockwave and Mythic Aura.
Levels: animals gain XP in combat, up to Level 50. Health and attack rise with each level, and so does their size. From Level 15 they sparkle, and from Level 30 they glow.
Defeat and recovery: a defeated companion is never deleted. It recovers in 45 seconds to 5 minutes, depending on level. Feeding it halves the remaining time.
Rarity system: the game had no creature rarity before, so this update adds one: Common, Uncommon, Rare, Epic, Legendary, Mythical.
Collection limits
Maximum 10 animals per species, counting both active and stored ones. When you reach it, the game says "You have reached the maximum of 10 animals for this species."
Release an animal to make room for another of the same species.
Animal Collection (press P or the Animals button) shows, for each species:
an icon and a count such as "Wild Boar: 7/10";
each animal's name, level, rarity, health, attack, XP and abilities;
whether it is active, stored or recovering;
buttons to Select or Dismiss, Feed, Rename and Release.
Where the collection is saved
Single player: in your save. If you are signed in, it is saved to your account like the rest of your save. The 10-per-species limit is enforced by the game.
Multiplayer (all servers, all worlds, Magic Island): in the Realtime Database at `/zoo/{your UID}/{species}/{slot}`.
The limit is enforced by the database. Slots can only be numbered 0 to 9, so it refuses an 11th animal of a species no matter what the browser sends.
Only you can change it. Only you can read or write your collection, and a slot holding one animal can't be overwritten with a different one.
It follows you everywhere. It survives reconnecting, changing servers and travelling.
Edited saves don't help. Animals added by editing a local save are only accepted into free slots.
What other players see: your companion's species, name, level and rarity, sent with your presence.
Companion attacks in PvP: these use the normal PvP attack rules, which check distance, attack speed, the 60-damage maximum and King/Queen protection. They count as your attacks.
Honest limitations
An animal's level, XP, health and rarity are calculated in the player's browser, like the player's own level. The database checks their ranges (level 1–50, rarity 0–5) and the 10-per-species limit, but it can't verify that an animal really earned its level. Making that cheat-proof would need a trusted game server.
Wild creatures exist separately on each player's screen in multiplayer, as before. Two players never compete for the same wild boar.
Companions are visible to other players but can't be hit by them. In PvP they help their owner but don't take damage from players.
Bigger worlds (10x)
All six worlds are now about 10 times larger in playable area. The maps are 443 x 316 tiles instead of 140 x 100: about 3.2x wider and 3.2x taller, which is 10x the area.
How it works
The original map stays as it was. Each world's original 140 x 100 map is generated exactly as before and kept, tile for tile, in the top-left corner of the new map. Every old coordinate still points to the same place, so saves, bases, chests, animals, pets, quest places and discoveries keep their positions.
New land fills the rest. It is grown from that world's own biomes. Each biome gets about 9x its original area again, so every biome in every world ends up about 10x its original size; the table below shows the measurements. The new land uses:
the same ground as the original biome
the same kinds of trees, plants, resources and ore, in the same amounts (measured from the original world)
Extra features in the new land:
more caves, with chambers, tunnels and treasure in the deepest chamber
more ruins and villages (the Ice Kingdom's village huts appear in new village areas)
mountains with cliff rings, lakes, and rivers with crossings
small treasure ruins
about 9x as many treasure chests as before
Land bridges (sand, frozen ice, cloud paths or magic bridges, depending on the world) join the new land to the original lands. You can walk everywhere. Bridges only cross sea, void or sky, never the original land, and never into places that are still locked by the story.
Tree rules are unchanged. Trees and bushes appear when the world is generated. Chopped ones do not grow back on their own. Saplings and seeds you plant still grow.
Travel:
New waystones. Each new biome area has one, named by direction, for example "Tropical Forest (East)". Attune it once, then fast travel to it from any waystone. The Map lists them under Waystones in the new lands.
Map zoom. Zoom in around me on the Map shows the area near you.
Portals between worlds work as before and arrive at the same places.
Exploration percentage. Quests and the Cartographer achievement still count the original lands, so they are not 10x harder. The Map shows both numbers: original lands, and the whole world.
Playable area of each world
World	Original walkable tiles	New walkable tiles	Growth
Verdara (Tropical Island)	7,170	76,280	10.6x to 10.7x
Cryolune (Ice Kingdom)	8,579	90,523	10.5x to 10.6x
Ignivar (Fire Kingdom)	7,583	81,349	10.7x to 10.7x
Faevelia (Fairy Kingdom)	5,561	58,539	10.5x to 10.6x
Aetherion (Sky Kingdom)	3,241	34,192	10.4x to 10.6x
Magic Island	4,680	48,543	10.3x to 10.4x
The numbers are averages over three different world seeds; every seed makes a slightly different world. "Walkable" means land you can stand on, counting neither sea, void, lava, water, nor walls.
<details><summary>Every biome (tiles, averaged over three seeds)</summary>
World	Biome (all its tiles, walls and water included)	Original	New	Growth
Verdara	Sunny Beach	776	8,154	10.5x to 10.5x
Verdara	Tropical Forest	3,542	37,224	10.5x to 10.5x
Verdara	Deep Jungle	1,521	15,989	10.5x to 10.5x
Verdara	Mountain Area	887	9,322	10.5x to 10.5x
Verdara	Hidden Cave	594	6,244	10.5x to 10.5x
Verdara	Ancient Temple	323	3,396	10.5x to 10.6x
Verdara	Secret Lagoon	288	3,033	10.5x to 10.5x
Cryolune	Frozen Forest	5,033	53,072	10.5x to 10.6x
Cryolune	Snowy Mountains	714	7,534	10.5x to 10.6x
Cryolune	Ice Caves	540	5,702	10.5x to 10.6x
Cryolune	Frozen Lake	564	5,950	10.5x to 10.6x
Cryolune	Abandoned Snow Village	437	4,606	10.5x to 10.6x
Cryolune	Ancient Ice Temple	729	7,696	10.5x to 10.6x
Cryolune	Glacier Valley	576	6,076	10.5x to 10.6x
Cryolune	Arctic Tundra	549	5,786	10.5x to 10.6x
Ignivar	Palm Coast	4,186	44,147	10.5x to 10.6x
Ignivar	Bamboo Forest	1,005	10,602	10.5x to 10.6x
Ignivar	Tropical Swamp	904	9,546	10.6x to 10.6x
Ignivar	Hidden Waterfall Valley	810	8,547	10.6x to 10.6x
Ignivar	Volcanic Island	560	5,908	10.5x to 10.6x
Ignivar	Firelands	532	5,612	10.5x to 10.6x
Ignivar	Lava Caves	575	6,066	10.5x to 10.6x
Faevelia	Enchanted Forest	2,809	29,419	10.4x to 10.5x
Faevelia	Mushroom Forest	610	6,398	10.5x to 10.5x
Faevelia	Magical Fairy Gardens	351	3,674	10.4x to 10.5x
Faevelia	Dark Shadow Forest	610	6,395	10.5x to 10.5x
Faevelia	Crystal Caverns	744	7,813	10.5x to 10.6x
Faevelia	Ancient Ruins	364	3,822	10.5x to 10.5x
Faevelia	Floating Islands	287	3,014	10.5x to 10.5x
Faevelia	Cloud Kingdom	354	3,703	10.4x to 10.5x
Aetherion	Cloud Plains	1,093	11,630	10.5x to 10.7x
Aetherion	Aether Meadows	1,213	12,822	10.5x to 10.6x
Aetherion	Starfall Isles	272	2,855	10.4x to 10.6x
Aetherion	Royal Citadel	738	7,789	10.3x to 10.7x
Magic Island	Glowing Forest	1,966	20,597	10.4x to 10.5x
Magic Island	Giant Mushroom Grove	491	5,150	10.5x to 10.5x
Magic Island	Fairy Gardens	345	3,617	10.4x to 10.6x
Magic Island	Enchanted Lake	564	5,946	10.5x to 10.6x
Magic Island	Crystal Caves	567	5,943	10.4x to 10.5x
Magic Island	Wizard Towers	555	5,817	10.5x to 10.5x
Magic Island	Hidden Ruins	199	2,094	10.5x to 10.7x
Magic Island	Floating Isles	628	6,597	10.4x to 10.6x
</details>

Speed and memory
Ground painting. The ground is painted in 32 x 32-tile pieces, only around the camera. The single 7088 x 5056 picture the old method would need for a 10x world is too big for iPads and phones. One nearby piece is painted ahead of time on calm frames, so walking on stays smooth.
Object scans. Systems that looked for special objects every frame (Stone Golems, Iron Golem spawners, farm animals, saplings) now use an index of where those objects are, refreshed once a second.
The Map is drawn through one small image, which is much faster for 140,000 tiles.
Saves are smaller. They now keep only what changed from the generated world. A typical save went from 52 KB to 6 KB, and cloud saves shrink the same way.
Generating a new world takes about 0.2 to 0.7 seconds on a desktop computer the first time you enter it.
Old saves and existing servers
Old single-player and cloud saves (140 x 100) are converted automatically when they load. Everything from the original area is kept at the same coordinates, and the new land is added around it. Nothing is duplicated and nothing is reset.
Multiplayer servers keep working without any conversion:
objects in the original area keep their old database keys (0 to 13,999)
tiles in the new land use keys from 14,000 upward
an older copy of the game that has not been updated still sees the original area correctly; it only ignores the new land
Database rules: two small changes are needed (below).
Firebase rules for the bigger worlds
Player positions (`online` and `pos`): x may now go up to 443 (was 140) and y up to 316 (was 100).
Tile keys for world objects, floors and chest sharing (`obj`, `flr`, `acl`) may now have up to 6 digits (was 5), for keys from 14,000 upward.
Nothing else changed; every ownership and security check is the same.
Item icons
Every one of the game's 293 items has its own pixel-art icon. Before this update, 97 farming items showed an empty dark square: all 35 crops, their 35 seeds, the Hoe, Iron Hoe, Watering Can, Iron Watering Can, Sickle, and the farm foods and goods.
How icons work: every icon is 16x16 pixel art, drawn in the game's own code when it first appears. There are no image files to load, so nothing can break on GitHub Pages, iPad or phones, and the game does not get slower to load.
Same icon everywhere: every menu takes the picture from the same function, so an item looks the same in:
the bag and the Equipment screen
chests and Storage Boxes
the crafting menu and every shop (buy and sell lists)
the Farm tab (seed buttons, crop guide and your animals)
the animal menu
the Enchanting Table and the Anvil
tooltips
Pickups: the floating "+1 Wheat" text now shows the item's icon too.
Seeds: each crop's seeds come in their own packet. It shows the crop, with a top band in the crop's colour and the paper in its region's colour, so Wheat Seeds and Carrot Seeds never look alike.
Animals:
Calves, piglets and chicks have new baby icons. Their old pictures were cut off at the edge.
Grown cows, pigs and chickens have their own icons in the Farm tab and the animal menu.
Other fixes:
The Coconut Palm Sapling now has coconuts, so it no longer matches the Palm Sapling.
The Animals and Farm tabs now have icons like the other tabs.
New tools: Garden Shears and Garden Trowel did not exist before, so they were added (Farming recipes) along with their icons:
Garden Shears (2 Iron Ingots, 1 wood): while carried, cutting tall grass, ferns, reeds, herbs and bushes gives 1 extra fiber and twice the chance of wild seeds. They take Unbreaking, Magnet, Seed Finder, Harvesting and Lucky Harvest.
Garden Trowel (1 Iron Ingot, 1 wood): while carried, each seed you plant has a 20% chance not to be used up. It takes Unbreaking, Magnet and Green Thumb.
Safety net: if an item added in the future has no drawing, the game shows a coloured pouch instead of a blank square. No current item uses it.
Enchanting
Enchant weapons, bows, armor, boots, tools, farming tools, charms and books. Every enchantment has ten levels (I to X).
Getting started
Item	Recipe	What it does
Enchanting Table	6 wood, 4 obsidian, 4 Rare Crystal, 3 Books (Level 12)	Place it. It offers 3 enchantments for the chosen item, each with its own cost.
Anvil	8 Iron Ingots, 12 stone, at a Smelter (Level 10)	Applies Enchanted Books, combines enchantments, raises levels up to X, and repairs armor.
Book	4 fiber, 1 wood (Level 5)	Enchant it at the table to make an Enchanted Book.
Hunting Bow, Longbow	Bow: 3 wood, 4 fiber. Longbow: 4 wood, 3 Iron Ingots, 5 fiber, at a Smelter.	New ranged weapons, because bow enchantments need a real bow. Press Attack to shoot.
Arrows	1 wood, 1 stone, 1 Harpy Feather (makes 8). Or 1 wood, 1 stone, 2 fiber (makes 4).	Ammunition for both bows.
Costs
Each enchantment costs three things:
XP. It comes only from the XP you have gathered toward your next level, so enchanting never lowers your level. Your Level 100 Magic Island unlock is safe.
A minimum level. Level I needs Level 4 or higher; Level X needs Level 40 to 48, depending on rarity.
Materials. Rarer materials are needed as the level goes up:
I–II: Rare Crystal
III–IV: Rare Crystal and Runestone
V–VI: Runestone, Ancient Ice Shard and Fire Opal
VII–VIII: Fire Opal, Shadow Essence and Starmetal
IX–X: Shadow Essence, Starmetal and Fire Opal
Rarity. Each enchantment is Common, Uncommon, Rare, Epic or Legendary. Rarer ones cost more XP and more materials.
Magical enchantments also need Magic Crystals, plus Moonstone from level VI.
The table's three choices stay the same until you enchant something, so closing and reopening it does not give new choices.
The table offers levels I to VII. Your character level decides how high it goes: up to VII from Level 48. Levels VIII to X come from:
the Anvil: two equal levels combine into the next one (for example V + V = VI), or you pay to upgrade one level at a time
rare books found in treasure
Books, the Anvil and Level X books
Apply a book to any item it fits. The book is used up.
Combine two enchanted copies of the same item, or two books.
Upgrade an enchantment by one level, up to X.
Repair armor durability (1 Iron Ingot and 20 XP).
Finding books. Enchanted Books (some at Level X) are found in:
treasure chests
temple and cave chests ("dungeons")
boss rewards
chests on Magic Island, which give more books than anywhere else
Multiple enchantments and conflicts
An item holds up to 8 compatible enchantments. These pairs never combine:
Fire Aspect with Frost Strike
Lifesteal with Vampire
Protection, Fire Protection, Ice Protection and Explosion Protection: only one of the four
Water Walking with Frost Walker
Flame, Frost Arrow and Lightning Arrow: only one of the three
Piercing with Multishot
Fortune with Silk Touch
Silk Touch with Auto Smelt
The table never offers a conflicting enchantment, and the Anvil refuses one.
The 68 enchantments
The in-game descriptions show the exact numbers at every level. Some enchantments work differently here than in Minecraft because Lost Island is a top-down game; those changes are in italics.
Sword (12):
Sharpness: +2 attack per level.
Fire Aspect: burn damage over time.
Knockback: pushes creatures further.
Looting: extra creature drops.
Lifesteal: heals a share of the damage you deal.
Frost Strike: slows creatures.
Lightning: a chance to strike the target and one more creature.
Poison: damage over time.
Critical Strike: a chance for 1.5x damage.
Berserker: more attack below half health.
Soul Reaper: extra XP from creatures.
Vampire: heals you on each kill.
Armor (10, on each piece):
Protection, Fire Protection, Ice Protection and Explosion Protection: less damage. Explosion Protection counts blasts and boss projectiles.
Thorns: hurts creatures that hit you.
Regeneration: heals slowly.
Health Boost: more maximum health.
Strength: more attack.
Resistance: less boss damage and knockback.
Durability: armor wears out more slowly.
Boots (8):
Speed: faster walking and running.
Jump Boost: press V to leap across narrow water.
Feather Falling: less knockback, and cheaper leaps.
Water Walking: walk on shallow water, not the deep ocean.
Frost Walker: no slowdown from cold, and walk on shallow and icy water.
Swift Sneak: creatures notice you later while you walk instead of run.
Lava Walker: less volcanic heat build-up and heat damage. You cannot walk on lava.
Endurance: running uses less energy.
Bow (10): Power, Flame, Infinity, Piercing, Explosive, Frost Arrow, Lightning Arrow, Multishot, Accuracy (arrows curve toward creatures) and Range.
Tools (10): pickaxes and axes, and some also on hoes, sickles, watering cans and buckets.
Efficiency: hits harder when mining and chopping.
Fortune: extra ore, gems and stone.
Silk Touch: rocks and trees grow back sooner.
Unbreaking: tools never break in Lost Island, so this saves gathering energy.
Auto Smelt: smelts ore as you mine it, at the Smelter's ratio.
Excavator: damages matching nodes next to the one you break.
Treasure Finder: a chance of gold or a crystal.
Night Vision: more light while the tool is carried.
Magnet: picks up your dropped items nearby.
Experience: more XP from mining and chopping.
Farming (8):
Green Thumb (hoe): plots you till grow faster.
Fast Growth (watering can): faster growth while wet.
Seed Finder: extra seeds.
Water Saver: plots stay wet longer.
Harvesting: extra crops.
Animal Friend (while carried): fed animals stay full longer, and wild animals notice you later.
Breeder: shorter breeding cooldown.
Lucky Harvest: a chance for double crops and 10 gold.
Magical (10, on staffs and charms):
Teleportation: longer Blink.
Regrowth: Heal also heals over time.
Mana Boost: more maximum mana.
Mana Regeneration: mana comes back faster.
Spell Power: stronger spells.
Spell Protection: less damage from magical creatures and boss magic.
Phoenix: revives you once per cooldown.
Shadow Step: creatures lose track of you after Blink.
Treasure Sense: points to the nearest unopened chest.
Guardian Aura: burns nearby hostile creatures and uses mana.
Garden Shears and the Garden Trowel (added with the item icons) take the farming enchantments listed under Item icons.
Magic (new)
Lost Island had no magic system before, so it is added here: mana and four spells. Press 1 to 4 to cast, or use the spell buttons under the health bars.
Arcane Bolt: 20 damage.
Heal: restores 25 health.
Blink: teleports you up to 4 tiles forward.
Barrier: a shield that absorbs 30 damage for 8 seconds.
To learn magic:
Your own character must reach Level 100.
Go to Magic Island. This needs multiplayer, exactly like before.
Use Magic at an Enchanting Table there. It costs 3 Magic Crystals and 2 Moonstone.
Spells and magical enchantments switch off on any character below Level 100, and in single player. This check uses your own character's level every time you cast, so another player's level never counts.
Limits (no unlimited damage, healing or protection)
Damage reduction from enchantments is at most 60% from Protection, and 70% in total.
PvP damage reduction: against players, only Protection counts, and only up to 50%.
Healing from enchantments is at most 15 health per second in total.
Maximum health: Health Boost adds at most +120. Speed adds at most +40%.
PvP damage: a single hit is still capped at 60 by the database rules, whatever the enchantments. Status effects (fire, poison, slowness, lightning) work only on creatures, never on players.
Bosses can be slowed to half speed at most. Looting gives no extra boss drops.
Creator King and Creator Queen: enchantments do not change the protection system. A protected King or Queen still takes no PvP damage, because that check runs before any enchantment.
Saving and multiplayer
Where enchantments are saved: inside the item, in your normal save. In multiplayer that is your multiplayer character save.
Moving items: enchantments stay on the item when you:
equip and unequip it
store it in or take it out of chests, including shared chests (the move is a transaction, so two players can never take the same item)
drop it in a PvP loot bag
Database rules: the rules accept an enchantment field on loot bag items only in the correct form (up to 12 enchantments, levels 1 to 10).
Stone Golem: it leaves enchanted items and books in the Master Storage Chest, so their enchantments are never lost while sorting.
Crafting and trading use plain copies first, so an enchanted copy is not used up by mistake.
Player-to-player trades move plain items. To hand over an enchanted item, put it in a shared chest.
Honest limitations
Your own character's data is controlled by your own browser, exactly like the rest of your inventory, level and coins today. A modified client could give itself enchantments. The server does check:
the PvP damage cap
chest transactions
the form of loot bag items
The magic check runs in the game, not on the server. It compares your own signed-in character's level with 100 and requires magic learned on Magic Island, but like the rest of your character data it is not enforced by the database.
No maximum level
Levels have no cap: not in the game, not for `LEVELUP100`, and not in the database rules.
Rules: the rules still require a whole number of at least 1, but no longer set an upper limit on:
your level
your current and maximum health
the level stored with the Magic Island unlock
the XP a defeated player drops in PvP
Large numbers: very large health values are shortened in the top-left panel (for example 25.0B).
Technical limit: browsers count exactly up to 9,007,199,254,740,991. Past that, numbers start to lose precision, but nothing breaks.
Farming and farm animals
Fields and crops
Tilling: craft a Hoe (Farming tab: 4 Wood, 2 Stone), face open ground and press action to make farmland. You can do this while standing on other farmland, so fields of any size are easy.
Soil: jungle soil grows fastest and sand slowest.
Tending a plot: press action on farmland.
Empty plot: plants your selected seeds. Choose them on the Farm tab or in the picker that opens.
Dry plot: waters it, if you have a Watering Can.
Growing plot: shows its status.
Ripe plot: harvests it.
Growth stages: seed planted → small sprout → young plant → growing plant → ready (sparkles).
Growth time: crops grow in real time, also while you are away. Times run from 4 minutes (Lettuce) to 16 minutes (Pineapple); the Farm tab lists every crop.
Watering:
Watering Can: waters 3×3 plots for 20 minutes. The Iron Watering Can waters 5×5 for 30 minutes.
Rain: rain (or snow in Cryolune) waters your farms near you.
Dry soil: grows at half speed and shows a blue drop. Crops never die.
Harvesting:
Where items go: produce goes into your bag. If the bag is full it drops on the ground, where you pick it up with action.
Seeds: crops that must be replanted usually give seeds back.
Regrowing crops: tomatoes, berries, grapes, sugar cane, cotton, coffee, cocoa, bananas and several world crops regrow.
Sickle: harvests 3×3 at once, sometimes with a bonus.
Crops:
Group	Crops
Basic	Wheat, Corn, Carrot, Potato, Tomato, Onion, Cabbage, Lettuce
Fruit	Watermelon, Pumpkin, Strawberry, Blueberry, Grapes, Pineapple (Verdara)
Special	Sugar Cane (Verdara), Cotton, Coffee, Cocoa, Magical Herb
Verdara	Banana, Pineapple, Sugar Cane
Cryolune	Snow Berries, Frost Herb, Frost Turnip
Ignivar	Fire Pepper, Ash Root
Faevelia	Fairy Berries, Magic Flower, Enchanted Herb
Aetherion	Sky Grapes, Cloud Berries, Sky Lily
Magic Island	Moonlight Herb, Magical Mushroom, Arcane Fruit, Enchanted Wheat
Where crops grow: world crops grow only in their own world. Basic crops grow everywhere but more slowly in harsh climates (Ignivar 70%, Cryolune 60%).
Getting seeds:
General stores sell basic seeds, and some others on rotation.
Wild plants sometimes drop seeds of their world.
Harvests give seeds back.
Sweet potato: the old Seeds can also be planted on farmland for sweet potatoes.
Coconuts: coconut palms are already planted from palm saplings.
Cooking and crafting with farm produce:
Basics: Flour, Sugar, Cloth, and Rope from cotton.
Meals: Farm Bread, Baked Potato, Roasted Corn, Vegetable Soup, Garden Salad, Pumpkin Pie, Fruit Salad, Berry Jam, Chocolate, Cup of Coffee, Herbal Tonic, Frost Herb Tea, Fire Pepper Stew, Fairy Tart and Moonlight Bread.
With eggs and milk: Omelette, Cheese, Pancakes and Cake.
Food value: produce and meals restore hunger, health and energy like other food.
Animals
Buying: general stores sell Chicks, Piglets and Calves. Place one to bring it home.
Growing up: babies become adults after about 10 minutes.
Home area: animals wander near where they live. Fences and Fence Gates keep them in a pen, and they never disappear.
Pen buildings:
Feeding Trough: fill it with food; hungry animals nearby eat from it.
Water Trough: animals nearby stay healthy and make eggs and milk 30% faster.
Chicken Nest: eggs are laid into it; without a nest, eggs land on the ground.
Animal Shelter: animals nearby sleep there at night.
Checking an animal: press action on it to see its name, species, age, growth, breeding cooldown, health and hunger. You can feed, rename or butcher it there.
Breeding:
How: feed two adults of the same kind. Cows eat Wheat, pigs eat Carrots or Potatoes, and chickens eat any seeds.
The baby: they walk together and a baby is born.
Cooldown: both parents then rest for 5 minutes, and babies can't breed.
Products:
Eggs: chickens lay eggs about every 6 minutes while fed, sometimes with a Chicken Feather.
Milk: milk adult cows with a Bucket, every 5 minutes.
Butchering: gives Raw Meat; cows also give Boar Hide, and chickens give feathers.
Storage
All farm products are normal items. The Stone Golem sorts them by their exact names, for example Wheat, Carrot, Egg, Milk or Wheat Seeds.
Multiplayer
Shared farms: every player on the server can plant, water, harvest and clear any plot, and feed, breed, milk, name and butcher any farm animal. Fences, gates, troughs, nests and shelters can be used and taken down by anyone. See Shared world.
Transactions:
Crops: planting, watering and harvesting are transactions on the plot's latest copy. Two players can never harvest the same crop, and harvested items are given only after the server accepts the harvest.
Animals: breeding, feeding, milking and egg-laying are also transactions.
Who moves the animals: one agreed player's game (the player in that world with the smallest account id), as with the golems. Other players see them walk.
Iron Golem Spawner
Crafting: at a smelter, Level 10, Building tab: 24 Iron Ingots, 40 Stone, 5 Rare Crystals and 3 Rope.
Placing: a golem is built at once.
One golem per spawner: each spawner keeps exactly one Iron Golem. A second one is never created while the first is alive.
Respawning: when the golem falls, the spawner builds a replacement after 30 seconds.
Saving: the spawner remembers its golem (health, position, alive or rebuilding) across saves, reloads and reconnects.
Patrol
Range: the golem stays within 25 blocks of its spawner. The distance is always measured from the spawner.
How it patrols: it walks short routes and some longer ones across the area, following paths around walls. It stops now and then to look around, and picks a new route if it gets stuck.
Outside the area: if it ends up outside, for example after being pushed, it walks straight back and does nothing else until it is inside again.
Never teleports: it always walks. The only jump is when a new golem is built at the spawner.
Defence
Creatures: it attacks hostile creatures that are inside its area and within sight. It also goes after creatures that attack you there.
Chasing: it chases only inside the area. If an enemy leaves, it lets go and goes back to patrolling.
Taking damage: creatures next to it fight back. It slowly heals when out of combat.
Players (multiplayer): it attacks a player who attacked you in the last 8 seconds while that player is inside its area. It never attacks you or players who haven't attacked you.
Server checks on players:
The existing PvP rules still apply, so its hits on players only land while you are within 2.5 tiles of that player.
The Creator King and Queen stay protected when their protection is on.
Creatures are per player: in multiplayer, creatures exist separately in each player's game, as before. The golem fights the creatures in the game that runs it.
Which game runs it: its placer's game while they are in that world; otherwise one agreed player's game (the player in that world with the smallest account id). Other players see it walk from the position that game shares.
Managing it
Spawner menu (any player): talk to the spawner to see the golem's status, the 25-block radius, health, position and respawn status, and to enable or disable the spawner. Disabling powers the golem down; enabling builds a new one.
Picking up the spawner: this stops respawning and powers the golem down.
Multiplayer safety
Shared: any player on the server can manage or pick up a spawner.
Transactions: building the golem, its death and its respawn are transactions on the spawner, so two golems can never exist for one spawner. This holds even with two tabs open or slow synchronisation.
Two devices: if you have the game open in two places, only one of them runs the golem.
Stone Golem automatic storage
Setting up
Craft a Master Storage Chest (Building, Level 4): 20 Wood, 15 Stone, 4 Iron Ingots and 1 Rare Crystal. It holds 16 stacks. The ordinary Storage Box recipe is unchanged.
Craft a Stone Golem (Building, Level 6, at a smelter): 40 Stone, 10 Iron Ingots, 3 Rare Crystals and 2 Rope.
Place them. Put the Master Storage Chest, your Storage Boxes and the golem close together. The golem uses boxes within 100 blocks of its Master Storage Chest.
Label your boxes. Open a Storage Box and type an exact item name, such as Wood, Coconut or Iron Ore. A list of every item name helps you pick one.
Misspelt names are refused.
You can rename or remove a label at any time.
A box can be labelled even if it already holds other items.
New items stored by hand must match the label.
Organizing
Talk to the golem (E) to open its menu: Start, Pause or Resume Organizing, Check Sorting Status, View Error Log, View Unsorted Items, Change Master Chest, Sorting Settings and Rename Golem. The menu also shows the sorting progress (items stored this run and items still waiting). It shows what it is doing, for example "Taking Wood to Storage…" or "Chest Full. Searching for Another Chest…".
The golem walks a real path between chests and carries one stack at a time, which is shown above its head.
Which box it fills: for each exact item, boxes that already hold that item come first, fullest first. An empty labelled box is only used once all of those are full.
Items it can't place stay in the Master Storage Chest; they are never deleted. You get a message such as "No chest found for Rare Crystal." or "All Iron Ore chests are full."
How items move: each deposit takes the items out of the Master Storage Chest and puts them into the box in one step. In multiplayer that step is one atomic database update, so a disconnect can't duplicate or lose items. The stack the golem is carrying is still counted in the Master Storage Chest until it arrives.
Pausing and saving: the golem's name, position, its Master Storage Chest, the labels, chest contents and whether it is organizing are saved with the world. After you reload or reconnect, an interrupted run continues by itself.
Working area: exactly 100 blocks (a circle) around its Master Storage Chest.
It walks a real path there and back and never plans a route that leaves the circle.
A chest outside the circle is never visited. The golem reports it, for example "Outside my 100-block working area: the chest for Stone.", and Check Sorting Status lists it with its distance.
Sorting Settings: partly filled matching chests always come first, fullest first. You choose what happens when they are all full: fill empty labelled chests (the default), or only top up chests that already hold the item.
Change Master Chest: links the golem to another Master Storage Chest within 100 blocks. Pause the golem first.
When it works: in single player, always. In multiplayer, the golem's walking runs on one agreed player's game (see Shared world).
Reliability and the error log
Matching:
The golem always matches by internal item id (for example Wolf Fur is `fur`), never by display name.
Typed label names are checked against the same item list the name picker shows. Capitals, extra spaces and invisible characters don't matter.
Older labels that were saved as a name are read correctly.
Before reporting a problem:
It checks every labelled chest.
In multiplayer it reads the chests again from the server first.
It only says "No chest found" when no box has that label at all. When a chest exists but can't be used, it says why: outside the working area, full, or empty while "only top up" is set.
Failures and retries:
A transfer that fails because of the network is retried up to four times.
The receipt system means a retry never stores items twice.
If the server can't be reached, the load stays recorded in the Master Storage Chest and is finished the next time you start the golem.
One game at a time: only one game ever runs a golem, even with several players or several tabs.
Error log: open it with View Error Log in the golem's menu. For every decision it shows:
the item name and id
each chest labelled for that item, with its label, label id and free space
whether a usable chest was found
the transfer result
the exact reason for any failure
The log is kept on this device.
Multiplayer: shared golems and chests
Every player on the server can open, fill, empty, label and break any Storage Box or Master Storage Chest, and command any Stone Golem, whoever placed it. See Shared world.
No duplicates or losses. Every item move in or out of a chest is a server transaction on the chest's latest contents. If two players grab the same stack at the same moment, only one of them gets it. Your bag changes only after the server accepts the move.
The golem moves each load in three steps:
The Master Storage Chest records the load as "being carried".
The box stores it together with a receipt.
The Master Storage Chest clears the record.
If a disconnect interrupts this, it is finished safely later.
Labels work on any box, even one that already holds other items; those items stay. Only new items you add must match the label. Any player can set or change a label.
Limitation: item amounts are calculated in the browser, as in the rest of the game. The database checks who may change a chest (members of the server), not whether the numbers inside are legitimate.
Update: Magic Island at high levels (publish the rules)
This update changes `database.rules.json`. Publish it in Firebase console → Realtime Database → Rules. Otherwise multiplayer stays broken for characters above about Level 190.
What was wrong: the multiplayer rules only accepted health up to 2,000 and max health up to 5,000. A Level 999 character has about 10,000. The server then refused that player's online data, and the game never recorded the Magic Island unlock. The portal then said "reach Level 100" by mistake.
Rules: both health limits were raised at the time. Since the no-level-cap update they have no upper limit at all.
One unlock rule everywhere: the portal, the Worlds panel and travel all check your own signed-in character's level. At Level 100 or higher, travel first records your personal unlock on the server, then lets you through. The server only lets you into Magic Island once that record exists. Another player's level never counts.
Existing characters: characters already above Level 100 are unlocked automatically when they join. If the server refuses, the game tries again every 20 seconds and shows the server's real reason instead of "reach Level 100".
No progress changes: no levels or progress are reset.
Hidden commands (Ctrl + Shift + Q)
While playing, press Ctrl + Shift + Q to open a small command box. No button or menu leads to it. Type a command and press Enter; press Escape to close the box. Commands are not case-sensitive.
Command	Effect
`LEVELUP100`	Adds 100 levels with the normal level-up effects: max health and energy rise, both are refilled, and new recipes unlock. There is no maximum level.
`GET1000COINS`	Adds 1,000 gold coins. For the Creator King and Queen, coins stay unlimited.
Where it works: for every player, in single player, private servers and World for Everyone, in all six worlds. No administrator permission is needed.
What it changes: only your own character. It is saved the normal way: the single-player save and cloud save, or your multiplayer character.
Multiplayer: in multiplayer, your new level is shown to other players.
One run per Enter: each Enter press runs the command once, and holding Enter does not repeat it.
Firefox: Firefox on Windows uses Ctrl + Shift + Q to quit the browser, and a web page can't stop that. Chrome and Edge don't use it.
Trees: chopping, drops and saplings
Chopping
All 11 tree species in the six worlds work the same way:
Verdara: Palm, Coconut Palm, Tree, Jungle Tree, Bamboo, Mangrove
Cryolune: Snow Pine
Ignivar: Charred Tree
Faevelia: Moonwood Tree, Shade Tree
Aetherion: Tree
Magic Island: Enchanted Tree
Only bare hands or an axe chop trees; weapons and other tools don't help. Hits needed:
Tree size	Bare hands	Wooden Axe	Iron Axe	Enchanted Axe
Small (Bamboo, Charred Tree)	6	3	2	2
Medium (most trees)	9	5	3	2
Large (Jungle Tree, Shade Tree, Enchanted Tree)	14	7	5	3
After the last hit: the whole tree disappears at once. There is no stump and no falling animation, and the chopping visuals and sounds are unchanged.
Regrowth: the spot is kept invisibly, so a tree can grow back there later, as trees did before.
Older saves: stumps left by older versions are converted the same way.
Coconut Palm: shake it for coconuts first; when it has none, you can chop it.
Drops
Drops go straight into your inventory through the normal "+N" pickup.
Wood: always. Larger trees give more.
Species wood: Snow Pine gives Snow Pine Wood, Bamboo gives Bamboo, Moonwood gives Moonwood, Shade Tree gives Shadewood, and Enchanted Tree gives Enchanted Wood.
Leaves of that species: Palm Fronds, Leaves, Jungle Leaves, Bamboo Leaves, Mangrove Leaves, Pine Needles, Ash Leaves, Moonwood Leaves, Shade Leaves or Enchanted Leaves. Every kind counts as "Leaves" in recipes, so crafting works as before.
Sapling: a 30–35% chance of one for the same species.
Earlier extra drops: these are kept (fiber, herbs, stardew, fairy dust).
Saplings
Planting: plant a sapling in Build mode, like seeds, on open ground (not water, floors or towns).
Growing: it grows through three stages into its species. Times run from 3 minutes (Bamboo) to 15 minutes (Enchanted Tree), and growth continues while the game is closed.
Checking: walk up to a sapling to see how far it has grown.
Saving: planted saplings and grown trees are saved with the world.
Multiplayer
Tree damage, felling and planting are shared through the existing world sync.
Drops only once: the hit that fells a tree is claimed on the server first, the same way chest loot is. If two players swing at the same moment, only one gets the drops; the other sees "Another player got there first."
Growth: saplings grow for everyone on the server.
Rules: no database rule changes were needed.
Server capacity
There is no fixed 20-player limit any more. Owners choose a limit (2 to 100) or Unlimited. World for Everyone has no limit, and everyone who presses Play now goes to the same busiest public world, never into a silently split copy. The real limits come from the Firebase plan, so the game shows them instead of pretending:
Your Firebase plan sets the real ceiling. The free Spark plan allows 100 simultaneous Realtime Database connections for the whole project, across all servers together, and Firebase can't raise this. The Blaze plan allows 200,000 per database.
Before joining, the game counts everyone online (`status/{uid}`). If the service is full, it says so, for example "The game's online service is full right now: 100 of 100 players are connected across all servers (the free Firebase plan limit)". If the database refuses the connection outright, the game explains that within about 12 seconds instead of waiting forever.
After upgrading, set `/config/capacity` in the Firebase console to the new number (for example `200000`). The lobby and the check use it; the default is 100.
The lobby shows real numbers: "Online now: N of 100 connections in use", and each server shows its live player count and its limit ("no player limit" for Unlimited).
Connections are saved for players:
signed-in players in single player or in menus no longer keep a database connection open; only the King and the Queen do, for their protection switch
a connection opens when you go into Multiplayer, and closes about 20 seconds after you leave
How the traffic was reduced (Realtime Database downloads are what cost money, and what runs out first on Spark):
Area-based updates: each player only receives the movement of players in their own area: the 3×3 block of 16-tile cells around them, in the same world. This uses an indexed query on `online/{uid}/c`. Walking around changes which players you receive. Everyone else on the server is still there: the count, the player list, chat, trading, the shared world, chests, PvP rules, the shared story and world travel work for everyone.
A small roster (`roster/{uid}` = world and time) carries the player list, the player count and join, leave and travel messages. It changes only when someone joins, leaves or travels, plus a heartbeat every 2 minutes.
Less frequent position updates: at most one every 0.15 s instead of every 0.11 s, with smoothing on screen. Trade listening is limited to the latest 50 trades.
No duplicates: each player has exactly one record (keyed by their account UID), so reconnecting, refreshing or many players joining at once can't create duplicates.
What this means in practice (estimates):
A position update is roughly 120 bytes, and a moving player sends up to about 7 a second (say 4 on average).
Situation	Old design (everyone hears everyone)	New design (only your area)
20 players spread over a world	20 × 4 × 120 B × 19 ≈ 180 KB/s	about 3 neighbours each ≈ 29 KB/s
50 players, all crowded at one spot	≈ 1.2 MB/s	≈ 1.2 MB/s (everyone is a neighbour)
On Spark, the free download allowance is about 360 MB a day (10 GB a month). Even with the new design, a busy public world of 20 to 50 players can use that up in a few hours of play. When it runs out, Firebase stops serving the database until the next billing cycle unless you upgrade. Small groups of friends stay well inside it. Watch Realtime Database → Usage.
For large public servers you would need:
The Blaze plan (pay as you go): 200,000 connections per database, downloads about $1 per GB after the free amount. Set a budget alert in Google Cloud.
More databases for more players: a single database serves about 100,000 responses a second. With area-based updates that's roughly 1,000 active players in one server if each has about 20 neighbours (4 updates a second × 20 = 80 responses each), or about 8,000 if each has about 3. Beyond that, Firebase supports splitting by database: each server or public world lives in its own database instance. A whole server must stay in one database to stay one shared world.
For very large worlds (thousands of players in the same place, anti-cheat): a dedicated game server, such as a WebSocket server on Cloud Run or Compute Engine. It owns health, inventory and movement, and sends each player only what is near them. Firebase would remain for accounts and saves.
