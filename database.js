// All data, kept in memory and saved to data/database.json.
// Same shape and helpers as parking-webapp/mocks/data.js.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { demoData } from "./data/demo-data.js";

// No login for the demo, so the Host is always BellevueCollege's.
export const HOST_ESTABLISHMENT_ID = "est-1";

const DATA_DIR = new URL("./data/", import.meta.url);
const DB_FILE = new URL("./database.json", DATA_DIR);

// Loads saved data, or starts fresh from the demo data.
function load() {
  if (existsSync(DB_FILE)) {
    return JSON.parse(readFileSync(DB_FILE, "utf8"));
  }
  return demoData();
}

// The database. Routes read and change it directly.
export const db = load();

// Writes the whole database to data/database.json. Call after every change.
export function save() {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

export function getSensor(id) {
  return db.sensors.find((sensor) => sensor.id === id);
}

export function getPool(id) {
  return db.pools.find((pool) => pool.id === id);
}

// A pool's count is not stored. It is worked out from events:
// resetCount + "in" events - "out" events, for events after resetAt.
// "AB" counts as in, "BA" as out, the other way round if the sensor is flipped in the pool.
export function getPoolCount(pool) {
  const resetTime = new Date(pool.resetAt).getTime();
  let count = pool.resetCount;

  for (const event of db.events) {
    const member = pool.sensors.find((s) => s.sensorId === event.sensorId);
    if (!member) continue;
    if (new Date(event.timestamp).getTime() <= resetTime) continue;
    const isIn = (event.direction === "AB") !== member.flipped;
    count += isIn ? 1 : -1;
  }
  return count;
}

// Saves a batch of new events, numbering them after the last one.
export function addEvents(events) {
  let nextId = db.events.length > 0 ? db.events[db.events.length - 1].id + 1 : 1;
  for (const event of events) {
    db.events.push({ id: nextId++, ...event });
  }
  save();
}

save();
