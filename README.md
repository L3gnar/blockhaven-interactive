# BlockHaven SMP — Luanti scenery + your Minecraft sounds

## What changed
This version preserves the **original Q2/Q4 website** (its layout, query charts,
SQL explanations, what-if simulation, Q&A, and top-bar speaker notes), not the
later stripped-down redesign.

- `index.html` and `fun.html` now have an optional **Sounds off/on** button.
- The uploaded **XP_Old.ogg** plays when you turn sounds on, collect XP, or complete
  a valid hypothetical trade. The XP particle effect remains.
- The uploaded **Villager_idle2.ogg** plays when you click the villager on Q2
  or tap the trader in the sample trade section. Rapid clicks work, with small
  pitch variation, limited to four simultaneous plays.
- An **optional** checkbox makes the villager mumble occasionally while Q2
  is visible (never automatically enabled).
- The hero/backdrop attempts to show the actual Luanti/Minetest Game
  `screenshot.png` from GitHub. If the internet/asset server is unavailable,
  the bundled original voxel-art scene still appears.
- Three marketplace icons attempt to use Minetest Game's official image files
  online, falling back to the bundled pixel icons as needed.
- The original **Speaker notes** button is still present, with intro,
  ERD, Q2, Q4, and recommendations for all four team members.

## Upload to GitHub Pages

1. Extract the ZIP.
2. Open the GitHub repository > **Add file > Upload files**.
3. Upload `index.html`, `fun.html`, the `.css`/`.js` files, `CREDITS.txt`,
   and **the entire `assets/` folder** (including `assets/sounds/`).
   GitHub's web uploader can accept an entire directory if you drag the
   extracted website contents from your desktop file explorer. If the web UI
   flattens folders, upload the assets separately into folders with their
   original paths.
4. Commit. GitHub Pages will redeploy if Pages is already enabled.
5. Test `index.html` and `fun.html` with sounds enabled, and test the Q4
   result and sample trade once.

Keep the old working website unchanged until this new version passes your
actual browser/audio check. Your original `blockhaven-demo` site is a backup.

## Add more villager recordings

Add any new permitted files to `assets/sounds/`:

    assets/sounds/villager2.ogg
    assets/sounds/villager3.ogg

In `sounds.js`, replace

    const extraVariants = [];

with

    const extraVariants = [
      'assets/sounds/villager2.ogg',
      'assets/sounds/villager3.ogg'
    ];

The next villager click cycles to the next available filename. These variants
must actually exist to avoid 404 errors. The original `villager.ogg` remains
in the rotation. Sound playback is OFF by default, so your class will not hear
unexpected audio until someone explicitly opts in.

## Sound files

- `assets/sounds/xp.ogg`: your uploaded `XP_Old.ogg`
- `assets/sounds/villager.ogg`: your uploaded `Villager_idle2.ogg`
- A chest sound was **not** supplied and is **not** simulated in this version.

Modern Chromium/Firefox generally support OGG/Vorbis. If you later need an
MP3 fallback for some browser, convert your audio to MP3 and add fallback
handling to `sounds.js`, or use a modern Chromium browser for the demo.

## Actual Luanti background notes

Luanti's engine is open source; individual game media have their own licenses.
This page links to Minetest Game's public asset repository:
https://github.com/luanti-org/minetest_game

Screenshot/source:
https://github.com/luanti-org/minetest_game/blob/master/screenshot.png
Media license:
https://github.com/luanti-org/minetest_game/blob/master/LICENSE.txt

This environment couldn't directly download that asset, so the official
screenshot is referenced by URL instead of included in the ZIP. The original
fallback artwork is bundled. For a completely offline Luanti-scenery version,
download the official screenshot yourself as `assets/luanti_landscape.png`
and replace the two external `screenshot.png` URLs in `luanti.css` with
`assets/luanti_landscape.png`. Keep the license attribution in `CREDITS.txt`.

## Rights note for publishing

The two audio recordings were provided by the user. They are Minecraft sounds,
not Luanti CC-licensed assets. Uploading them to a **public** GitHub repository
redistributes them; public distribution may require authorization even when
there is no profit. If in doubt, use the audio files only in an offline local
version or replace them with suitably licensed sounds before publishing.

## Data note

Q2/Q4 results remain report snapshots, not an active MySQL connection.
Hypothetical item prices and purchases are teaching examples, never the real
recorded transactions or balances.
