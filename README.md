# ST. ASTRA ACADEMY

A static three-chapter website for the Saint Astra Academy setting.

## Files

- `index.html` — page structure
- `style.css` — visual design, responsive layout, animations
- `script.js` — navigation, scroll reveals, character records, zodiac explorer, awakening flow, PNG student card export
- `data.js` — canon text, twelve zodiac records, character profiles, Imgur image IDs, and 72 fan-experience abilities (six per zodiac)
- `assets/` — reserved for future local images and decorative assets

## Run locally

Open `index.html` in a modern browser. For the best local testing experience, use a simple static server or the VS Code Live Server extension.

## GitHub Pages

Upload the contents of this folder to the root of a GitHub repository, then enable **Settings → Pages → Deploy from a branch → main → /(root)**.

## Character portraits

Character portraits are linked from the Imgur IDs supplied by the project owner. The script tries common image extensions (`png`, `jpg`, `jpeg`, `webp`, `gif`) automatically. The five current assignments are:

- VENOM / Shinonome Yuzu — `9xpNP1X`
- TORO / Mateo — `ktiWpdh`
- ASTER / Dokgo Han — `EsYAgGK`
- APOLLO / Raffael — `OtAngcR`
- ZODIAC / Benjamin Sinclair — `uTf6HIL`

If an image does not display, open its Imgur page and confirm that the image is publicly available. You can also download the image and place it in `assets/characters/`, then change the corresponding character data to use a local file path and update the image loader accordingly.

## Canon notes

Unconfirmed details are intentionally not invented. In particular, exact historical events, the origin of Nebula, the secret of West Wing 3F, several student/organizational details, and the detailed limits of canon zodiac abilities remain open for future decisions. The 72 abilities currently included in the website are fan-experience-only random outcomes, not canon worldbuilding.

The experience randomly assigns one of the twelve zodiac signs and then randomly selects one of six abilities from that sign’s pool. There are 72 abilities in total. Each has a category (such as elemental, mental, spatial, sensory, or support) and a short description. These powers exist only for the fun website experience and are explicitly not canon character/world abilities.


## Latest update
- Character profiles are reorganized into gender, personality keywords, pre-transformation appearance, transformed appearance, abilities, and contract animal.
- The 12 zodiac fan-awakening pools contain six more conventional magical abilities each (72 total).
- Character modal uses spaced sections, keyword chips, and ability bullet points for readability.

- Character gender is shown as "원문 미기재" for Yuzu because the supplied canon document does not explicitly specify it; it can be replaced when confirmed.
- For this repository's GitHub Pages configuration, upload the updated site files into the existing `docs/` directory (not the repository root).
