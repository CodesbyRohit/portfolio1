# Asset provenance and character handoff

All town art was created for this branch. The private portrait was inspected locally. No reference repository assets, models, shaders, character meshes or textures were imported.

| Asset                                                          | Origin and use                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| src/assets/town/valley.webp and valley-small.webp              | Original illustrated establishing shot from the built-in image generator. Responsive WebP derivatives. The reference photograph was not attached to generation.                                                                                                                                                 |
| src/assets/town/gate.webp, home.webp, workshop.webp            | Three original destination illustrations from a single generated triptych, separated and encoded as WebP.                                                                                                                                                                                                       |
| src/assets/town/library.webp, park.webp, cafe.webp, plaza.webp | Real 3D WebP snapshots rendered directly from the live Three.js scenes in `src/world/locations.jsx`.                                                                                                                                                                                                            |
| public/town-postcard.jpg                                       | Cropped share image from the generated valley illustration. Available as a local download.                                                                                                                                                                                                                      |
| Little Rohit                                                   | Sculpted articulated character in src/world/Character.jsx using LatheGeometry, deformed head geometry, physical iridescent wraparound sunglasses, chest pocket pen, botanical shirt canvas texture, and Idle/Wave/Walk joint rig, paired with a rigged GLB playback wrapper in src/world/characterPipeline.jsx. |
| Town, vegetation, tools, fountain, buildings and lettering     | Deterministic original scene modules in src/world/ (`textures.js`, `shaders.jsx`, `terrain.jsx`, `buildings.jsx`, `foliage.jsx`) with procedural PBR CanvasTexture maps, custom GLSL sky/water shaders, displaced valley heightfield, and atmospheric mountain silhouettes.                                     |
| Navigation icons and town crest                                | Original small interface drawings.                                                                                                                                                                                                                                                                              |
| Fraunces                                                       | Google Fonts, static bold TTF. SIL Open Font License included beside the font.                                                                                                                                                                                                                                  |
| Plus Jakarta Sans                                              | Fontsource distribution of the Latin variable WOFF2. SIL Open Font License included beside the font.                                                                                                                                                                                                            |

## Art direction

The establishing-shot prompt requested a three-quarter view into a tactile miniature Sahyadri village at golden hour, with a waterfall, stone lane, terracotta cottages, a timber gate and an original adult Indian engineer waving on the right. The character description specified raised dark hair, blue reflective sunglasses, lavender botanical shirt, navy trousers and sneakers. The left meadow provides space for the introduction.

The directory prompt requested three adjacent illustrations of the gateway, a shuttered cottage and an inventor’s workshop. All share the valley’s warm miniature materials. The printed arrival art and interactive model are distinct interpretations. The opening image is not a screenshot of the live renderer.

## Honest character assessment & Blender GLB pipeline

The current Little Rohit avatar in `src/world/Character.jsx` is an original stylized procedural Three.js model (`LatheGeometry`, deformed sphere cranium, procedural botanical shirt canvas texture, and `MeshPhysicalMaterial` wraparound sunglasses) with an articulated joint rig (`Idle`, `Wave`, `Walk`). It preserves the silhouette and recognizable outfit cues, **but it is not an animated-film-quality sculpt** — genuine film-grade facial anatomy, hair strand flow, fabric creases, and subsurface shading require dedicated offline sculpting and skeletal weighting.

Keep private reference photography strictly in `assets/references` (excluded from git and Vite builds).

### Exact GLB Asset Requirements (`CHARACTER_ASSET_SPEC`)

| Requirement              | Target Specification                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Format**               | glTF 2.0 binary (`.glb`), Draco or Meshopt (`gltfpack`) compressed; target file size `<= 250 KB`                    |
| **Polygon budget**       | `<= 18,000` triangles recommended (`<= 25,000` hard cap) across character, glasses, hair, and clothing              |
| **Textures**             | Single combined PBR atlas `<= 1024×1024`: `BaseColor` (sRGB), `MetallicRoughness` (linear), `Normal` (OpenGL), `AO` |
| **Skeleton**             | Single humanoid armature, `<= 32` deform bones (`maxBones: 32`), clean weights (`<= 4` influences per vertex)       |
| **Orientation & Scale**  | Y-up, facing `+Z`, origin `[0, 0, 0]` centered between sneaker soles on ground plane, `1.95` scene units tall       |
| **Animation clips**      | Exact clip names (case-insensitive): `Idle`, `Wave`, `Walk` (looping NLA actions baked at 30 fps)                   |
| **Privacy verification** | Inspect exported textures to ensure zero reference-photo pixels remain before committing                            |

### Integration Steps

1. Place the validated `.glb` file in `public/models/rohit.glb` (or import via Vite asset URL from `src/assets/models/rohit.glb`). When `public/models/rohit.glb` is present at build time, [vite.config.js](../vite.config.js) automatically enables `VITE_ROHIT_GLB_URL="/models/rohit.glb"` without causing 404 requests while absent.
2. `createConfiguredGltfLoader` (`src/world/glbHelpers.js`) and `useGlbCharacterAsset` (`src/hooks/useTown.js`) lazily load `GLTFLoader`, `DRACOLoader`, `KTX2Loader` (with `detectSupport(gl)`), and `MeshoptDecoder` (`meshopt_decoder.module.js`) only when `glbUrl` is configured (`0 KB` overhead otherwise), using Three.js's locally bundled Vite WASM decoders (zero external CDN requests).
3. `validateGlbAsset` (`src/world/glbHelpers.js`) validates mesh presence, height (`0.25–10`), and bone count (`<= 32`), auto-normalizes scale to `1.95` units, maps town states (`hero`/`gate` → `Wave`, `walking` → `Walk`, others → `Idle`) via `CLIP_STATE_MAP`, freezes cleanly under `prefers-reduced-motion`, falls back automatically to the procedural avatar on load/validation errors, and disposes all geometries, materials, textures, decoders, and mixer actions on unmount.
