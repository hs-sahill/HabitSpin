# SideQuest — Anime Style Guide & Toggle Reference

This document records all **Shonen Anime** visual, 3D, and audio customizations (mixing **Dragon Ball Z**, **Demon Slayer**, and **Jujutsu Kaisen**) applied to **SideQuest**, so the theme can be cleanly removed or re-added anytime.

---

## 1. Typography & CSS Theme
- **[index.html](./index.html)**
  - Added Google Fonts: `Bebas Neue` and `Chakra Petch` (alongside `Inter` and `JetBrains Mono`).
- **[src/index.css](./src/index.css)**
  - **Anime Palette Variables**:
    - `--gold` (`#fbbf24` Super Saiyan Ki Gold), `--cursed` (`#8b5cf6` JJK Cursed Violet), `--breath-cyan` (`#38bdf8` Water Breathing / Six Eyes), `--slayer-crimson` (`#ef4444`), `--slayer-emerald` (`#10b981`).
  - **Background Textures**: Subtle halftone dot grid and radial ki/cursed-energy ambient glows on `body`.
  - **Utility Classes**:
    - `.font-serif-display` (`Bebas Neue`)
    - `.font-anime-hud` (`Chakra Petch`)
    - `.ichimatsu-strip` (Demon Slayer green/black checkered accent bar)
    - `.anime-speed-lines` (manga speed-line streaks during spin)

---

## 2. UI Components & Pages
- **[src/components/layout/Navbar.tsx](./src/components/layout/Navbar.tsx)**
  - Top multi-color energy gradient bar (`--slayer-emerald` → `--gold` → `--cursed`).
  - `SIDEQUEST` wordmark with katakana subtitle (`サイドクエスト`) and `Zap` emblem.
  - `.font-anime-hud` navigation pills.
- **[src/components/selector/SlotMachine.tsx](./src/components/selector/SlotMachine.tsx)**
  - Top `.ichimatsu-strip` trim and `Arc Selector` / `覚醒` marquee.
  - Cursed-violet & ki-gold aura glow and `.anime-speed-lines` while spinning.
  - Pullable lever knob styled as a Dragon Ball (`★` sphere).
- **[src/pages/SpinPage.tsx](./src/pages/SpinPage.tsx)**
  - `Shonen Arc Selector // 覚醒` hero badge.
  - Renders `<AnimeCutscene />` after each spin finishes (skipped automatically when Reduced Motion is enabled).
  - Reveal modal styled with `.ichimatsu-strip`, `New Arc Unlocked` badge, and `Training Arc Duration` (`7 days`, `15 days`, `30 days`).
- **[src/pages/HobbiesPage.tsx](./src/pages/HobbiesPage.tsx)**
  - `Quest Deck // 技` header label.
- **[src/pages/SettingsPage.tsx](./src/pages/SettingsPage.tsx)**
  - `System HUD // 設定` header label.

---

## 3. Post-Spin 3D Cutscenes & Audio
- **`src/components/selector/Anime3DScene.tsx`** (Three.js WebGL stage) & **`src/components/selector/AnimeCutscene.tsx`**:
  - **1 Column (Demon Slayer)**: Random character & Breathing Form (Tanjiro, Zenitsu, Rengoku, Giyu, Shinobu) with a 3D swordsman dashing and slashing left-to-right.
  - **2 Columns (Jujutsu Kaisen — Random 1 of 3)**:
    - *Satoru Gojo*: Six Eyes + Blue & Red spheres merging into Hollow Purple.
    - *Toji Fushiguro*: Pitch-black eyes whooshing toward the camera.
    - *Mahoraga*: Spinning 3D golden 8-handled Dharma Chakra wheel.
  - **3 Columns (Dragon Ball Z)**: Two distinct random fighters (Goku, Vegeta, Gohan, Piccolo, Frieza, Broly) firing 3D energy beams from left and right that explode when meeting in the center (`LIMIT BREAK CLASH!`).
- **[src/utils/sound.ts](./src/utils/sound.ts)**
  - Synthesized anime-inspired SFX methods: `playSlash`, `playDharmaClick`, `playTojiWhoosh`, `playKiCharge`, and `playBlast`.

---

## 4. How to Remove or Restore This Style
- **To Remove Anime Style**:
  1. Restore minimalist fonts (`Instrument Serif`, `Inter`) in `index.html` and neutral obsidian/gold variables in `src/index.css` (removing `.ichimatsu-strip`, `.anime-speed-lines`, and halftone gradients).
  2. Remove `<AnimeCutscene />` from `SpinPage.tsx` (and delete/unused `AnimeCutscene.tsx` & `Anime3DScene.tsx` if desired).
  3. Revert `Navbar.tsx`, `SlotMachine.tsx`, `HobbiesPage.tsx`, and `SettingsPage.tsx` labels/accents to minimalist neutral styling.
- **To Re-Apply Anime Style**:
  - Use this document as the exact blueprint to restore the palette, fonts, Dragon Ball lever, Demon Slayer trim, JJK aura, and 3D post-spin cutscenes.
