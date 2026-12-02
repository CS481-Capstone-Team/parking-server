// Pretends to be both sensors, for testing without a real sensor.
// Every few seconds each sensor sends its battery and 0 to MAX_CARS new cars to the server.
// Cars are sent blindly: no check that the pool can hold them.
// Run with: node fake-sensor.js

const SERVER_URL = "http://localhost:3000/api/sensor-data";
const SEND_EVERY_MS = 5 * 1000;
const MAX_CARS = 3;

// sensor-1 is the "in" sensor, sensor-2 is the "out" sensor.
const SENSORS = ["sensor-1", "sensor-2"];

// Makes a random 0 to MAX_CARS fake events: [{ ageMs, direction, speed }]
// ageMs is 0: each car passed just now. Same field the real sensor sends.
// direction is "in" or "out". Speed is 5 to 15, one decimal place, like the webapp mocks.
function makeEvents(direction) {
  const cars = Math.floor(Math.random() * (MAX_CARS + 1));
  const events = [];
  for (let i = 0; i < cars; i++) {
    events.push({
      ageMs: 0,
      direction,
      speed: Math.round((5 + Math.random() * 10) * 10) / 10,
    });
  }
  return events;
}

// Sends one sensor's battery and events to the server.
// If the server is down, the events are dropped and it tries again next time.
async function send(sensorId) {
  const direction = sensorId === "sensor-1" ? "in" : "out";
  const body = { sensorId, battery: 90, events: makeEvents(direction) };

  try {
    const res = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    console.log(`${sensorId}: sent ${body.events.length} cars ${direction} (${res.status})`);
  } catch {
    console.log(`${sensorId}: server not reachable`);
  }
}

// Sends for every sensor, every SEND_EVERY_MS.
setInterval(() => {
  for (const sensorId of SENSORS) {
    send(sensorId);
  }
}, SEND_EVERY_MS);
