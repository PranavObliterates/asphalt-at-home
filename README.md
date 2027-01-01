# Sunset Rush 3D

A WebGL 2 highway racing game for modern mobile and desktop browsers. Choose from 24 unlocked fictional cars, three camera views and 12 starting environments. The models use procedural geometry, reflective paint, rotating steel wheels and different combinations of bodywork and handling.

## Play

Download the ZIP, extract it and open **index.html** with the assets and src folders beside it. Alternatively run `python3 -m http.server 8000` in this directory and open http://localhost:8000. No external downloads or build tools are needed to play. For the best frame rate use a hardware-accelerated browser with WebGL 2. If WebGL 2 is unavailable the game uses a lower-resolution software renderer with reduced draw distance, simplified reflections and less detail on distant traffic. It can be substantially slower.

Drag across the scene to orbit the car. Use **Garage** to compare models, **the flag** to change mode or starting location and **the portrait** to customize an adult driver. The speaker opens the music and effects mixer. The game stores records and preferences locally when your browser allows it.

| Mode | Objective |
| --- | --- |
| Endless | Dodge traffic, collect overtakes and beat your distance record. |
| Sprint | Race five rivals to the finish line 5 km away. |
| Cruise | Drive indefinitely without traffic or a timer. |

Endless and Cruise progress to a new environment every 2.2 km. Close passes replenish nitro. Use Pause → End drive for a summary.

## Drivers

Select the portrait on the home screen to choose Nia Vega or Roman Vale. Each adult driver has a different face, build and standing pose. Drag the 3D preview to turn, or use the arrows on its edges. Switch between **Full body**, **Torso** and **Face** for a closer view.

In **Wardrobe**, select Nia's current outfit to open the illustrated gallery. Her 18 outfits include the satin **Camisole** and **Snowman**, a long-sleeved white mini dress. In **Appearance**, open the hairstyle gallery for 11 styles including **Half-up** and **Twin braids**. Choose one of six lip colours to see a close-up. Use the side arrows to cycle through styles, or navigate the gallery with the arrow keys, Enter and Esc.

Roman keeps his original 16 outfits and nine hairstyles. Both drivers have twelve hair colours and six skin tones. Each driver remembers a fabric and trim combination for every outfit in this browser. A previous single-driver save transfers to the corresponding driver. Changes apply to the selection screen, garage portrait and drive results. The driving cameras remain focused on the car and the road.

The characters use stylized procedural meshes. Hair and loose skirts sway in the shader, with small idle movements for breathing, blinking and turning the head.

## Mobile

Open the game in your mobile browser. Portrait and landscape layouts support simultaneous touch inputs. Automatic acceleration starts enabled on touch devices. The **Auto** button switches to manual throttle. The camera button cycles through chase, far chase and hood views. Rendering resolution is capped and decreases under sustained load. Fullscreen availability and media volume control depend on the browser.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Accelerate | W / Up | Right pedal |
| Brake | S / Down | Wide pedal |
| Steer | A D / Left Right | Direction arrows |
| Nitro | Space / Shift | Lightning bolt |
| Camera | C | Camera |
| Auto acceleration | F | Auto |
| Pause | P / Esc | Pause |
| Mute | M | Speaker → Mute all |

## Project layout

- `src/engine.js` implements the WebGL pipeline, mesh builder and shaders. `src/software.js` provides the CPU fallback.
- `src/cars.js`, `src/driver.js` and `src/road.js` generate the models, driver outfits and streamed road segments.
- `src/simulation.js` advances the race at 120 fixed simulation steps per second.
- `src/game.js`, `src/ui.js` and `src/style.css` handle input, menus, saves and device layout.
- `src/audio.js` mixes two original Sound-generated instrumentals and a processed motor sample in `assets/audio` with Web Audio effects.

Run `node --test tests/*.test.cjs` on Node 20+ to check the simulation, geometry and camera inputs. These tests do not measure performance on hardware.

GitHub Pages uses the root of the separate `gh-pages` branch. It contains only the runtime files and a .nojekyll marker. Update that branch after changing the game on main.
