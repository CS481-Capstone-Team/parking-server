// Starting data: establishments, sensors, and pools. Same as parking-webapp/mocks/data.js.
// Used when there is no database.json yet.

export function demoData() {
  const now = new Date().toISOString();

  return {
    establishments: [
      { id: "est-1", name: "BellevueCollege" },
      { id: "est-2", name: "Westfield Mall" },
      { id: "est-3", name: "City Library" },
      { id: "est-4", name: "Riverside Stadium" },
    ],

    // Only BellevueCollege has sensors. battery and lastSeen are filled in when a sensor sends data.
    sensors: [
      { id: "sensor-1", establishmentId: "est-1", battery: null, lastSeen: null },
      { id: "sensor-2", establishmentId: "est-1", battery: null, lastSeen: null },
    ],

    pools: [
      // The real pool. Its count comes from sensor-1 and sensor-2 events.
      {
        id: "pool-1",
        establishmentId: "est-1",
        name: "RoomA109",
        capacity: 20,
        isPublic: true,
        sensors: [
          { sensorId: "sensor-1", flipped: false },
          { sensorId: "sensor-2", flipped: false },
        ],
        resetAt: now,
        resetCount: 0,
      },

      // Placeholder pools with no sensors. Their count stays at resetCount.
      { id: "pool-2", establishmentId: "est-2", name: "Garage A", capacity: 300, isPublic: true, sensors: [], resetAt: now, resetCount: 180 },
      { id: "pool-3", establishmentId: "est-2", name: "Garage B", capacity: 150, isPublic: true, sensors: [], resetAt: now, resetCount: 42 },
      { id: "pool-4", establishmentId: "est-2", name: "Staff Lot", capacity: 40, isPublic: false, sensors: [], resetAt: now, resetCount: 25 }, // private: Guests must not see it
      { id: "pool-5", establishmentId: "est-3", name: "Main Lot", capacity: 60, isPublic: true, sensors: [], resetAt: now, resetCount: 60 },   // full
      { id: "pool-6", establishmentId: "est-4", name: "Lot C", capacity: 500, isPublic: true, sensors: [], resetAt: now, resetCount: 310 },
    ],

    // Filled in by POST /api/sensor-data. Each: { id, sensorId, timestamp, direction, speed }
    events: [],
  };
}
