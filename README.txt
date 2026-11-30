BLOCKHAVEN — TWO-TRACK SOUNDTRACK (PHONE UPLOAD PATCH)

Use this patch only in your experimental blockhaven-interactive repository.
It assumes you already have the finale/chest/villager site installed.
It also includes the music feature so you do NOT need any earlier music patch.

UPLOAD TO REPOSITORY ROOT (same level as your current index.html):
- index.html     REPLACE
- fun.html       REPLACE
- chest.js       REPLACE (pauses soundtrack for the TNT finale)
- music.js       ADD
- music.css      ADD

UPLOAD INSIDE assets/sounds/: 
- background_music.mp3   (Minecraft)
- sweden.mp3             (Sweden)

Do not replace app.js or notes.js — that preserves your speaker-notes fix.
Do not delete your other assets or sounds.

USE:
At your deployed site, click ♫ Music → select track → Play.
The tracks auto-cycle Minecraft → Sweden → Minecraft when each ends.
The Next button skips forward, and the volume slider controls music only.
Effects (XP, chest, villager) play on top, if Sounds is enabled.
The TNT/404 finale pauses the music, and it stays stopped after Respawn.
Switching to a different HTML page (Fun/Reliable) stops the music;
press Play again there.

QA:
Check the new CSS and JS files are at repository root, and both MP3s
are exactly in assets/sounds. Use your phone's private tab to clear cache.

RIGHTS:
These user-provided recordings are copyrighted C418 music. Converting
or packaging them does not grant permission to redistribute them on a
public GitHub website. Only upload if you have rights to publish them;
otherwise use appropriately licensed alternatives or keep music local.
