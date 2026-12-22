# Character Studio · 2.7

## Make a character

1. Open **Characters → Appearance** and choose **Custom character**. Pick the body, clothing and colors. **Dawnwatch plate** has fluted steel, gilt edges and a jade clasp. **Sentinel powered armor** has a sealed helmet, a gold visor and illuminated inserts.
2. Under **Equipment**, pick a weapon and choose the slot to hold. Return to **Appearance** to select a stance. Drag the preview to turn the character.
3. Choose an **Environment**. Studio, Sunlit abbey, Autumn wilds, Frostwood, Twilight highlands and Orbital gallery are available offline. The background belongs to the character. The map miniature keeps a transparent background.
4. Click **Render in Blender**. Choose face, head and shoulders, or full character. Set the angle and zoom. **Proof** uses 640 × 640 and up to 8 samples. **Final** uses 1536 × 1536 and up to 64 samples.
5. Click **Render and save files**. Choose an output folder. Each completed render creates a new subfolder. **Save portrait** also puts the image on the character sheet. Choose **Character portrait** under **Default map display** to show it on the map.

Install [Blender 4.3 or later](https://www.blender.org/download/) on the computer that renders the character. Studio looks in common installation folders and can prompt you to locate Blender. The 3D preview and regular portrait capture work independently. Re-export an older DM console to add these controls.

| File | Use |
| --- | --- |
| Character.blend | Edit the posed meshes, materials, camera, lights and packed environment in Blender. Press F12 to render again. |
| Character.glb | Import the posed model with its visible outfit and weapon into a 3D application. |
| Portrait.png | Use the Cycles image as a portrait or handout. The optional roster nameplate is applied when saving the portrait in Studio. |

The GLB and Blender scene preserve a single posed character. Keep the Studio character sheet to switch stances or change equipment. Built-in fitted armor uses the three customizable body frames. Imported characters and armored figure presets have their own proportions and use their own wardrobe or the armor import controls. Imported models can be up to 48 MB each. A render job accepts up to 160 MB of combined model data.

## Armor and weapon fit study

| Reference observation | How the model uses it | How to check the fit |
| --- | --- | --- |
| A cuirass wraps the torso. Articulated arm and leg defenses allow the joints to bend. | The harness closes around the torso with overlapping waist plates. Shoulder caps pivot partway with the upper arm. Vambraces follow the elbow-to-wrist axis. | Compare Ready, Guard and Aim from the side. Check the collar, elbow clearance and wrist overlap. |
| A sword's crossguard protects the gripping hand. A second hand needs room on the grip. | The sword glove closes below the crossguard. The greatsword adds a second hand lower on the hilt. The weapon turns with the torso. | Compare longsword and greatsword. Look for a visible guard, curled fingers and space above the pommel. |
| A drawn bow has a hand on the riser and a second hand on the string near the face. | Aim and Attack pull the string and nock together. The head turns toward the bow and the arrow follows the draw hand. | Rotate the archer to profile. Check whether the nock, string and draw fingers meet. |
| A shouldered rifle needs contact at the stock, grip and forward handguard. | The aimed pose places the stock against the shoulder and locates the forward glove on the handguard. The low-ready pose carries the weapon across the chest. | Compare Ready with Aim. The automated fit check permits at most 5 mm of stock displacement on the tested rifles across all three body frames. |

The stock check covers the M4, P90, plasma rifle, sniper rifle and ion carbine. The wrist reach check covers 12 equipment types, nine stances and all three body frames. These are geometric checks. Custom meshes and extreme poses can still need manual fitting.

### Reference collection

- [The Metropolitan Museum of Art · Breastplate and articulated defenses](https://www.metmuseum.org/art/collection/search/24796)
- [Royal Armouries · Arming swords and two-handed swords](https://royalarmouries.org/schools/learning-resources/knights-and-castles)
- [World Archery · A guide to recurve technique](https://extranet.worldarchery.sport/documents/index.php/Media/Information_Sheets/003_Guide_to_Recurve_Technique.pdf)
- [U.S. Army · FM 3-22.9, equipment contact points](https://www.moore.army.mil/infantry/DoctrineSupplement/ATP3-21.8/PDFs/fm3_22x9.pdf#page=111)

### Build and asset credits

The two harnesses and orbital gallery are original Blender assets. Rebuild them with `blender -b -P scripts/build-fitted-armor.py` and `blender -b -P scripts/build-character-worlds.py -- /path/to/hdrs`. The latter accepts the four original 4K HDR files renamed to their asset IDs with the .hdr extension. The body meshes and skin maps use MakeHuman CC0 assets. See [model credits](app/client/table/art/characters/SOURCES.txt).

The outdoor and architectural panoramas were tone-mapped for offline use in Blender. [Poly Haven CC0 asset license](https://polyhaven.com/license)

- [Bellapais Abbey Cloister](https://polyhaven.com/a/bellapais_abbey_cloister) by Dimitrios Savva and Jarod Guest
- [Autumn Forest 04](https://polyhaven.com/a/autumn_forest_04) by Alexander Scholten
- [Snowy Forest Path 01](https://polyhaven.com/a/snowy_forest_path_01) by Oliksiy Yakovlyev
- [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06) by Greg Zaal
