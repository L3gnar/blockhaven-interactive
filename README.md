# BlockHaven SMP — Chest + Villager Sounds update

This update builds on the **last Luanti Sounds Upgrade** version, preserving the original query explorer, report figures, item simulation, and all-team Speaker notes. Do not replace your original `blockhaven-demo` backup until testing.

## New features

- **Open database chest** available from both `index.html` (Reliable) and `fun.html` (Fun). The Fun page shows a short chest-opening animation; Reliable opens instantly. A real user-supplied chest-opening OGG plays when sounds are enabled.
- **Six clickable database tables**: Player, Trade, TradeItem, Item, Inventory, Plot. Click a table to learn its fields and its purpose.
- **Villager sounds cycle** on each tap: idle → accept → hurt1 → hurt3 → repeat, with small pitch changes and limited overlap. Both hurt files are actually MP3 and are named `.mp3` in the repository. A separate death sound is reserved for the TNT Easter egg.
- **Occasional mumbling** still requires enabling sounds and checking the Q2 checkbox. It only alternates the quieter idle and accept recordings, roughly every 18–31 seconds while the Q2 section is onscreen. Turning sound off stops playing audio and prevents new sounds.
- **TNT Easter egg**: open the chest, tap **TNT Easter egg**, then tap again within five seconds. The page briefly shakes and displays a fake **404 — WORLD NOT FOUND**, with a **Respawn World** button. No files or database records are deleted and no actual 404 navigation happens. It is deliberately hidden in the chest instead of part of the normal presentation.
- The optional explosion sound path is `assets/sounds/explosion.ogg`. Because you have not uploaded an explosion sound, the site currently plays a quieter synthesized rumble instead. You can add a permitted file named `explosion.ogg` later without editing JavaScript.

## GitHub Pages update from Android (easiest)

Your experimental repository: `L3gnar/blockhaven-interactive`.

1. Download and extract the **PATCH ZIP**.
2. Open the GitHub repository root and upload these replacement or new files from the extracted patch:
   - `index.html`, `fun.html`, `sounds.js`, `chest.js`, `chest.css`
3. Commit. Github will replace matching paths and add the new files.
4. Open `assets` in your repo. Upload `chest_closed.png` and `chest_open.png`.
5. Open `assets/sounds`. Upload `chest_open.ogg`, `villager_accept.ogg`, `villager_death.ogg`, `villager_hurt1.mp3`, and `villager_hurt3.mp3`.
6. Confirm the website shows the chest button, opens the chest, and the sound toggle plays the selected audio. The **old** `xp.ogg` and `villager.ogg` files must still be in `assets/sounds` from the previous version.
7. Also visit `fun.html` to see the animated chest version.

Do **not** upload the ZIP itself, and do not flatten the sound folder into the repository root. If you upload the **FULL ZIP**, extract it and preserve its existing `assets` and `assets/sounds` paths.

## Folder layout

```text
blockhaven-interactive/
  index.html
  fun.html
  style.css, theme.css, fun.css, luanti.css
  data.js, app.js, items.js, notes.js, sounds.js, chest.js
  chest.css
  assets/
    chest_closed.png
    chest_open.png
    ...previous item icons and landscape...
    sounds/
      xp.ogg                   (existing)
      villager.ogg             (existing idle sound)
      chest_open.ogg           (new)
      villager_accept.ogg      (new)
      villager_death.ogg       (new)
      villager_hurt1.mp3       (new)
      villager_hurt3.mp3       (new)
      explosion.ogg            (optional, user-supplied later)
```

## Presentation safety and credits

The underlying Q2 and Q4 figures are snapshots from the Minecraft Lovers report, **not live MySQL**. The sample trading quantities and prices remain hypothetical.

Minecraft audio supplied by the user remains subject to its original owners' copyright. Uploading it to a public repository is public redistribution, even for a class project; ensure you have authorization or use a licensed alternative. The chest sprite in this update is original artwork drawn for this website. The Luanti media reference and license guidance remain in `CREDITS.txt` from the previous package.


## Final presentation Easter egg (latest update)

This version includes the **two user-provided audio clips**:
- `assets/sounds/explosion.ogg`: original `Explosion_Old.ogg` (0.84 seconds)
- `assets/sounds/steve_hurt.ogg`: original `Hurt_Old.ogg` (0.98 seconds)
- `assets/sounds/finale.ogg`: both clips combined **explosion → 0.22-second pause → Steve hurt** (2.04 seconds)

At the end of the slides, open the website **Speaker notes** button and tap **🧨 End presentation · THE END**. Alternatively, open the database chest and click its TNT Easter egg twice within five seconds. Either starts a visual explosion and (if Sounds are ON) the combined original effects, then shows **404 — WORLD NOT FOUND / THE END / FIN**. Tap **Respawn World** to return. No real 404, navigation, deletion or database change occurs.

**Sound is OFF by default**. Enable sounds using the top-bar Sounds button first if you want the finale audio. Starting the finale is always manual; it doesn't automatically detect the last PowerPoint/Genially slide. Browser autoplay rules are handled by playing the combined OGG directly from the user's click rather than starting a second file on a timer.

### Updating from Android without reuploading everything

For an already-published **blockhaven-interactive** site containing the previous chest and villager version, upload the files in the finale PATCH ZIP:
- Repository root: `index.html`, `fun.html`, `sounds.js`, `chest.js`, `chest.css`, `notes.js` (replace matching filenames).
- `assets/sounds/` folder: `explosion.ogg`, `steve_hurt.ogg`, `finale.ogg`.

Do not change your `blockhaven-demo` backup. Test the enhanced site before showing it publicly. Note that your supplied Minecraft clips are copyrighted game audio; noncommercial class use is not automatically permission to redistribute them in a public GitHub Pages repository.
