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
const NB_OWNERS = 10;
const NB_TENANTS = 20;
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

// ─── Seed functions ───────────────────────────────────────────────────────────
async function seedUsers() {
  console.log("👤 Seeding users...");
  const users = [];
  const hashedPassword = await bcrypt.hash("password123", 10);

  // Owners
  for (let i = 0; i < NB_OWNERS; i++) {
    const res = await pool.query(
      `INSERT INTO users (name, email, password, user_type)
       VALUES ($1, $2, $3, 'owner') RETURNING id`,
      [faker.person.fullName(), faker.internet.email(), hashedPassword]
    );
    users.push({ id: res.rows[0].id, type: "owner" });
  }

  // Tenants
  for (let i = 0; i < NB_TENANTS; i++) {
    const res = await pool.query(
      `INSERT INTO users (name, email, password, user_type)
       VALUES ($1, $2, $3, 'tenant') RETURNING id`,
      [faker.person.fullName(), faker.internet.email(), hashedPassword]
    );
    users.push({ id: res.rows[0].id, type: "tenant" });
  }

  console.log(`   ✓ ${users.length} users créés`);
  return users;
}

async function seedRooms(owners) {
  console.log("🏠 Seeding rooms...");
  const rooms = [];

  for (const owner of owners) {
    for (let i = 0; i < NB_ROOMS_PER_OWNER; i++) {
      const res = await pool.query(
        `INSERT INTO room (title, description, price, number_of_rooms, latitude, longitude, address, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [
          faker.lorem.words({ min: 3, max: 6 }),
          faker.lorem.paragraph(),
          faker.number.float({ min: 30, max: 300, fractionDigits: 2 }),
          faker.number.int({ min: 1, max: 6 }),
          parseFloat(faker.location.latitude()),
          parseFloat(faker.location.longitude()),
          faker.location.streetAddress(true),
          owner.id,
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
    // 2-3 plages de dispo par room
    const nb = faker.number.int({ min: 2, max: 3 });
    for (let i = 0; i < nb; i++) {
      const { start, end } = randomDateRange("future");
      await pool.query(
        `INSERT INTO availability (room_id, start_date, end_date, is_available)
         VALUES ($1, $2, $3, $4)`,
        [roomId, start, end, faker.datatype.boolean({ probability: 0.8 })]
      );
      count++;
    }
  }

  console.log(`   ✓ ${count} availabilities créées`);
}

async function seedBookings(tenants, roomIds) {
  console.log("📋 Seeding bookings...");
  const bookings = [];

  for (let i = 0; i < NB_BOOKINGS; i++) {
    const tenant = randomItem(tenants);
    const roomId = randomItem(roomIds);
    const { start, end } = randomDateRange("past");

    const res = await pool.query(
      `INSERT INTO booking (start_date, end_date, user_id, room_id)
       VALUES ($1, $2, $3, $4) RETURNING id, user_id, room_id`,
      [start, end, tenant.id, roomId]
    );
    bookings.push(res.rows[0]);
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
    const owners = users.filter((u) => u.type === "owner");
    const tenants = users.filter((u) => u.type === "tenant");

    const roomIds = await seedRooms(owners);
    await seedAvailabilities(roomIds);
    const bookings = await seedBookings(tenants, roomIds);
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