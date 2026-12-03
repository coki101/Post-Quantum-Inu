# Art replacement — visual acceptance blocked

The approved reference shows a realistic orange/white Shiba Inu, sharply pointed ears, raised three-quarter profile, blue-white emissive eyes, black titanium armour with copper fasteners and cyan seams, violet cloth cape; the existing procedural rig is not an acceptable substitute. Do not iterate primitive geometry as if it were the final approved asset. Do not crop or use any pixels of either mockup.

## Independent production deliverables

| Asset | Original canvas | Composition |
|---|---|---|
| Hero desktop plate | 3840 × 2160 master, independently composed panoramic web variant | Copy zone left 8–36%, reactor center, large bust at 64–80%; controlled cinematic contrast |
| Hero mobile plate | 2160 × 3840 master, independently composed hero variant | Left title zone, bust on right, reactor visible, buy and contract unobstructed |
| Hero desktop and mobile films | Original animated 3D rig, seamless loop | Breathing, head motion, cape cloth, rotating reactor, moving energy and specular light; no UI painted into footage |
| Specimen portrait | 4096 × 4096 | Same character, three-quarter head, isolated background, scanner drawn by interface |
| Quantum warning | 3840 × 2160 | Reactor chamber, detailed architecture, purple plasma, people optional as fictional silhouettes |
| Experiment / anomaly / evolution / escape | Independent 3840 × 2160 scenes each | Different camera angles and narrative actions, same art direction |
| Community desktop/mobile | 3840 × 2160 and 2160 × 3840 masters | Back-facing character left, moon and rocky terrain, futuristic city right, text area centered |

Use a properly sculpted and rigged character, groomed fur, PBR armour, cloth simulation, HDR/area lighting, contact shadows, depth of field and optical bloom. Save the original source scene and master renders separately. Export web variants in WebP and optional muted seamless WebM video. No mockup crops, no downloaded generic avatar, no baked text or buttons. Confirm character identity and visual quality before deploying to main.

## Integration

1. Place independently authored web plates and films in `public/art/`. Existing card references can be replaced at their exact named paths with new authored assets.
2. Set `hero.desktop`, `hero.mobile`, and optional `hero.desktopVideo` and `hero.mobileVideo` in `public/config/art.json`. Use local filenames only. Choose `mode: cinematic` after the assets have been visually approved. Set `reviewStatus` truthfully.
3. Run `npm run build` (checks actual configured files), `npm test`, and `npm start`. The original HTML continues to render the interactive buy buttons, complete CA and live data. The video animates the character/reactor independently of a transparent WebGL particle layer. Reduced-motion mode uses the static plate; pause control also pauses video and WebGL. Without video, only the plate and particle effect are visible, not a fully animated character.
4. Capture actual desktop and phone browser renders against the supplied references, with WebGL enabled and disabled; check video playback, long CA, menu, chapters, purchase and news controls. Do not call the visual requirement complete based on build tests.

Current state: cinematic assets not supplied; `mode: live` preserves the old procedural rig until replacement. Production art generation is blocked in the current environment. No claim of photorealism.
