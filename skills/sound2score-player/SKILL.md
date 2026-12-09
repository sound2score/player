---
name: sound2score-player
description: One-stop guide to embedding sound2score sheet music and synced video on any website with @sound2score/player. Use when prototyping with the built-in demo score, uploading a score and syncing a video in sound2score, configuring allowed embed sites, creating or attaching a Player, passing student userId, handling framework cleanup or SSR URLs, configuring EmbedOptions, sending playback commands, or reacting to ready, change, and unavailable events.
version: 0.9.0
---

# sound2score Player

`@sound2score/player` puts a sound2score score (with optional synced video) on a
web page as an iframe and lets your page control playback: play, pause, seek,
loop bars, change speed, transpose, and toggle the metronome, while listening
for state changes.

```sh
npm install @sound2score/player
```

## 1. Quick proof of concept (no account needed)

Use `scoreId: "demo"` to verify a working embed in minutes. The demo score
includes synced video and notation and plays on any website with no account or
site allowlist required.

```ts
import { Player } from "@sound2score/player";

const container = document.getElementById("score");
if (!container) {
	throw new Error("No #score element");
}

const player = Player.create(container, {
	scoreId: "demo",
	height: 560,
});

player.events.on("ready", (state) => {
	console.log(`loaded ${state.bars} bars`);
	player.setSpeed(85);
	player.setLoop({ from: 1, to: 8 });
});

player.events.on("change", (state) => {
	console.log(`bar ${state.bar} of ${state.bars}`, state.playing);
});
```

Once the demo renders and responds to commands in your app, replace `"demo"`
with your own `scoreId` using the onboarding steps below.

## 2. Add your own score and video in sound2score

1. **Upload or create a score** at `https://sound2score.com/upload`:
   - Supported score files: MusicXML (`.musicxml`, `.xml`), MIDI (`.mid`,
     `.midi`), and guitar tab (`.txt` or pasted).
   - Bulk import accepts a folder of scores or a Soundslice export with its
     recordings and sync points.
   - Where recording transcription is available on your plan, you can also
     upload an audio or video recording to transcribe into a score.
2. **Attach an existing video or recording and sync it:**
   - Paste a link from a supported video host: YouTube, Vimeo, Wistia, or Mux.
   - Or upload your own audio or video recording file directly.
   - Sync the video or recording to the score so playback and notation stay
     locked together.
3. **Set score visibility:**
   - Set visibility to `Embed`, `Unlisted`, or `Public`. `Private` scores cannot
     be embedded and report `unavailable` with reason `not-found`.
4. **Allow your site(s) in Embeds settings:**
   - Your account must be on a plan with embeds.
   - Add each site origin at `https://sound2score.com/account/embeds` (or from
     the score's Embed dialog).
   - Origin rules:
     - Production sites must use `https://` (for example
       `https://school.example`).
     - Local development accepts `http://` on a local loopback origin with its
       port (for example `http://127.0.0.1:3000`).
     - A single leading subdomain wildcard (for example
       `https://*.school.example`) matches subdomains on the same scheme and
       port, does not match the apex domain (`https://school.example`), and is
       refused on shared hosts (such as `https://*.github.io`).
   - On any unlisted origin, the embed shows why it can't play and emits
     `unavailable` with reason `site`.
5. **Copy the `scoreId` or embed snippet:**
   - The `scoreId` is the last segment of the score URL:
     `https://sound2score.com/s/<scoreId>`.
   - Pass that `scoreId` to `Player.create`, or paste the iframe from the Embed
     dialog and attach with `Player.attach`.

## 3. App integration patterns

### Create an embed with options and cleanup

`Player.create` inserts an iframe filling the container's width (default height
`520`, with `allow="autoplay; fullscreen"`). In component frameworks (React,
Vue, Svelte, etc.), dispose the player and remove the iframe on unmount:

```ts
import { Player } from "@sound2score/player";

export function mountScore(
	container: HTMLElement,
	scoreId: string,
	userId: string,
): () => void {
	const player = Player.create(container, {
		scoreId,
		userId,
		height: 600,
		options: {
			start: { speed: 80, bars: { from: 9, to: 16 } },
			controls: { transpose: "off", mixer: "open" },
			layout: { title: false, video: "beside", initial: "firstLine" },
			look: { theme: "volt", accent: "#ff00aa" },
		},
	});

	return () => {
		player.dispose();
		container.replaceChildren();
	};
}
```

`player.dispose()` stops listening to the embed but leaves the iframe in the
DOM, so remove the iframe yourself if you want it gone.

### Attach to an existing iframe

An iframe pasted from the Embed dialog or rendered by your server works with
`Player.attach`:

```ts
import { Player } from "@sound2score/player";

const iframe = document.querySelector<HTMLIFrameElement>(
	'iframe[src*="sound2score.com/s/"]',
);
if (!iframe) {
	throw new Error("No sound2score embed on the page");
}
const player = Player.attach(iframe);
```

### Server-rendered URLs (`EmbedUrlBuilder`)

For SSR pages, `EmbedUrlBuilder` builds the exact iframe `src` that
`Player.create` uses:

```ts
import {
	DEFAULT_EMBED_OPTIONS,
	EmbedOptionsCodec,
	EmbedUrlBuilder,
} from "@sound2score/player";

const urls = new EmbedUrlBuilder(
	"https://sound2score.com",
	new EmbedOptionsCodec(),
);
const src = urls.build(
	"abc123",
	{
		...DEFAULT_EMBED_OPTIONS,
		start: { ...DEFAULT_EMBED_OPTIONS.start, speed: 70 },
	},
	"student-42",
);
```

Keep `allow="autoplay; fullscreen"` on server-rendered iframes so playback and
fullscreen work.

### Student `userId` (`?u=`)

- Each viewer of an embed counts as one of the score owner's students.
- Pass an opaque internal ID from your own database (for example
  `"student-42"`), never an email address or name.
- A `userId` covers up to 3 browsers per month for that student so they count
  once across their devices.
- `userId` is read once when the embed loads and cannot be added or changed
  later. For pasted or server-rendered iframes, include `u=<id>` on the iframe
  `src` before it loads.

## 4. Player reference

### `EmbedOptions`

Anything left out of `options` keeps its default; `look` fields left out follow
the score owner's Embeds style.

- **`controls`** (`EmbedControls`):
  - `tempo`, `metronome`, `loop`, `transpose`, `fullscreen`: `"off" | "on"`
    (default `"on"`).
  - `mixer`, `fretboard`, `piano`: `ControlMode` (`"off" | "on" | "open"`,
    default `"on"`). `"open"` also opens that panel when the embed loads.
  - `theory`: `ControlMode` (default `"off"`). `"on"` offers the Theory study
    overlay's switch in Settings; `"open"` also turns the overlay on when the
    embed loads.
- **`start`** (`EmbedStart`):
  - `speed`: percent of written tempo, `25` to `200` (default `100`).
  - `semitones`: transposition from `-12` to `12` (default `0`).
  - `metronome`: `boolean` (default `false`).
  - `bars`: `{ from: number; to: number } | null` initial loop, counted from 1
    (default `null`).
  - `bar`: `number | null` starting bar when `bars` is `null`, counted from 1
    (default `null`).
- **`layout`** (`EmbedLayout`):
  - `title`: `boolean` show or hide the title header (default `true`).
  - `video`: `VideoPlacement` (`"beside" | "above"`, default `"beside"`).
    `"beside"` places video beside the score when it fits, else above; `"above"`
    always stacks it above.
  - `initial`: `InitialLayout` (`"firstLine" | "video" | "score"`, default
    `"firstLine"`). By default, stacked video automatically sizes so the
    score's first line and playhead stay visible (closing open instrument cards
    and folding collapsible video in tight containers, while keeping YouTube at
    its 120 px minimum). Set `"video"` to open at full picture height up to 60%,
    or `"score"` to start with the video folded to its grip.
- **`look`** (`Partial<EmbedLook>`):
  - `appearance`: `"auto" | "light" | "dark"`.
  - `theme`: `"neon" | "volt" | "electric" | "plasma" | "laser"`.
  - `accent`: `#rrggbb` hex string or `null`.
  - `background`: `"transparent"`, `#rrggbb` hex string, or `null`.
  - `credit`: `CreditPlacement` (`"header" | "corner" | "hidden"`).

### Commands

```ts
import { Player } from "@sound2score/player";

declare const player: Player;

player.play();
player.pause();
player.seek(30); // seconds from the start
player.goToBar(17); // bars count from 1, in playback order
player.setLoop({ from: 9, to: 16 }); // both bars included
player.setLoop(null); // stop looping
player.setSpeed(75); // percent of written tempo, 25 to 200
player.setTranspose(-2); // semitones from as written, -12 to 12
player.setMetronome(true);
```

- Commands sent before `ready` are queued and run in order once ready.
- Commands work even when `options.controls` hides the matching UI control, so
  you can build your own transport controls.
- Inside a loop, `seek` and `goToBar` stay within the loop. Call `setLoop(null)`
  first to move outside it.
- Browsers allow sound only after user interaction. On phones, the viewer must
  tap inside the embed once before `play()` produces sound.

### Events and `PlayerState`

```ts
import { Player, type PlayerState } from "@sound2score/player";

declare const player: Player;

function show(state: PlayerState): void {
	console.log(`bar ${state.bar} of ${state.bars}`, state.playing);
}

player.events.on("ready", show);
// At most 4 times a second, whenever what the Player shows changed.
player.events.on("change", show);
player.events.on("unavailable", ({ reason, resetsAt, upgradeTo }) => {
	// "not-found": no such score, or it can't be embedded.
	// "site": this site isn't one the owner allows.
	// "capped": the owner reached their spending limit until resetsAt.
	// "busy": too many new viewers from one network, until resetsAt.
	// "upgrade": this package and the embed speak different protocol versions;
	// upgradeTo names the @sound2score/player version to install when set.
	console.log(
		reason,
		resetsAt === null ? null : new Date(resetsAt),
		upgradeTo ?? null,
	);
});
```

- `PlayerState` fields: `playing`, `seconds`, `duration`, `bar`, `bars`, `loop`,
  `speed`, `semitones`, `metronome`.
- Inspect synchronously with `player.getState()` (`null` before `ready`),
  `player.isReady()`, and `player.getUnavailable()`.

### What it can't do

These are deliberate:

- No `load(scoreId)`. To show another score, dispose the current Player and
  create a new one.
- No printing, exporting, or downloading the score or its recordings.
- No preloading recordings.
- `userId` is read only when the embed loads.
