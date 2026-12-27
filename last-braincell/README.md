# Last Braincell

An original 3D wall-defence roguelite for iPhone. Drag to move, shooting is automatic, pick an upgrade each level.

**Content:** 12 heroes with star ranks, 18 enemies, 10 bosses, 10 worlds, 200 stages plus 200 Nightmare stages, 28 run upgrades and 10 fusions, 32 gear pieces in 6 slots and 5 rarities with 4 set bonuses, 8 crumbs (pets), 9 talents, and 5 special modes (Doomscroll, Boss Rush, Coin Heist, Daily Remix, Tower of Tabs).

## Run on an iPhone (needs a Mac with Xcode)
    npm install
    npm run ios        # builds, syncs and opens Xcode
In Xcode choose your Team under Signing & Capabilities, change the bundle id (`com.lastbraincell.game`) to one you own, pick your phone and press Run.

## Work on it
    npm run dev        # play in a browser
    npm test           # a bot plays the campaign and prints the difficulty curve (add `-- --hard` for Nightmare, `--brief` for a summary)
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
