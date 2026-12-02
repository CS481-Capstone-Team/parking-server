# parking-server
Backend API for managing parking occupancy data and availability.

Plain JavaScript with Express. Data is kept in memory and saved to one JSON file. Sensors push their data to the server over WiFi. The webapp polls it.

## Run

Needs [Node.js](https://nodejs.org) 22.13 or newer.

In a terminal, in the `parking-server` folder:

```
npm install
npm start
```

Server runs at http://localhost:3000.

`npm install` is only needed the first time.

To send fake sensor data without a real sensor, in a second terminal:

```
node fake-sensor.js
```

To reset all data, stop the server and delete `data/database.json`.

## Debugging with a Pico over USB

No WiFi needed. The Pico prints its data over USB, and `parking-sensor/tools/bridge.py` posts it to this server on the same laptop.

1. Plug the Pico into the laptop.
2. Install mpremote once: `pip install mpremote`
3. Start this server: `npm start`
4. Close MicroPico's terminal in VS Code. Only one program can use the Pico's port.
5. Keep magnets and metal away from the sensors. They calibrate at boot.
6. In a second terminal, in the `parking-sensor` folder:
   ```
   python tools/bridge.py
   ```
7. `Ctrl+C` stops the Pico and the bridge.

Every 5 seconds the bridge prints `bridge: posted 200`, and the server prints the events it got, with a time for each:

```
Received events: [
  {
    sensorId: 'sensor-1',
    timestamp: '2026-12-01T19:17:02.589Z',
    direction: 'AB',
    speed: 0.45
  }
]
```

`Received events: []` means no car passed since the last one.

If the bridge prints `post failed`, the server is not running.

## Folder structure (tentative)

```
parking-server/
  server.js                   Starts the server.
  routes/
    webapp.js                 Host and Guest routes. Same as parking-webapp/mocks/handlers.js.
    sensor.js                 Sensor route: POST /api/sensor-data.
  database.js                 Loads and saves data/database.json. Pool count and shared helpers.
  fake-sensor.js              Sends fake sensor data, for testing without a real sensor.
  data/
    demo-data.js              Starting data: establishments, sensors, and pools. Fills database.json on first run.
    database.json             All saved data. Made on first run. Not in git.
  package.json                Scripts and dependencies.
```

## How it fits together

- Sensors send their events and battery to `POST /api/sensor-data` every few seconds.
- The webapp calls the Host and Guest routes, and polls them to stay up to date.
- Every route reads and changes the data in memory. After each change the whole thing is written to `data/database.json`.
- One process does it all. No accounts: every Host request is treated as establishment `est-1`.

# Server Requirements

Server requirements for the Capstone 1 demonstration on December 2, 2026. Small scope: just enough to show the system roughly works. Everything runs on one laptop. Sensors push their data to it over WiFi.

| ID | Requirement |
| --- | --- |
| S-01 | **Receive sensor data:** `POST /api/sensor-data`, body `{ sensorId, battery, events: [{ ageMs, direction, speed }] }`. `ageMs` is how long ago the car passed, since the sensor has no clock; the server turns it into a timestamp. `direction` is `AB` (sensor A triggered first) or `BA`. Save the events and battery, and set `lastSeen` to now. Unknown sensor returns 404, bad body returns 400. Empty `events` is just a heartbeat. |
| S-02 | **Sensor online status:** online if `lastSeen` is within the last 15 seconds, offline otherwise. |
| S-03 | **Hard-coded data:** one Host (establishment `est-1`, BellevueCollege), its 2 sensors (`sensor-1`, `sensor-2`), and a few other establishments for Guest search. No accounts, no sign-in. |
| S-04 | **Keep data:** save all data to one JSON file, so nothing is lost on restart. |
| S-05 | **Host routes:** `GET /api/sensors`, `GET /api/events`, `GET /api/pools`, `POST /api/pools`, `PATCH /api/pools/:id`, `POST /api/pools/:id/count`. Same shapes and checks as the webapp mocks (`parking-webapp/mocks/handlers.js`). |
| S-06 | **Guest routes:** `GET /api/establishments?name=`, `GET /api/establishments/:id/pools`. Same shapes as the webapp mocks. |
| S-07 | **Pool count:** `resetCount` + "in" events − "out" events, counting only events after `resetAt`. Pool sensors are `{ sensorId, flipped }`: `AB` counts as in and `BA` as out, the other way round if `flipped`. A pool needs at least one sensor. |
| S-08 | **Errors:** `{ error: "message" }` with status 400 or 404, like the mocks. |
