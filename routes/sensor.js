// Sensor routes. Sensors push their data here, directly or through parking-sensor/tools/bridge.py.

import { Router } from "express";

export const sensorRouter = Router();

// S-01: a sensor sends its battery and new events. Body: { sensorId, battery, events: [{ ageMs, direction, speed }] }
// No events means the sensor is just saying it is alive.
sensorRouter.post("/api/sensor-data", (req, res) => {
  const { events = [] } = req.body ?? {};

  // The sensor has no clock, so ageMs (how long ago the pass happened) is turned into a time here.
  const now = Date.now();
  const received = events.map(({ ageMs, direction, speed }) => ({
    timestamp: new Date(now - ageMs).toISOString(),
    direction,
    speed,
  }));

  console.log("Received events:", received);

  res.json({ ok: true });
});
