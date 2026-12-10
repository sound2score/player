# Changelog

## 0.10.0 (2026-12-10)

### Changed

- **Removed the green Laser theme.** Neon, Volt, Electric and Plasma remain across account preferences, embeds, `@sound2score/player` and music video presets so green stays reserved for success states. Accounts, embeds and saved video projects that used Laser move back to Neon automatically.

  ![Before: the Preferences color picker showing five dots including green Laser](../../changelog/media/remove-laser-theme-before.png)

  ![After: the Preferences color picker showing Neon, Volt, Electric and Plasma](../../changelog/media/remove-laser-theme-after.png)

## 0.7.0 (2026-12-07)

### Added

- **Embeds can offer Theory.** A new Theory control in the Embed dialog (and `controls.theory` in `@sound2score/player`, `?theory=` in a pasted iframe) offers the Theory study overlay's switch in an embed's Settings, or opens the overlay when the embed loads. It stays off by default, so existing embeds look the same. Drag to loop now also hides in embeds whose Loop control is off.

  ![The Embed dialog's Controls with the new Theory row](../../changelog/media/embed-theory-dialog.png)

  ![A phone embed opening with Theory on: the key, the Highlights, Scales and Chords bar, and phrase brackets over the score](../../changelog/media/embed-theory-open.png)

### Changed

- **Embedded video auto-sizes to keep the first line visible.** Embedded scores with video now default to sizing stacked video so the first line of music and its playhead stay visible, closing open instrument cards and folding collapsible video when a short container cannot fit both (while keeping YouTube at its 120 px minimum). The Embed dialog replaces the three-way Initial layout picker with simple "Auto-size video for first line" and "Start with video folded" switches, and existing embed URLs remain backwards-compatible.

  ![Before: a short phone embed showing Not enough room to show the score under full-height video](../../changelog/media/embed-video-first-line-before.png)

  ![After: the same short phone embed folding the video to its grip so the full first line and playhead show](../../changelog/media/embed-video-first-line-after.png)

### Fixed

- **`unavailable` fires once per refusal.** An embed that can't play (a site not allowed, a score not found, a spending limit) used to raise `unavailable` twice in `@sound2score/player` as it loaded, so a page showing its own message on that event could show it twice. It now fires once, and again only when the reason changes or the embed reloads.
