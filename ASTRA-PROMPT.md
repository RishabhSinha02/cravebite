# Rebuild the entire Crave Bite Waffle website from scratch

Act as a creative director, 3D food artist, motion designer and frontend engineer. Build a complete, production-ready website for **Crave Bite Waffle**, a dessert brand with five outlets in Maharashtra. Start with a blank canvas. Deliver the working site, including all responsive layouts, interactions and animations.

## Fully responsive design is required for launch

Design mobile-first. Deliver the entire experience in phone, tablet and desktop browsers, including portrait, landscape, split-screen and resizable windows. Keep every menu item, price, contact method, outlet link and story beat accessible across sizes. Adapt the composition continuously using fluid sizing and content-driven breakpoints. Use these widths as starting points.

| Available width | Layout and interaction |
| --- | --- |
| 320–599 CSS px | Compact badge, outlet button and menu toggle. Stack headline, actions and portrait-framed waffle. Wrap buttons and filters, keep prices beside wrapping names, and stack outlet details within each tappable row. |
| 600–1023 CSS px | Give the waffle its own crop in portrait. In landscape, place copy beside the scene if both fit. Switch the menu to two columns only when the longest names and prices fit comfortably. Keep controls touch-friendly. |
| 1024 CSS px and up | Use the cinematic composition, expanded navigation and two-column menu where space permits. On ultrawide screens, centre the text and controls within a readable maximum width while extending the background to the edges. |

- On short landscape screens, let the header scroll away if needed and disable pinning whenever the scene and captions cannot fit. Use safe-area padding and account for collapsing browser bars. Allow content to grow beyond the viewport.
- Reframe the 3D camera and poster for each aspect ratio. On rotation or resize, update the canvas, camera projection, scroll positions and SVG path together. Preserve the current story beat and selected menu category. Ensure captions and controls remain unobstructed.
- Support taps, keyboard and mouse. Every hover action must have a touch and keyboard equivalent. Preserve pinch zoom and native vertical scrolling over the canvas. At 200% text size and down to 320 CSS px, require readable content without horizontal page scrolling, clipped controls or overlapping text.

## Freedom to rebuild

You may replace the entire existing website, including its framework, templates, styling, scripts, directory structure and build setup. Use the old project only to recover the brand identity, food photography and business information. Copy the original badge and food image into the new project before removing obsolete files. Leave the finished site as the default project at the repository root, with no dependency on the old BootstrapMade Yummy template.

Choose the framework that best supports this design. Three.js with TypeScript, custom CSS and GSAP ScrollTrigger inside Astro or React is a suggested starting point. You have full freedom to use another stack and deployment model. Render essential content as HTML so visitors can read the menu and get directions while animation code loads.

Design one continuous journey from the first impression to the outlet directory. Give the menu and locations direct links so returning visitors can skip the story. Create a new visual system for typography, colour, spacing, image crops, motion and controls. Replace the old equal-width text and image columns with an edge-to-edge composition where the food overlaps oversized lettering without obscuring it. Let the 3D waffle break through a diagonal waffle-grid border into the next section.

## The problem to solve

The current BootstrapMade Yummy page puts five location links in one row beside a single food collage. The best details of the food are easy to miss, and choosing an outlet is awkward on small screens. Make someone crave a waffle in the first few seconds and let them get directions in two taps from the top of the page. They must be able to skip the entire animated story.

## Creative direction

Build the website around **“Follow the drizzle.”** Use one thin, hand-drawn chocolate line that winds around the hero, leads the eye through close-ups of the waffles and finishes as the outline of a location pin beside the outlet heading. Keep it behind the content and out of the text. Make the food the largest object in each scene.

Use the original round badge from `assets/img/logo.png` unchanged. Borrow its tilted lettering and waffle lattice for small graphic details. Use warm vanilla #FFF7E6 for the paper, near-black #19120F for type, cocoa #442319 for the dark section, toasted gold #F2A638 for highlights and badge yellow #FFF200 for primary buttons with dark text. Reserve the logo red for tiny accents. Pair a chunky, condensed display face such as Anton with a clean sans such as Inter. Use fluid type, generous margins, close crops and asymmetric compositions. Avoid repetitive cards, glass effects and generic restaurant stock imagery.

## Signature experience — Follow the drizzle in 3D

Create a futuristic interactive food commercial that visitors direct by scrolling. Make the first frame striking enough to use as a campaign poster. A huge golden waffle hangs just above a vanilla surface, its grid casting a long diagonal shadow. A bead of chocolate is about to spill over the closest corner. The next scroll reveals the scale of that tiny drop. Use precise camera moves, tactile surfaces and dramatic light to create the futuristic feel. Avoid sci-fi dashboards, neon overlays and unrelated particle effects.

**Build a real 3D scene for capable devices.** Three.js, React Three Fiber or an equivalent renderer is welcome. Supply an original model as an optimized GLB or generate it procedurally in code. If no model is available, construct a rounded slab with tapered square recesses, bevelled ridges and an irregular baked rim. Use the supplied food photo for proportion and colour reference. Model the underside and filling so the side view holds up. Never stretch a flat photograph across a rotating plane.

**Art direction.** Toast the raised edges more deeply than the pockets. Vary roughness across the crust, use subtle pore normals and give the broken edge a few irregular crumbs. Chocolate should have rounded edges, warm reflections and a broad moving highlight. Use a soft amber key, cool edge light and grounding shadows. Keep focus on the nearest crisp edge. Keep typography sharp in the DOM, outside the effects pass.

### Storyboard for one continuous scroll

Bind the following percentages to the waffle feature alone. Use one camera and a shared progress value. Make each pose work as a still image, including when someone scrolls backwards or jumps directly into the page.

| Progress | Direction |
| --- | --- |
| 0–22% · Golden edges | Start from the hero pose. Move the camera low across the ridges until one pocket fills the frame. Light grazes the pores and reveals the toasted rim. Let the last ridge wipe across the frame to hide the camera change. |
| 22–48% · Inside the bite | Pull back to a side view. Separate the two waffle halves just enough to reveal the filling. Thin chocolate strands stretch, narrow and break as the upper half lifts. Keep small beads attached to both surfaces. |
| 48–76% · Cookie crunch | Follow a handful of cookie fragments falling onto the filling. Give each a different spin and one short bounce. Fine crumbs settle first on contact. Close the sandwich with a slight compression of the filling and ease the camera back overhead. |
| 76–100% · Follow the drizzle | A ribbon of chocolate crosses the grid, pools in two pockets and runs over the lip. Match the last drop to the start of an SVG stroke in screen space. Carry that line along the menu margin to form the map pin at Locations. End the 3D scene here and release the sticky stage. |

**Simulation details.** Bake droplet and strand deformation into mesh animation or drive a tapered tube along a surface-aware curve with animated thickness. Keep deposits where the stream has already passed. For crumbs, precompute seeded ballistic paths with collision heights, damping and final resting poses. Sample all effects by scroll progress so reversing, skipping and revisiting produce the same frame. Avoid running a fluid solver on every device.

**Interaction.** On fine pointers, let the idle hero respond to movement with a damped tilt of at most 4 degrees. Return to centre on exit and blend out as scrolling starts. Add a small “See inside” button that takes visitors directly to the opened sandwich pose with a matching caption. Support keyboard activation and a static cutaway on reduced motion. Keep the canvas decorative and transparent to touch and wheel input. Give menu category changes a small waffle-grid wipe confined to the active underline. Recalculate the line endpoint after filtering so it always meets the location pin.

### Rendering and graceful fallback

- Start with a responsive poster rendered from the same camera and lighting as the hero. Reserve the final layout immediately. Load the renderer and compressed assets after critical content. Swap only once a complete frame matching the current scroll position is ready. Avoid a loading gate or a flash of blank canvas.
- Use one canvas, instanced crumbs, compressed textures and baked lighting where possible. Start with a pixel ratio cap of 1.5. Aim for under 3 MB of additional compressed scene assets. Reduce resolution, shadow cost and crumb count if frame times deteriorate. Render on demand and pause offscreen or in a hidden tab. Dispose of resources on teardown.
- On capable phones, use a simplified model and shorter moves with normal vertical scrolling. For reduced motion, data saving, weak hardware, unavailable WebGL or failed assets, show a sequence of matching still renders with the same captions. Skip the heavy download when the fallback is known in advance. Recover gracefully from WebGL context loss. Provide a persistent “Reduce motion” control that respects the system preference on first visit.
- Deliver the model or generation code, materials, animation data, fallback renders and asset credits. Capture the hero, cutaway and final drizzle on desktop and mobile. Verify the same poses on reverse scroll, after resizing and after jumping from the menu. Report which effects actually run in real time, which are baked and which fall back to stills.

## Page and motion sequence

1. **Sticky header.** Link the badge to Home. Include The Waffles, Menu, Locations and Contact. Keep a prominent “Find an outlet” link to #locations visible on mobile. Compact the header subtly after scrolling. Offset anchor targets so headings remain visible. Use an accessible mobile disclosure with Escape and focus handling.
2. **Hero.** Set “Crave Bite Waffle” above the two-line headline “Hot. Crisp. / Made to crave.” Follow with “Handcrafted waffles, served hot and crisp.” Place “Find an outlet” first and “Explore the menu” linking to #menu second. On wide screens, set the type across the canvas and layer the waffle into the open space beside the shorter first line. On phones, show the headline and primary action before the image. Keep the primary action usable immediately. Reveal the headline line by line over 550 ms with an 80 ms stagger. Keep the hero pose stable during the poster-to-3D transition.
3. **The Waffles.** Run the storyboard above in a sticky stage beside naturally scrolling captions on spacious screens. Shift from cream to cocoa behind the cutaway, then return to cream at the menu. Keep the caption positions clear of the action.
4. **Mobile choreography.** Stack the story beats in reading order. On capable devices, reuse one canvas for the active scene with short scroll-linked motion and stills for the other beats. Avoid scroll snapping, forced horizontal gestures and long pinned sections.
5. **Menu and shop story.** Between the waffle feature and the location pin, add #menu. Introduce it with “From Boisar to Virar, find your next waffle at one of our five Maharashtra outlets. Try a stick waffle for a quick bite, pick a filled waffle sandwich or share a chocolate waffle cake.” Set the menu on a warm cream background with a small chocolate swirl beside the heading. Follow the menu content and behaviour below.
6. **Locations.** Return to cream with “Where’s your next bite?” and five full-width, easy-to-scan outlet rows. Each row is one direct link with town name, “Get directions” and a direction arrow. On hover or keyboard focus, fill the row with warm gold and shift the arrow 4 px over 180 ms. Give taps immediate feedback. Show all five links at once without filters or a carousel. They must work on arrival, even when someone jumps directly from the header.
7. **Contact and footer.** Close with “Get in touch”, clickable phone and email, the Boisar address, listed hours, Instagram and the copyright. Use a dark background and a subtle cropped waffle pattern. Include a keyboard-accessible back-to-top link.

## Menu content and behaviour

Use the heading **“A taste of Boisar”**. Show “Selected items from our Boisar menu. Prices are approximate and may vary by outlet. Check with the shop for today’s selection.” Keep this note visible while filtering. This is a selection from a public menu dated 11 October 2026. Keep names and prices editable together. Never imply these prices apply to all five shops.

| Category | Item | Approx. price |
| --- | --- | ---: |
| Stick waffles | Almond Stick Waffle | ₹99 |
| Stick waffles | Dark and Milk Fusion Stick Waffle | ₹70 |
| Stick waffles | Dark and White Fusion Stick Waffle | ₹70 |
| Stick waffles | Hot Choco Blast Waffle | ₹119 |
| Stick waffles | Kiki Cookies Stick Waffle | ₹80 |
| Stick waffles | Lotus Biscoff Stick Waffle | ₹99 |
| Stick waffles | Milk and Dark Fusion Stick Waffle | ₹80 |
| Stick waffles | Milk and White Fusion Stick Waffle | ₹80 |
| Waffle sandwiches | Brownie Fusion Sandwich | ₹160 |
| Waffle sandwiches | Dark and White Sandwich | ₹120 |
| Waffle sandwiches | Milky Way Sandwich | ₹110 |
| Waffle sandwiches | Naughty Nutella Sandwich | ₹160 |
| Waffle sandwiches | Triple Chocolate Sandwich | ₹130 |
| Waffle cakes | Chocolate Waffle Cake | ₹320 |
| Brownies | Almond Chocolate Brownie | ₹90 |
| Brownies | Biscoff Brownie | ₹110 |
| Brownies | Dark and Milk Brownie | ₹70 |
| Brownies | Dark Brownie | ₹60 |
| Brownies | Milk Brownie | ₹69 |
| Brownies | Triple Chocolate Brownie | ₹80 |

Use an “All” button plus one toggle per category, wrapping on mobile. Keep one active at a time with aria-pressed. Default to All. Show category headings, left-aligned item names and right-aligned rupee prices. Use two columns on desktop and one on phones. Fade the new results in over 180 ms without moving focus or forcing scroll. Show the full selection without JavaScript. End with “Ask about today’s menu” linked to the official phone. Keep directions accessible throughout.

Give three items short flavour notes to help customers choose.

- Kiki Cookies Stick Waffle — Cookie filling with a crunchy Oreo crumb finish.
- Milky Way Sandwich — Milk chocolate and caramel between crisp waffle layers.
- Biscoff Brownie — Dark chocolate with Biscoff spread and biscuit crunch.

Use the original collage as a modelling reference and for optional editorial crops. Avoid assigning photos to specific products without a confirmed match. Pancakes and ice cream appear in public shop descriptions. Keep them out of the priced menu until individual items are confirmed.

## Exact business content

Preserve these existing destinations, including capitalization. Use descriptive accessible link names such as “Get directions to Crave Bite Waffle in Virar”.

| Outlet | Directions |
| --- | --- |
| Boisar | https://g.co/kgs/6qCtTWa |
| Palghar | https://g.co/kgs/StVqndc |
| Virar | https://share.google/WYyRDOh6OEx6aHiTv |
| Chinchani | https://share.google/JE43Gy7rks5hvmlJ1 |
| Chitralaya | https://share.google/Kel1K2tKLmJ5Lzpwg |

- Boisar address only — Opposite Crave Bite Burger, Yashwant Srushti, Boisar, Maharashtra 401504
- Listed hours — Daily, 1 PM–11 PM. Display once in the footer. Individual outlet schedules are unconfirmed.
- Phone — +91 7758042611 (`tel:+917758042611`)
- Email — cravebite.in@gmail.com (`mailto:cravebite.in@gmail.com`)
- Instagram — https://www.instagram.com/cravebitewaffle/
- Copyright — © Crave Bite India. All rights reserved.

For Palghar and Virar, use the following directory landmarks in the design preview. Keep these fields optional and confirm against the map pins before publication. For Chinchani and Chitralaya, use the existing town names and directions only.

- Palghar West — Shop 19, Ganapati Enclave, Tembhode Road.
- Virar West — Shop 13, Diamond Tower, near Vijay Sales, Tirupati Nagar Phase II.

Do not invent prices, reviews, product names, ingredients, offers, delivery links, social accounts or additional addresses. The commented Zomato search is inactive. Omit ordering until a verified ordering destination is supplied. Exclude all sample restaurant content from the legacy template.

## Implementation and quality requirements

- Build reusable components for navigation, the 3D sequence, menu filters, outlet rows and footer. Store menu selections and outlet details in structured data, separate from animation code. Preserve applicable notices for any reused assets.
- The original 2883 × 2409 transparent PNG is about 9.3 MB. For any published crops and the 3D poster, export responsive WebP or AVIF versions, explicit dimensions, srcset and sizes. Aim for a mobile hero under 300 KB. Prioritize the hero and lazy-load below-fold detail assets. Use intentional crops of the real photo. It is one flattened composition with overlaps, so avoid exposing cut edges or faking independent floating pieces. If assets are unavailable, flag them clearly for handoff.
- Use CSS transitions and IntersectionObserver for simple reveals. Drive the signature sequence with one scroll timeline, using GSAP ScrollTrigger if needed. Avoid stacking AOS and other animation engines on the same elements. Animate transforms and opacity, keep SVG paths simple, and avoid layout reads on every scroll event. Recalculate positions on resize and font load. Clean up timelines when switching breakpoints.
- Preserve native scrolling, anchor navigation and browser history. Keep all content and directions usable if JavaScript fails. Under prefers-reduced-motion, remove smooth scrolling, pinning, parallax, drawing and entrance effects. Render the final content in normal flow.
- Use semantic landmarks, one H1, meaningful alt text, decorative SVGs hidden from assistive technology, visible keyboard focus, at least 44 × 44 px touch targets and WCAG AA contrast. Set a descriptive title, meta description, branded favicon and social preview using the real brand assets.
- Test at 320, 360, 390, 430, 768, 1024, 1366, 1440, 1920 and 2560 CSS px and resize continuously between widths. Cover iOS Safari, Android Chrome, and desktop Chrome, Safari, Firefox and Edge. Rotate phones and tablets mid-animation, open the mobile menu, filter products and follow an outlet link. Include a short landscape viewport such as 844 × 390. Document browser, viewport, real device or emulation, and pass, fail or untested status. Check rapid reverse scrolling, direct #locations loads, resizing, keyboard navigation, reduced motion and disabled JavaScript. Verify every destination and report any unverified redirects. Check for clipping, layout shifts, console errors and animation stutter on a mid-range phone.
- Target 60 fps on a 60 Hz screen, LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms. Report measured results separately from targets. Simplify decorative motion first if performance falls short.

Deliver the full project with optimized assets, dependency manifest and lockfile where applicable. Include a README with exact setup, development, build, preview and deployment steps and instructions for editing menu prices and outlets. Run a clean production build and test the built site. Report results, stack choice, and any missing inputs. Keep the site usable and visually complete without waiting for extra menu data.


## Research notes for the builder only

Keep these notes off the public page. Sources checked 23 December 2026.

- [Crave Bite Waffle](https://www.cravebite.in/) supplies the five locations, directions links, main contact, hours and Boisar address. Google Maps redirects could not be independently checked. Retain the official details over conflicting directory phone numbers, postcodes and opening times.
- [IndiaRestros Boisar menu](https://indiarestros.com/r/crave-bite-waffle-best-waffles-in-boisar-stick-waffle-sandwi-jgvk6yzpaf) supplies the 20 visible selections above. The directory lists 51 items in total. Confirm current prices before presenting them as final. Check the two similarly named dark/milk fusion options separately.
- [Swiggy Palghar](https://www.swiggy.com/city/mumbai/crave-bite-waffle-palghar-rest1028443) supplies the Palghar landmark. [Swiggy Boisar](https://www.swiggy.com/city/mumbai/crave-bite-waffle-boisar-rest1040187) also has an outlet listing. Live delivery eligibility was not verified.
- [Mumbai96 Virar West](https://mumbai96.com/virar-west/sweet-shops/crave-bite-waffle) lists the Virar landmark and dessert categories. Avoid publishing ratings, dietary guarantees or review counts from directories.
