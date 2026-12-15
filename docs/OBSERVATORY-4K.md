# Yggdrasil on a large display

## Try it in two minutes

Open the hub. Select **Sunlight**, then slide time until the Sun crosses the horizon at your chosen location. At polar latitudes it may stay above or below the horizon for the entire day. Look at the globe and consider why.

Select **Track ISS**. The dashed line follows the ground below the station. Notice how far it travels in a quarter-hour. Choose **Guided trips → A day in orbit** to find out what powers the station when Earth blocks the Sun.

Use **Explore** to search for another destination, including places absent from the five featured cards. Press **/** or **Ctrl K** to open the same directory. Close a landmark with **Back** to resume walking. In an immersive session the address bar continues to identify the starting page.

## Rendering and display

- Fullscreen needs a user gesture. Browsers can reserve Escape and system controls. If native fullscreen is unavailable the navigation collapses and the app uses the available viewport. An installed app can use the fullscreen manifest mode where supported.
- The hub, maps, games and landmark frames use the current viewport height. The controls fold into a single button. On supported stages **Hide panels** removes overlays and keeps the controls available. Long articles and workshop settings remain scrollable.
- The 4K option targets 8.29 million pixels on a 16∶9 stage, bounded by its aspect ratio and a 3× supersampling limit. CSS coordinates stay separate from drawing pixels. This keeps drag targets and simulations in the same place. A high-density native display can exceed the target. Diagrams render at the size of their panels. Genesis is intentionally pixel art.
- On a memory-limited device leave 4K off. A single 3840 × 2160 RGBA colour buffer needs about 32 MiB before depth, antialiasing, additional passes or textures. The games can disable glow to protect frame rate. A desktop setting cannot guarantee a particular frame rate. The hub has a lower-resolution software globe for browsers without WebGL. It uses the same camera, solar geometry and station coordinates. Other 3D destinations still require WebGL.
- The hub uses calculated sunlight and illustrative day, night and cloud textures. It does not show a live cloud photograph. Planet can display a dated VIIRS mosaic. The collector requests 4096 × 2048 and retries at 2048 × 1024. An older snapshot may still contain only the smaller image.
- The station position is an estimate from CelesTrak orbital elements and SGP4. The hub declines to track using elements over ten days old. The time slider changes the solar geometry and orbital calculation. The three summary readings keep the snapshot time.
- Studio uses the detail setting to request 3840 × 2160 at 24 fps from WebCodecs. Codec and device support vary. The fallback recorder captures the current canvas. It cannot guarantee a frame-exact 4K video.

## Reproduce the checks

From the repository root, install Python, Playwright, Pillow and Chromium. Use the optional environment variable `CHROMIUM_PATH` for an installed Chromium executable. Run the two browser scripts that default to port 8765 separately or give one a different `YGG_TEST_PORT`.

```sh
python -m pip install playwright pillow
python -m playwright install chromium
python collect.py
python tests/inventory.py
python tests/mosaic.py
python tests/smoke.py
python tests/visual.py
python tests/immersive.py
python tests/render.py /tmp/yggdrasil-4k
python tests/gallery.py /tmp/yggdrasil-4k /tmp/Yggdrasil-4K.zip
```

Pass page names after the destination directory to render a subset. The renderer uses a 3840 × 2160 Chromium viewport. It blocks external requests for repeatable local capture. It saves a single viewport per page, so longer pages have content below the capture. The renderer also visits the ten World Tree chambers, selects the satellite chase camera and skips to the last frame of Genesis. For the gallery, extract the ZIP and open index.html. Use the arrow keys or swipe to move through 57 stills. Press F for fullscreen. A forecast requiring Open-Meteo can show an offline message.

## Further experiments

| Idea | Interaction | Evidence to show |
|---|---|---|
| Two dawns | Pin a pair of locations. Guess which sees sunrise first, then move both clocks through the solstice. | Compute solar elevation for both places at the same UTC time. Show days without a crossing. |
| Cloud detective | Slide between the same region in two dated VIIRS mosaics and mark a moving cloud front. | Display acquisition times, cloud gaps and an estimated displacement range. Keep estimated winds separate from observations. |
| Midnight from orbit | Freeze a station pass and compare three views of the same instant from the ground, orbit and the Sun. | Use one set of orbital elements and show its age. Label horizon, eclipse and twilight separately. |
| Quake listening room | Blind-test two earthquake sequences by sound and predict which has more small events. | Reveal the magnitude scale, catalogue completeness threshold and the choice of sound mapping after the guess. |
| A walk through yesterday | Let a Midgard landmark replay its local archive beside the latest observation. Ask which changed most. | Use the World Tree’s daily records, mark missing days and make forecast values visually distinct. |
| Classroom remote | Let a teacher advance a trip from a keyboard or TV remote, then reveal an explanation on the projector. | Keep the activity local, use large targets and confirm focus order on an actual TV before release. |

For a release test, use a phone in both orientations, a tablet and a physical UHD display. Check readability at seating distance, return from a landmark, a pinch gesture, a network interruption and ten minutes of sustained frame time.
