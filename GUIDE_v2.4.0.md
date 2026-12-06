# DM Program Studio 2.4.0

On Windows, extract the full portable ZIP into a writable folder and open **DM Program Studio.exe**. On macOS, follow **START_HERE_macOS.txt** to open **DM Program Studio.app**. To update an existing client, open its Studio project, choose **Export Windows app** or **Export Mac app**, and save to a new folder. Keep your editable project and live save data.

## Builder

- **Scene** keeps the battlemap, artwork, scene text, and route links together. **Layers**, **Lights**, and **Weather** sit directly above the map.
- Use the Project menu for project files, mission packs, and updates. **Client design** has the exported program’s colors and layout.
- Open **Layers** to draw terrain and walls, add effects and triggers, or change the selected grid’s square size. Use the eye button to show or hide a layer.
- Open **Lights**, choose **Campfire**, **Wall light**, or **Magic crystal**, and click the map. Select the fixture to change its radius, color, motion, glow, and physical size. The fixture art and light share one position. Move or resize the selected fixture with its map handles.
- Open **Weather** to select drizzle, rain, downpour, or off. Set wind, opacity, and visibility in Player Display. Weather is its own map layer and exports with the mission.
- Open **Creatures**, select a placed creature, and choose **Top-down 3D model**. **Match creature** selects a bundled model by creature family. Assign a different figure or import one if you need a specific appearance. The underlying creature’s stats and attack options still come from its catalog entry.

## Map and story generation

**Generate** in Studio and **Map editor → Generate** in exported clients offer offline generation. Choose an environment, mission type, and story type. The map generator furnishes connected layouts with terrain, objects, light sources, trigger areas, and creatures from the current game’s catalog. Generated creatures start hidden and appear when the party crosses the scene’s trigger.

The story generator writes an opening, dialogue, read-aloud text, clues, obstacles, and a resolution. A four-scene mission gives the group a witness route and an evidence route that converge at the finale. **Preview story** shows the draft before you add it. Change the map seed to reroll the layout or the story seed to reroll the plot and names. Studio keeps its optional local Ollama mode.

## Live clients

- **Run**, **Map editor**, **Encounters**, **Soundboard**, and **Characters** are in the command bar. Map-specific tools appear beside the current scene.
- In **Characters**, use **Appearance** for stances, figure and portrait. **Sheet** has stats and notes, and **Equipment** has held gear and enhancements.
- A finished character can use a top-down model, portrait, or initials. Click a player or creature token in **Run** to set its display, facing, size, or condition rings. Drag individual tokens or drag **Party** to move the group.
- Resolve an attack in **Encounters** by rolling in the app or entering the result of a physical roll. When the attacker and target are on the map, the action plays there. A quick-add combatant can be placed on the map from its initiative row. The encounter panel stays alongside the map on wider screens. The Player Display follows the active scene and plays effects for visible tokens.
- Supported effects include muzzle flash and recoil, sword and energy-blade trails, bow draw and arrow flight, claw strikes, and bites. A creature with a supported attack clip plays that clip alongside the effects. Animation detection uses the names of actions and weapons in your catalog.
- Image fallbacks are available on displays without WebGL. Portraits and image tokens show the map effects. Live 3D deformation requires a WebGL-capable renderer, and animation quality depends on the asset and its rig.

## Model formats and credits

Studio accepts self-contained GLB, glTF with embedded resources, OBJ, and STL up to 24 MB per model. Use a GLB when you want to preserve textures, a skeleton, and animation clips. Select the appropriate clip for imported creature attacks. OBJ imports geometry without separate material files. Character, armor, and weapon fitting remain documented in the [2.3 guide](GUIDE_v2.3.0.md).

The Gothic Knight and Man-at-Arms are CC0 from Vibe Assets. Bundled creature rigs from vinish.dev are CC BY 4.0. Full credits and source links are in `app/client/table/art/figures/SOURCES.txt` and in exported clients’ **Help → Legal and credits**.
