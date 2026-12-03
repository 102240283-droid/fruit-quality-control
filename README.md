# Fruit Quality Control System

IoT for Beginners – assignment 18 *Build a fruit quality detector* (lesson "Trigger fruit quality detection from a sensor").

Full prototype: **distance sensor -> cloud command -> camera -> AI on the edge device -> cloud storage -> LED**.
It reuses the Teachable Machine model and the decision rules of assignment 16 (repo `fruit-quality-detector`).

## Repository structure

```
src/index.html     The IoT device: virtual distance sensor, camera, Teachable Machine model (TensorFlow.js),
                   LED, device log and the results read back from cloud storage
api/proximity.js   POST {"distance": mm} -> {"command": "CAPTURE" | "NONE"}  (CAPTURE if distance < PROXIMITY_MM)
api/fruit.js       POST {"predictions": [...], "distance": mm} -> state + LED command, saves the result in storage
api/results.js     GET  -> last results read back from cloud storage (?count=10)
api/_storage.js    Upstash Redis through its REST API (list "fruit-results", newest first, max 200)
vercel.json        Serves the static page from src/
```

## Flow

1. The device page has a **virtual distance sensor** (slider, millimetres). Each reading is sent to `/api/proximity`.
2. When a fruit arrives (`NONE` -> `CAPTURE`), the device captures an image and classifies it **on the device**
   with the Teachable Machine model = AI on the edge. A fruit that stays in front of the sensor is not classified again.
3. The predictions go to `/api/fruit`, which returns the LED command and stores the result in **Upstash Redis**.
4. The page switches the LED and reads the stored results back from `/api/results`.

| Top prediction | State | Command |
|---|---|---|
| `unripe`, probability >= 0.7 | unripe | `LED_ON` |
| `ripe`, probability >= 0.7 | ripe | `LED_OFF` |
| `background`, probability >= 0.7 | no fruit | `LED_OFF` |
| any class, probability < 0.7 | uncertain | `LED_BLINK` |

## Deploy

1. Push this repository to GitHub.
2. vercel.com → **Add New → Project** → import the repo. Framework Preset: **Other**, Output Directory: `src`.
3. Environment Variables: `TM_MODEL_URL` = Teachable Machine model link (with `/` at the end).
4. Project → **Storage** → create / connect an **Upstash Redis** database (free). This adds `KV_REST_API_URL` and
   `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
5. **Redeploy**, open the project link and allow the camera.

Optional: `FRUIT_THRESHOLD` (default 0.7), `PROXIMITY_MM` (default 100).
