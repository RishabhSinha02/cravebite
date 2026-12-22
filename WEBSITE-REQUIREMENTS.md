# Crave Bite Waffle full rebuild checklist

## Scope

Build a new website from scratch. Astra may replace every part of the old implementation and choose any framework, file structure and deployment workflow. Save the original logo and food image before retiring legacy files. Use the existing site as a source of business information only.

## Current project

The live page structure in index.html consists of a sticky logo and Home link, one hero with five Google location links, and a contact footer. The other navigation entries and Zomato search are commented out. The Yummy template loads Bootstrap, AOS, GLightbox, Swiper, PureCounter and form validation. Several of these have no visible role on this page. The main image is a 9.3 MB transparent PNG containing three overlapping waffle photos. The original round logo is available.

## Required for launch

- [ ] Make the new site the default project, independent of the old template. Create a fresh visual system, responsive layouts and reusable components.
- [ ] Keep menu and outlet data easy to edit. Verify the production build and document setup, deployment and content updates.

- [ ] Keep the logo, brand name, five outlet URLs, contact details, hours, Instagram and Crave Bite India copyright. Use the exact values in [the Astra brief](ASTRA-PROMPT.md).
- [ ] Make directions reachable in two taps from the homepage. Keep the five locations easy to scan on a 320 px phone. Confirm each Google link opens the intended branch before launch.
- [ ] Give the page a distinctive visual identity using the badge colours, bold lettering, warm backgrounds and genuine close-up food photography.
- [ ] Build a responsive hero, four-stage 3D waffle feature, filterable Boisar menu, outlet directory and contact footer. Make each section directly reachable.
- [ ] Coordinate the hero entrance, scroll-linked 3D camera moves, chocolate line ending in a map pin and button feedback. Support reverse scrolling and immediate jumps to locations.
- [ ] Keep scrolling native. Use a simpler stacked sequence on phones and a static reading order for reduced motion. Ensure all essential content works without scripts.
- [ ] Optimize the hero for mobile, avoid blocking overlays, and load only the scripts the new design uses. Add page metadata and branded share imagery.
- [ ] Test keyboard and touch access, contrast, all contact links, mobile layouts and scroll performance against the acceptance targets in the brief.

## Responsive launch checks

- [ ] Validate every section from 320 to 2560 CSS px, including tablets, split-screen, short landscape windows and ultrawide desktops. Check intermediate widths and 200% text size for overlap, clipping and horizontal overflow.
- [ ] Test iOS Safari, Android Chrome and desktop Chrome, Safari, Firefox and Edge. Record viewport, device or emulation, and any untested combinations.
- [ ] Rotate mid-story and while filtering. Verify camera framing, captions, safe areas, browser bars, sticky navigation and preservation of the active category.
- [ ] Complete the journey from hero to menu to directions with touch and keyboard. Confirm scrolling and pinch zoom work over the canvas. Capture mobile, tablet and desktop layouts.

## 3D and motion acceptance checks

- [ ] Deliver an original 3D waffle with recessed pockets, baked crust, filling, lighting and shadows. Include the model or generator, materials and still renders.
- [ ] Show the macro camera move, opening sandwich, falling crumbs and chocolate pour. Reverse and scrub each shot without jumps or drifting particles.
- [ ] Confirm the chocolate ribbon meets the SVG line and location pin after menu filtering and resizing.
- [ ] Test “See inside”, motion preferences, low-power phones, slow connections, disabled WebGL and context loss. Keep menu and directions usable before the scene loads.
- [ ] Check the poster transition, download size, frame times, offscreen pause and quality scaling. Record actual results and desktop and mobile captures.

## Menu and outlet checks

- [ ] Include the 20 publicly listed Boisar selections and indicative prices in the [Astra brief](ASTRA-PROMPT.md). Group them into stick waffles, waffle sandwiches, waffle cakes and brownies. Keep the price disclaimer visible.
- [ ] Check category filtering with keyboard, touch, reduced motion and JavaScript disabled. All items must remain readable without scripts.
- [ ] Confirm the current price list, including the similarly named fusion waffles. Keep other outlets independent of Boisar pricing.
- [ ] Check Palghar and Virar landmarks against the actual pins before publishing them. Keep official contact details where directory information conflicts. See the brief for sources.

## Inputs for later additions

A complete menu for each shop needs current branch data and matching photos. Online ordering needs working outlet-specific links. Additional store details need verified addresses and hours. The initial redesign can ship without these features.

## Astra handoff

Paste [ASTRA-PROMPT.md](ASTRA-PROMPT.md) into Astra. Attach the project if supported. For a standalone build, supply assets/img/logo.png and assets/img/hero-img.png. Separate high-resolution food photos would allow tighter crops and independent product animation.
