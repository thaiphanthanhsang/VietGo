# Mascot assets

`idle.png` is the original VietGo chibi 3D-rendered traveler generated for this project (teal/cream, backpack/map), RGBA with transparent alpha. [Generation prompt and provenance](../images/vietgo-chatbot.md).

Only `idle.png` currently exists. `ChatbotMascot.tsx` explicitly reuses it for these states until matching artwork is supplied:

- `greeting.png`: same character waving.
- `thinking.png`: same character thinking.
- `happy.png`: same character celebrating.
- `avatar.png`: matching face/upper-body portrait.

Supply transparent PNGs with consistent lighting, framing and character design; replace the corresponding entries in the asset map with literal `require()` calls. Do not add imports to missing files. A single pose PNG cannot animate blinking or a hand independently: provide aligned open/closed-eye and hand-pose frames or a sprite sheet for true frame animation. Current motion is gentle whole-character bobbing, fade-in and spring snapping; no 3D runtime or copyrighted stock art is used.
