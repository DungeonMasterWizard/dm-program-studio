# DM Program Studio 2.3.0

Extract the entire portable ZIP to a new writable folder, then open **DM Program Studio.exe**. Open an existing Studio project to keep working on it. Keep the prior folder and saved projects as a backup. Re-export your game clients from this version to include the new character and token controls.

## Characters and poses

Open **Characters**. Use **Stance** to choose Ready, Relaxed, Aim / cast, Guard, Attack, Crouch, Kneel, Walking or Victory. Select a held slot to preview a primary weapon, secondary weapon or throwable. The standard models use fitted hand grips and share pose changes with clothing and armor. Space armor includes Recon, Assault and EVA powered variants, layered chest/limb protection, visors, cooling panels and surface normal/roughness maps. Character surfaces use denser geometry.

## Your own models

Expand **Import character, weapon or armor models**. Each of the three slots supports a self-contained **GLB**, glTF with embedded buffers and textures, OBJ or STL, up to 24 MB and 2 million triangles per model. For textured characters and equipment, use GLB with embedded PNG/JPEG PBR textures. External glTF companion files, Draco, Meshopt and KTX2 compressed models must be exported as a self-contained uncompressed GLB first. OBJ and STL are geometry imports; OBJ material sidecar files are not imported.

Each import has scale, offset and rotation controls. Weapons also have a grip type. Recognized right-hand rig bones can carry weapons; choose the bone name when auto-detection does not fit your rig. Imported character animation clips are selectable. Arbitrary models are not automatically rigged; models with different proportions, rest poses or equipment origins may need alignment. Imported armor should be authored to fit the intended body. Your original materials are retained.

Models are embedded in the saved character and travel with character/game exports and generated clients. Large rosters increase project and save sizes. The desktop app is recommended for model-heavy projects.

## Portraits

Save a character sheet, then choose **Create portrait**. Choose face, head-and-shoulders or full-body framing, camera angle, zoom, background and an optional nameplate. The portrait is rendered from the current character. To use your own art, choose **Upload character portrait** and adjust crop and zoom. PNG, JPEG and WebP are supported. Saving a portrait saves it with its character.

## Live map tokens

In the exported client's **Run mission** view, saved players appear on the map. Drag each member independently. Drag **Party** or choose **Move party** to translate the group while keeping its formation. **Party tokens** lists each member and opens their controls. Ally NPCs can be placed using **Move character on map**.

Click a player to choose **Top-down 3D miniature**, **Character portrait** or **Name icon**, change size/facing, or select condition rings. Click a monster for its movement and conditions. Rings have different colors and printed condition names. Multiple conditions use concentric rings. **Incapacitated** appears automatically when the linked encounter combatant has 0 HP or is marked incapacitated. Manual rings remain until cleared. The player display follows the chosen visuals, movement and conditions, including held display snapshots.

## Grid

Open **Layered map builder**, add a **Grid** layer and select it. Drag **Grid size** to resize the squares live. The value is a percentage of map width; the cells remain square. Line color, opacity and player visibility are editable. A Grid layer replaces the board's old grid overlay. For maps with grid lines already baked into their image, use a grid-free background to avoid duplicate lines.

## Requirements and verification

3D rendering and model-derived portraits require WebGL 2 and a compatible graphics driver. Uploaded portraits and name icons remain available when 3D is unavailable. Imported model quality depends on the supplied asset; built-in models are original customizable miniatures rather than shipped Halo game assets.

Validation includes syntax checks; character/model/portrait normalization; party formation and individual movement; condition persistence and live incapacitation; 324 body/weapon/stance grip combinations; runtime generation for D&D, space opera, Stargate and Star Wars configurations; and browser checks for tokens, portrait/OBJ/GLB uploads and grid resizing. The assembled default character was exported and rendered separately for geometry and fit review. Live WebGL rendering and native Windows execution could not be tested in this Linux preview environment.
