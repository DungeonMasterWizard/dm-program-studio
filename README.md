# DM Program Studio

<img src="branding/dm-program-studio.webp" alt="DM Program Studio logo, a purple and dark blue d20 with a folded map marked with an X" width="160">

Open-source dungeon master customization software for building tabletop campaigns and running them live. DM Program Studio combines a campaign builder, a DM console, and a separate Player Display for a projector or second monitor.

[Download Studio v2.6.0](https://github.com/DungeonMasterWizard/dm-program-studio/releases/tag/v2.6.0) · [Version 2.6 guide](GUIDE_v2.6.0.md)

- Build and edit maps, missions, encounters, and handouts. Generate a starting map and story from a theme and objective.
- Run combat with initiative, linked character and creature tokens, condition rings, and attack animations.
- Control fog of war, grids, animated weather and lights, hazards, and sound cues from the DM console.
- Create characters, import models and portraits, and customize the rules profile, colors, and branding.
- Export playable desktop apps and share editable projects or Mission Packs.
- Import Obsidian campaigns, notes, local maps, player records, and monster statblocks. Arrange map layers and place looping MP4 or WebM clips.

## Character Studio preview

[Character guide and equipment fit study](CHARACTER_STUDIO.md) · Choose fitted armor and a world, then render a portrait, an editable scene and a posed GLB using a local installation of Blender Cycles.

## Run from source

Install [Node.js 24 LTS](https://nodejs.org/) and run these commands from the repository root on Windows, macOS, or Linux x64. macOS builds require Ventura or later.

```sh
npm ci
npm start
```

Use **Project → New project** to start a campaign. The **Export app** button builds a standalone DM console for the Studio build’s operating system and processor. The separate **Player Display** opens from the exported console. See the [Studio guide](GUIDE_v2.4.0.md) for a walkthrough.

## Develop and test

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run smoke:runtime
```

Use `npm ci` with install scripts enabled to download the Electron runtime for desktop development. The tests can run without launching Electron.

| Location | What to edit |
| --- | --- |
| `app/client/` | Campaign builder, map editor, characters, and shared tabletop modules |
| `app/runtime/` | Export pipeline, Player Display, and live console integration |
| `runtime-template/` | Editable JavaScript, styles, and assets for the legacy DM console |
| `app/desktop/` and `app/owner/` | Signed updates, publisher, and customer activation |
| `scripts/` | Desktop packaging and automated tests |

The build regenerates `app/templates/universal.asar` from `runtime-template/`. The legacy console is maintained here as its bundled JavaScript plus separately editable modules. Original React component files for that earlier bundle were unavailable in the supplied source.

## Build and publish updates

On Windows x64, run `npm run build:win` to build the Owner Kit. On Mac, run `npm run build:mac -- node_modules/electron/dist/Electron.app dist/mac` for an ad hoc signed personal build. You can also supply an official Electron 45.2.3 runtime for your target architecture. Linux builds of the Mac bundle take the path to `rcodesign` as a third argument.

For the portable Linux x64 build, extract the official Electron 45.2.3 Linux x64 ZIP and run `npm run build:linux -- /path/to/runtime dist/linux`. Keep the output executable, libraries, and resources together. See [Linux startup instructions](START_HERE_Linux.txt).

Personal Studio builds check this repository's public GitHub Releases by default. The Publisher also supports enrolled private channels. See [automatic updates](AUTOMATIC_UPDATES.md) for both publishing workflows.

## Contribute

Open an issue to report a bug or discuss a feature. Pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, testing, and content attribution.

## License

Original Studio code and documentation are available under the [MIT License](LICENSE). Fonts, models, textures, rules, and bundled libraries retain their respective licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Made by Eric Landrum.
