# Asset provenance and character handoff

All town art was created for this branch. The private portrait was inspected locally. No reference repository assets, models, shaders, character meshes or textures were imported.

| Asset                                                      | Origin and use                                                                                                                                                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| src/assets/town/valley.webp and valley-small.webp          | Original illustrated establishing shot from the built-in image generator. Responsive WebP derivatives. The reference photograph was not attached to generation.                                                  |
| src/assets/town/gate.webp, home.webp, workshop.webp        | Three original destination illustrations from a single generated triptych, separated and encoded as WebP.                                                                                                        |
| public/town-postcard.jpg                                   | Cropped share image from the generated valley illustration. Available as a local download.                                                                                                                       |
| Little Rohit                                               | Original procedural geometry in src/world/Character.jsx. Torso, head and arm pivots with idle breathing, head motion and a wave. Sunglasses, collar, leaf pattern, shoes, hair, ears and face are modeled parts. |
| Town, vegetation, tools, fountain, buildings and lettering | Deterministic original scene code in src/world. The sign uses a runtime canvas texture. All other details use color and instanced geometry.                                                                      |
| Navigation icons and town crest                            | Original small interface drawings.                                                                                                                                                                               |
| Fraunces                                                   | Google Fonts, static bold TTF. SIL Open Font License included beside the font.                                                                                                                                   |
| Plus Jakarta Sans                                          | Fontsource distribution of the Latin variable WOFF2. SIL Open Font License included beside the font.                                                                                                             |

## Art direction

The establishing-shot prompt requested a three-quarter view into a tactile miniature Sahyadri village at golden hour, with a waterfall, stone lane, terracotta cottages, a timber gate and an original adult Indian engineer waving on the right. The character description specified raised dark hair, blue reflective sunglasses, lavender botanical shirt, navy trousers and sneakers. The left meadow provides space for the introduction.

The directory prompt requested three adjacent illustrations of the gateway, a shuttered cottage and an inventor’s workshop. All share the valley’s warm miniature materials. The printed arrival art and interactive model are distinct interpretations. The opening image is not a screenshot of the live renderer.

## Replacement pipeline

Keep private reference photography in the ignored assets/references directory. Local character and imagery require owner approval before a public release. For a sculpted revision, build the model from approved reference in Blender, keep its origin between the feet, face local +Z and fit its neutral pose to approximately 2.2 scene units tall. Bake materials to a small atlas, export glTF binary with named motion clips, and inspect the exported textures for private material. Record creator, license, source and approval here. Only then place the approved derivative under src/assets. Keep the Character component boundary, reduced-motion pose and current DOM interaction equivalents. Benchmark the replacement on the same camera stops and a physical phone before adopting it.

Walking, sitting, thinking and celebration clips remain future art work. There is no skeletal production rig in this slice.
