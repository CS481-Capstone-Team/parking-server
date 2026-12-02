// Sensor routes. Sensors push their data here, directly or through parking-sensor/tools/bridge.py.

import { Router } from "express";
import { getSensor, addEvents } from "../database.js";

export const sensorRouter = Router();

// Sends back an error, e.g. { error: "Sensor not found." }
function error(res, status, message) {
  res.status(status).json({ error: message });
}

// Checks the events list. Returns an error message, or null if it is fine.
function checkEvents(events) {
  if (!Array.isArray(events)) {
    return "events must be a list.";
  }
  for (const { ageMs, direction, speed } of events) {
    if (typeof ageMs !== "number" || ageMs < 0) {
      return "ageMs must be a number of at least 0.";
    }
    if (direction !== "in" && direction !== "out") {
      return 'direction must be "in" or "out".';
    }
    if (typeof speed !== "number") {
      return "speed must be a number.";
    }
  }
  return null;
}

// S-01: a sensor sends its battery and new events. Body: { sensorId, battery, events: [{ ageMs, direction, speed }] }
// No events means the sensor is just saying it is alive.
sensorRouter.post("/api/sensor-data", (req, res) => {
  const { sensorId, battery, events = [] } = req.body ?? {};

  const sensor = getSensor(sensorId);
  if (!sensor) {
    return error(res, 404, "Sensor not found.");
  }
  if (typeof battery !== "number") {
    return error(res, 400, "battery must be a number.");
  }
  const problem = checkEvents(events);
  if (problem) {
    return error(res, 400, problem);
  }

  // The sensor has no clock, so ageMs (how long ago the pass happened) is turned into a time here.
  const now = Date.now();
  const received = events.map(({ ageMs, direction, speed }) => ({
    sensorId,
    timestamp: new Date(now - ageMs).toISOString(),
    direction,
    speed,
  }));

  console.log("Received events:", received);

  sensor.battery = battery;
  sensor.lastSeen = new Date(now).toISOString();
  addEvents(received); // also saves, even with no events

  res.json({ ok: true });
});
