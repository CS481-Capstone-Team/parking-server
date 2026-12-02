// Starts the server. Sensors and the webapp both talk to this one process.

import express from "express";
import { sensorRouter } from "./routes/sensor.js";
import { webappRouter } from "./routes/webapp.js";

const PORT = 3000;

const app = express();

// Reads JSON request bodies into req.body.
app.use(express.json());

// Adds the sensor routes and the webapp's Host and Guest routes.
app.use(sensorRouter);
app.use(webappRouter);

// No host given, so it listens on every network address. Sensors on the WiFi can reach it.
// Express 5 also calls this when the server fails to start, passing the error.
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Could not start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});
