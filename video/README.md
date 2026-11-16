# SimpleSpread ads

Two ads share one room, one character and one set of helpers (`src/shared.tsx`, `World.tsx`, `Character.tsx`, `Screen.tsx`):

- **"Still opening…"** (`Ad-16x9`, `Ad-9x16`): Numbers bounces in the dock; SimpleSpread opens at once.
- **"Commission"** (`AI-Commission-16x9`, files in `src/commission/`): the boss wants commission for every rep; a
  hand-typed nested `IF` runs out of the monitor and ends in `#NAME?`; in the new era an AI assistant writes the column
  through SimpleSpread's MCP server while he watches. `npm run render:ai-16x9` makes
  `out/simplespread-ai-commission-16x9.mp4`.
- **"Pivot"** (`AI-Pivot-16x9`, files in `src/pivot/`): the boss wants sales by region by month for the 3 o'clock; he
  falls asleep in part 1 of a 12-part tutorial; in the new era the assistant makes the pivot table, groups the dates
  into months, adds a chart, then switches the rows to products when the boss asks. `npm run render:pivot-16x9`.

- **"Real demo"** (`Real-Demo-16x9`, files in `src/demo/`): not a cartoon. A screen recording of Claude Code driving
  SimpleSpread 2.4.1 through its MCP server (Revenue column, pivot table and chart, "by product instead", then Undo
  back to regions), with captions, zooms and speed-ups while the agent thinks. `npm run render:demo-16x9` makes
  `out/simplespread-real-demo-16x9.mp4`. See "Recording the real demo" below.

The AI ads share the office (`src/office.tsx`: room, boss timing, speech bubbles) and the assistant window
(`src/Assistant.tsx`).

## "Still opening…"

A cartoon person double-clicks a CSV and waits for Numbers to stop bouncing in the dock. Then a swipe to
"the new era", and the same double-click opens it in SimpleSpread right away. Made with
[Remotion](https://www.remotion.dev) (React, rendered to MP4).

```bash
npm i
npm run dev        # Remotion Studio preview at http://localhost:3000
npm run render     # out/simplespread-16x9.mp4 and out/simplespread-9x16.mp4 (loudness-normalised)
```

| File | What it holds |
|---|---|
| `src/timeline.ts` | Every beat (click, bounce, drumming, swipe, open, end card) and the camera shots, in frames at 30 fps |
| `src/layout.ts` | Where things sit in the 16:9 and 9:16 rooms, and the camera framings |
| `src/Ad.tsx` | Character poses per frame, captions, swipe card, end card |
| `src/Character.tsx` | The flat-vector person (cut-out parts: head, arm, hand, fingers) |
| `src/Screen.tsx` | The Mac screen: Finder, dock, cursor, the SimpleSpread window |
| `src/Soundtrack.tsx` | Music, sound effects and voice lines, placed by frame |

Assets in `public/`:

- `icons/` are the real app icons, rendered from the installed apps with `NSWorkspace` (1024 px, downsized to 256).
- `audio/music-*.wav` and the sound effects are synthesised in Python with numpy, so they need no licence.
- `audio/vo-*.wav` are OpenAI TTS (`gpt-4o-mini-tts`, voices `onyx` and `coral`).

Remotion is free for individuals and companies with up to 3 employees.

## Recording the real demo

`public/demo/sheet.mp4` and `public/demo/terminal.mp4` are the two windows from one session (2026-11-16, take 7),
recorded at the same time and cropped to 1180×1052 and 740×1052 (no shadow, no title bar; the composition draws its
own). `src/demo/timeline.ts` lists the source seconds to play and at what speed. How they were made, for a re-take:

- **Data:** a 171-row sales sheet made with openpyxl. Write colours as `FFrrggbb`: SimpleSpread reads openpyxl's
  default `00rrggbb` as transparent.
- **Each window is recorded on its own** with `screencapture -x -v -V 420 -l <CGWindowID> out.mov`, so other windows
  in front don't matter and the desktop stays usable. `-l` takes a CGWindowID (Terminal's AppleScript `id of window`
  is one). It can't be stopped early (SIGINT is ignored, and SIGTERM loses the file), so give it a fixed length and
  trim. A homemade ScreenCaptureKit recorder was unreliable (streams dropped with -3805/-3821).
- **Claude Code runs inside GNU `screen`** in a Terminal window (740×1080, a 15 pt profile), started with
  `--mcp-config` holding the SimpleSpread URL and token, `--strict-mcp-config`, `--allowedTools mcp__simplespread`,
  and save/close/Bash/Edit/Write disallowed. Prompts go in with `screen -S ssdemo -X stuff "<text>"` and then a
  separate `stuff "\r"`, so nothing needs keyboard focus. Terminal's `do script` adds a line feed that Claude Code
  treats as a new line, not Enter, and System Events keystrokes go to whatever has focus. Use
  `unset COLORTERM; FORCE_COLOR=2` and `term screen-256color`: macOS's old `screen` garbles true colour.
  `DISABLE_AUTOUPDATER=1` hides the update notice.
- **A turn is finished** when a new "· done" line appears in the Terminal tab's `contents`.
- **Undo** is a click on the window's toolbar Undo button through System Events. Accessibility only lists the windows
  of a background SwiftUI app after it has been activated once.
- **Close every other document first.** The agent's `list_documents` prints the paths of all open documents in the
  terminal, on camera.
