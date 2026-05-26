// seed.js
const { faker } = require("@faker-js/faker");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "etnair_db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
});

// ─── Config ───────────────────────────────────────────────────────────────────
const NB_ADMINS = 10;
const NB_CLIENTS = 20;
const NB_ROOMS_PER_OWNER = 3;
const NB_BOOKINGS = 40;
const NB_REVIEWS_PER_BOOKING = 1; // 1 review max par booking

// ─── Helpers ──────────────────────────────────────────────────────────────────
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomDateRange = (futureOrPast = "future") => {
  const start =
    futureOrPast === "future"
      ? faker.date.soon({ days: 90 })
      : faker.date.recent({ days: 90 });
  const end = new Date(start);
  end.setDate(end.getDate() + faker.number.int({ min: 1, max: 14 }));
  return { start, end };
};

async function updateAvailabilitiesForBooking(roomId, start, end) {
  const { rows: overlappingAvailabilities } = await pool.query(
    `SELECT id, start_date, end_date
     FROM availability
     WHERE room_id = $1 AND start_date < $2 AND end_date > $3`,
    [roomId, end, start]
  );

  for (const availability of overlappingAvailabilities) {
    const availStart = new Date(availability.start_date);
    const availEnd = new Date(availability.end_date);

    const newAvailabilities = [];

    if (availStart < start) {
      newAvailabilities.push({
        startDate: new Date(availStart),
        endDate: new Date(start),
        roomId,
        isAvailable: true
      });
    }

    const bookingStart = start > availStart ? new Date(start) : new Date(availStart);
    const bookingEnd = end < availEnd ? new Date(end) : new Date(availEnd);
    newAvailabilities.push({
      startDate: bookingStart,
      endDate: bookingEnd,
      roomId,
      isAvailable: false
    });

    if (availEnd > end) {
      newAvailabilities.push({
        startDate: new Date(end),
        endDate: new Date(availEnd),
        roomId,
        isAvailable: true
      });
    }

    await pool.query(`DELETE FROM availability WHERE id = $1`, [availability.id]);

    for (const newAvail of newAvailabilities) {
      await pool.query(
        `INSERT INTO availability (room_id, start_date, end_date, is_available)
         VALUES ($1, $2, $3, $4)`,
        [newAvail.roomId, newAvail.startDate, newAvail.endDate, newAvail.isAvailable]
      );
    }
  }
}

// ─── Seed functions ───────────────────────────────────────────────────────────
async function seedUsers() {
  console.log("👤 Seeding users...");
  const users = [];
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Admins
  for (let i = 0; i < NB_ADMINS; i++) {
    const res = await pool.query(
      `INSERT INTO users (name, email, password, user_type)
       VALUES ($1, $2, $3, 'admin') RETURNING id`,
      [faker.person.fullName(), faker.internet.email(), hashedPassword]
    );
    users.push({ id: res.rows[0].id, type: "admin" });
  }

  // Clients
  for (let i = 0; i < NB_CLIENTS; i++) {
    const res = await pool.query(
      `INSERT INTO users (name, email, password, user_type)
       VALUES ($1, $2, $3, 'client') RETURNING id`,
      [faker.person.fullName(), faker.internet.email(), hashedPassword]
    );
    users.push({ id: res.rows[0].id, type: "client" });
  }

  console.log(`   ✓ ${users.length} users créés`);
  return users;
}

async function seedRooms(admins) {
  console.log("🏠 Seeding rooms...");
  const rooms = [];

  for (const admin of admins) {
    for (let i = 0; i < NB_ROOMS_PER_OWNER; i++) {
      const res = await pool.query(
        `INSERT INTO room (title, description, price, number_of_rooms, latitude, longitude, address, city, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [
          faker.lorem.words({ min: 3, max: 6 }),
          faker.lorem.paragraph(),
          faker.number.float({ min: 30, max: 300, fractionDigits: 2 }),
          faker.number.int({ min: 1, max: 6 }),
          parseFloat(faker.location.latitude()),
          parseFloat(faker.location.longitude()),
          faker.location.streetAddress(true),
          faker.location.city(),
          admin.id,
        ]
      );
      rooms.push(res.rows[0].id);
    }
  }

  console.log(`   ✓ ${rooms.length} rooms créées`);
  return rooms;
}

async function seedAvailabilities(roomIds) {
  console.log("📅 Seeding availabilities...");
  let count = 0;

  for (const roomId of roomIds) {
    // Base availability: 1 year from today
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setFullYear(end.getFullYear() + 1);

    await pool.query(
      `INSERT INTO availability (room_id, start_date, end_date, is_available)
       VALUES ($1, $2, $3, $4)`,
      [roomId, start, end, true]
    );
    count++;
  }

  console.log(`   ✓ ${count} availabilities créées`);
}

async function seedBookings(clients, roomIds) {
  console.log("📋 Seeding bookings...");
  const bookings = [];

  for (let i = 0; i < NB_BOOKINGS; i++) {
    const client = randomItem(clients);
    const roomId = randomItem(roomIds);
    const { start, end } = randomDateRange("past");

    const res = await pool.query(
      `INSERT INTO booking (start_date, end_date, user_id, room_id)
       VALUES ($1, $2, $3, $4) RETURNING id, user_id, room_id`,
      [start, end, client.id, roomId]
    );
    bookings.push(res.rows[0]);

    await updateAvailabilitiesForBooking(roomId, start, end);
  }

  console.log(`   ✓ ${bookings.length} bookings créés`);
  return bookings;
}

async function seedReviews(bookings) {
  console.log("⭐ Seeding reviews...");
  let count = 0;

  // Seulement ~60% des bookings ont une review
  const withReview = bookings.filter(() => Math.random() < 0.6);

  for (const booking of withReview) {
    await pool.query(
      `INSERT INTO review (content, rate, user_id, room_id, booking_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        faker.lorem.sentences({ min: 1, max: 3 }),
        faker.number.int({ min: 1, max: 5 }),
        booking.user_id,
        booking.room_id,
        booking.id,
      ]
    );
    count++;
  }

  console.log(`   ✓ ${count} reviews créées`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Démarrage du seed ETNAir...\n");

  try {
    const users = await seedUsers();
    const admins = users.filter((u) => u.type === "admin");
    const clients = users.filter((u) => u.type === "client");

    const roomIds = await seedRooms(admins);
    await seedAvailabilities(roomIds);
    const bookings = await seedBookings(clients, roomIds);
    await seedReviews(bookings);

    console.log("\n Seed terminé avec succès !");
  } catch (err) {
    console.error(" Erreur durant le seed :", err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();