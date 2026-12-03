# Artwork and character motion

The active artwork lives in `public/art/cinematic/`. The laboratory, reactor, four chapter illustrations, community panorama and brand icon were generated for this site. The hero, dossier and social preview use the same transparent character artwork. The supplied mockup was used as a visual reference.

## Hero

The default `performance` configuration in `public/config/art.json` selects separate responsive laboratory plates and a transparent figure. The HTML includes the same sources so the artwork is visible before JavaScript starts. `public/js/survivor-performance.js` animates the figure on a 2D canvas. Its pose controller schedules blinks, ear flicks and shifts of the head independently. Two passes deform the neck, chest and cape. The eye coordinates are relative to the original character artwork and should be updated if its pose changes.

The pause button freezes the current pose. Reduced-motion mode starts with a still frame, and the renderer suspends its frame loop when the character is off screen or the tab is hidden. Browsers without Canvas 2D retain the transparent character image. The previous `live` procedural scene and the optional `cinematic` video mode remain available through the art configuration.

## Assets and validation

The procedural export command produces the earlier WebGL artwork. The web-optimized illustrations in the cinematic directory are independent assets. Run `npm run build` to validate script syntax, referenced artwork and configuration. Run `npm test` to check the pose controller, the existing scene, server and domain logic.
