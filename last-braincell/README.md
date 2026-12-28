# Last Braincell

An original 3D wall-defence roguelite for iPhone. Drag to move, shooting is automatic, pick an upgrade each level.

**Content:** 18 heroes with levels, star ranks and mastery, 24 enemies, 12 bosses, 10 hand-tuned worlds followed by endless remixed chapters, Nightmare versions of the first 200 stages, 28 run upgrades and 10 fusions, 44 gear pieces in 6 slots and 9 rarities with 4 sets, 12 crumbs (pets), 9 talents, a collection book, 7 special modes (Doomscroll, Boss Rush, Coin Heist, Daily Remix, Tower of Tabs, a rotating Daily Dungeon and a Weekly Big One), weekly events and monthly seasons.

## Run on an iPhone (needs a Mac with Xcode)
    npm install
    npm run ios        # builds, syncs and opens Xcode
In Xcode choose your Team under Signing & Capabilities, change the bundle id (`com.lastbraincell.game`) to one you own, pick your phone and press Run.

## Work on it
    npm run dev        # play in a browser
    npm test           # a bot plays the campaign and prints the difficulty curve (add `-- --hard` for Nightmare, `--brief` for a summary)
    npm run test:years # simulates a free player for 3 years at 30 minutes a day
    npm run sculpt     # rebuild all 3D models (pip install numpy scikit-image fast-simplification)

| File | Purpose |
|---|---|
| `sculpt/` | Model source: every character is sculpted in code, with painted colour and baked shading |
| `src/data.js` | All content and balance numbers |
| `src/sim.js` | Game rules, with no graphics |
| `src/view.js` | 3D scene, animation, particles, camera |
| `src/main.js` | Menus, HUD, input |
| `src/audio.js` | Synthesised music and sound |
| `src/save.js` | Progress and economy |
