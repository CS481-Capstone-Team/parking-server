// Starts the server. Sensors and the webapp both talk to this one process.

import express from "express";
import { sensorRouter } from "./routes/sensor.js";

const PORT = 3000;

const app = express();

// Reads JSON request bodies into req.body.
app.use(express.json());

// Adds the sensor routes. Webapp routes are off until database.js exists.
app.use(sensorRouter);

// No host given, so it listens on every network address. Sensors on the WiFi can reach it.
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
