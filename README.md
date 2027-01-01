# Sunset Rush

An offline pixel-art racing game for desktop and mobile browsers. All 24 cars, 12 environments and both adult driver avatars are available immediately.

## Play

Download the repository ZIP, extract it and open **index.html** in a modern browser. Keep the folders together. No accounts, package installation, external fonts or network requests are needed. For a local server, run `python3 -m http.server 8000` from this directory and visit http://localhost:8000.

- **Drive** starts the selected mode. Hold W or Up to accelerate.
- The **flag** opens mode and location selection. Endless and Cruise change scenery every 2.2 km. Sprint stays in the chosen location.
- The **garage** shows eight cars per page. Use the arrows to switch pages. All cars have steel rims. Cars share an arcade chassis with different body details, top speeds, acceleration and handling.
- The **portrait** opens the driver studio. Change clothing, colors, hairstyle, and skin tone. Hair and clothing motion is stylized. The driver appears in the studio, desktop HUD and results.
- The **speaker** controls the radio, music volume, engine and effects. Music begins when you start driving.

| Mode | Objective |
| --- | --- |
| Endless | Pass traffic, build your distance record and earn nitro for close passes. |
| Sprint | Beat five computer drivers over 5 km. The clock starts after the countdown. |
| Cruise | Drive without traffic, opponents or a finish line. |

| Action | Keyboard |
| --- | --- |
| Accelerate / brake | W / S or Up / Down |
| Steer | A / D or Left / Right |
| Nitro | Shift or Space |
| Pause | Esc or P |
| Mute | M |

Touchscreens have steering arrows, a boost button and pedals. Use Pause → End drive to view results. Records and preferences stay in this browser when local storage is available. File URL storage and fullscreen support vary across browsers.

## Development

- `src/game.js` manages menus, input, local saves and the frame loop.
- `src/simulation.js` advances the race in fixed time steps.
- `src/art.js`, `src/cars.js`, `src/road.js` and `src/driver.js` draw the scene and sprites on Canvas 2D.
- `src/style.css` provides the responsive interface. `assets/fonts` contains the custom bitmap font.
- `src/audio.js` mixes two original Sound-generated instrumentals and a processed engine loop from `assets/audio` with real-time Web Audio effects.

Run `node --test tests/*.test.cjs` with Node 20 or later for the simulation and asset checks. The game itself requires no build step. All vehicle names and artwork are fictional.
