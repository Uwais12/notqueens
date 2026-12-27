# Last Braincell

An original 3D wall-defence roguelite for iPhone. Drag to move, shooting is automatic, pick an upgrade each level.

**Content:** 6 heroes, 9 enemies, 5 bosses, 5 worlds, 100 stages plus 100 Nightmare stages, 20 run upgrades and 6 fusions, 16 gear pieces in 5 rarities, 8 talents, and 4 special modes (Doomscroll, Boss Rush, Coin Heist, Daily Remix).

## Run on an iPhone (needs a Mac with Xcode)
    npm install
    npm run ios        # builds, syncs and opens Xcode
In Xcode choose your Team under Signing & Capabilities, change the bundle id (`com.lastbraincell.game`) to one you own, pick your phone and press Run.

## Work on it
    npm run dev        # play in a browser
    npm test           # a bot plays the campaign and prints the difficulty curve (-- --hard adds Nightmare)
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
