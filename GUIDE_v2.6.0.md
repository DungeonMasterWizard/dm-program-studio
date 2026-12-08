# DM Program Studio 2.6

## Get started

Open Studio or an exported DM console. The welcome tour introduces the map workspace, encounters, and Player Display. Choose **Continue without AI** for manual editing and the offline tools. Studio's optional AI mode connects to a local Ollama model only when you select and run it. The exported console has optional prompt shortcuts for appearance and animation settings. Open **Quick start** again to change your choice.

## Import from Obsidian

In Studio choose **Project → Import from Obsidian**. In an exported DM console choose **File → Import from Obsidian**. Pick a campaign folder to include attachments, or select individual Markdown notes and their image files. Review the counts and warnings, then click **Import**. Studio reads local files. It leaves your existing missions and characters in place.

| Obsidian note | What Studio imports |
| --- | --- |
| Campaign with `kind: campaign` and linked scene notes | A mission with its description and linked scenes |
| Scene, location, or untyped Markdown note | An editable scene note with optional read-aloud text and handout |
| Scene with `map: "[[Battle Map.png]]"`, an image embed, or a Leaflet image link | The local image as the scene's battlemap |
| Player or NPC note | Name, class, ancestry, level, HP, armor class, ability scores, notes, and a linked portrait if supplied |
| Monster note or a fenced `statblock` | Name, HP, armor class, challenge, supported attack dice and bonuses, and the source notes |

Use ordinary frontmatter such as `kind: player`, `kind: npc`, or `kind: monster`. Common folders like Players and Monsters also work. Obsidian links between scenes in the same campaign become routes. Studio reads local PNG, JPEG, WebP, and GIF files. It does not evaluate Dataview queries or plugin code, fetch external maps, or recreate interactive Leaflet markers. Review imported statblock values before running encounters.

## Build and arrange map layers

Open **Layers**. The top row draws above the rows below it. Drag a layer to reorder it, or select it and use the arrow controls. Use its eye button to show or hide it and **Show to players** to choose who sees it. Select an object, wall, terrain or animation layer to browse visual preset swatches and adjust its properties. Zoom in on the canvas and click **Fit** to reset.

**Weather** includes drizzle, rain, downpour, lightning storms, wind gusts, dust storms, and drifting embers. Add more than one weather layer to combine effects. Lightning flashes are suppressed with the operating system's reduced-motion preference.

Open **Video & images** to select an MP4 or WebM clip under 43 MB. It must have a playable video track. H.264 MP4 and VP8/VP9 WebM are good choices. Click the map to place the clip, drag or resize it, and choose whether it loops. Video layers play muted so they can run alongside the soundboard.

## Update Studio

Version 2.6 is the one-time upgrade from 2.5. After that, personal builds with the default channel check GitHub Releases and download a verified newer Studio update automatically. Save your project and restart when convenient. See [automatic updates](AUTOMATIC_UPDATES.md) for release packaging and private channels.
