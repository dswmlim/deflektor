<!-- badges: static, no network calls required -->
![status](https://img.shields.io/badge/status-playable-27e0c0)
![deps](https://img.shields.io/badge/dependencies-0-ff3c6f)
![size](https://img.shields.io/badge/JS-~210%20lines-ffd23f)
![license](https://img.shields.io/badge/license-MIT-eef1ff)
![offline](https://img.shields.io/badge/offline-100%25-27e0c0)

# 🛡️ DEFLEKTOR

> **Hold a side. Spin your shield. Bounce the swarm. Guard the core.**
> A one-button retro shield-bouncer you can lose in 12 seconds and rage-replay for an hour. ~6 KB of vanilla JS, fully offline.

![gameplay](docs/demo.gif)

---

## 🎮 Play it now

**Locally:** just **double-click `index.html`**. No build, no server, no internet.

```bash
git clone https://github.com/dswmlim/deflektor.git
cd deflektor
open index.html        # macOS  ·  xdg-open (Linux)  ·  start (Windows)
```

**Live demo:** enable GitHub Pages (Settings → Pages → deploy from `main`, root) and it goes live at
`https://dswmlim.github.io/deflektor/`.

---

## 🕹️ How to play

A gold swarm spirals inward toward your **core**. You control a glowing **shield arc** that orbits the core. Spin the shield to intercept incoming orbs — a clean hit **deflects** them and scores. Catch one dead-center for a **PERFECT** (double points + screen flash). Let anything touch the core and it's a **CORE BREACH**. Survive as long as you can; the swarm only gets faster.

### Controls

| Action | Keyboard | Mouse / Touch |
| --- | --- | --- |
| Spin shield counter-clockwise | `←` / `A` (hold) | hold **left** half of screen |
| Spin shield clockwise | `→` / `D` (hold) | hold **right** half of screen |
| Reverse direction | `Space` | — |
| Pause | `P` | ⏸ button |
| Mute | `M` | 🔊 button |
| Reduced motion | — | 🎞️ button |
| Retry | `R` | tap |
| Brag / share | — | 🔗 button |

---

## ✨ Features

- ⚡ **One-button mastery** — hold to spin, that's the whole skill ceiling (and it's deep).
- 🔥 **PERFECT deflects** — center hits pop double points, a flash, and a particle burst.
- 🏆 **Best score** saved in `localStorage`. No accounts, no backend, no analytics.
- 📋 **Brag button** — one tap shares/copies your score line.
- ⏸ **Pause, 🔊 mute, 🎞️ reduced-motion** toggles that never break gameplay.
- 📈 **Deterministic difficulty ramp** — speed and spawn rate scale smoothly with score; no unfair random spikes.
- 📱 **60 FPS on mid phones** — fixed-timestep loop, DPR-capped canvas, lightweight effects.
- ♿ **Accessible** — keyboard play, focus rings, 44px touch targets, high-contrast neon, reduced-motion mode.
- 🌐 **100% offline** — no frameworks, no CDNs, no network calls, ~210 lines of JS.

---

## 🎯 Why it's fun for Gen X / Y / Z

**Gen X**
- The clean Pong/Tempest lineage: a single dial of control, pure reflex, no tutorial.
- Arcade-cabinet framing — score at the top, one life, "just one more credit."

**Millennials (Gen Y)**
- Flash-game snackability: instant load, instant restart, a perfect coffee-break dopamine hit.
- The PERFECT mechanic rewards mastery the way old high-score boards used to.

**Gen Z**
- Clip-worthy near-death PERFECT bursts and a built-in Brag button for the group chat.
- Tiny sessions (10–90s), vertical-friendly, thumb-only on mobile.

---

## 📸 Make the screenshot / GIF

1. Open `index.html`, play a clean run with **Motion: full**.
2. **Mac:** `Cmd+Shift+5`. **Windows:** `Win+G` or [ScreenToGif](https://www.screentogif.com/). **Linux:** [Peek](https://github.com/phw/peek).
3. Capture ~8s (a PERFECT burst + a core breach is the ideal hook).
4. Export ≤ 5 MB, save as `docs/demo.gif`, commit — the hero image renders automatically.

---

## 🗺️ Roadmap

- [ ] Seeded **daily challenge** (same swarm pattern for everyone per day)
- [ ] Splitter / armored enemy types
- [ ] Score-card PNG export (canvas → image)
- [ ] Cosmetic shield skins unlocked by milestones
- [ ] PWA manifest for home-screen install

---

## 🤝 Contributing

PRs welcome — keep it **dependency-free** and **offline-first**, no new build tooling.

1. Fork → branch (`git checkout -b feat/splitter-enemy`).
2. Test on a phone-sized viewport and with reduced-motion on.
3. Attach a short clip for visual changes.

Good first issues: new death quips (`quip()` in `game.js`), palette themes, enemy variants.

---

## 🛠️ Build notes (devlog)

- **Why a rotating arc instead of a paddle?** A radial shield turns one axis of input into 360° of coverage — more expression than a left/right paddle, still one button. The whole game is the gap between "spin now" and "too late."
- **PERFECT is the retention hook.** It's one cheap check (angular delta < 0.18 rad), but it converts "I blocked it" into "I NAILED it," and that's the moment people clip.
- **Difficulty is deterministic.** `speed = 1.0 + min(1.8, score·0.012)` and `spawnEvery = max(26, 78 − score·0.7)`. Both are monotonic and capped — it gets relentless but never throws an impossible frame at you.
- **Fixed timestep, capped catch-up.** Physics steps at a hard 60 Hz with a 5-step guard so a backgrounded tab can't trigger a physics spiral on return.
- **Sound is synthesized.** Four WebAudio blips, context spun up on first input (autoplay-policy friendly). Zero audio files.
- **Reduced motion is real** — disables particles, shake, flash, and scanlines, auto-enabled if the OS requests it on first run.

---

## 📣 Social blurb

> 🛡️ DEFLEKTOR — a one-button retro shield-bouncer. Hold a side, spin your shield, bounce the swarm, guard the core. Runs offline in one HTML file, ~210 lines of JS, zero dependencies. Beat my best 👉 [repo link]

---

## 📄 License

[MIT](LICENSE) — do whatever, keep the notice. Fork it, reskin it, ship your own flavor.
