// seed.js
const { fakerFR } = require("@faker-js/faker");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

const faker = fakerFR;
faker.seed(12345);

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "etnair_db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
});

// ─── Config ───────────────────────────────────────────────────────────────────
const NB_ADMINS = 1;
const NB_CLIENTS = 30;
const NB_ROOMS = 15;
const NB_BOOKINGS_PER_ROOM = 12; // 1 booking par mois pendant 1 an
const NB_REVIEWS_PER_ROOM = 3;
const NB_FAVORITES_PER_CLIENT = 4;
const BASE_START_DATE = new Date("2026-06-01T00:00:00.000Z");

// ─── Helpers ──────────────────────────────────────────────────────────────────
const randomItem = (arr) => faker.helpers.arrayElement(arr);

const GENDERS = ["male", "female", "other"];

const COUNTRIES = [
  "France", "Belgique", "Suisse", "Espagne",
  "Italie", "Allemagne", "Portugal"
];

const ROOM_TITLE_TEMPLATES = [
  "Appartement {type} {amenity}",
  "Appartement {amenity} {type}",
  "Appartement {type} proche du centre",
  "Appartement {type} calme",
  "Appartement {type} lumineux"
];

const ROOM_TYPES = ["T1", "T2", "T3", "studio", "duplex"];

const ROOM_AMENITIES = [
  "avec balcon",
  "avec terrasse",
  "avec parking",
  "avec vue",
  "rénové",
  "familial"
];

const ROOM_DESC_TEMPLATES = [
  "Bel appartement {type} {amenity}. Idéal pour un séjour court, tout équipé et confortable.",
  "Appartement {type} {amenity} situé près des commerces et transports. Parfait pour un city break.",
  "Appartement {type} {amenity}, spacieux et lumineux, dans un quartier agréable.",
  "Appartement {type} {amenity} avec toutes les commodités pour un séjour paisible.",
  "Charmant appartement {type} {amenity}, propre et fonctionnel, proche du centre-ville."
];

const makeRoomTitle = () => {
  const type = randomItem(ROOM_TYPES);
  const amenity = randomItem(ROOM_AMENITIES);
  const template = randomItem(ROOM_TITLE_TEMPLATES);
  return template
    .replace("{type}", type)
    .replace("{amenity}", amenity);
};

const makeRoomDescription = () => {
  const type = randomItem(ROOM_TYPES);
  const amenity = randomItem(ROOM_AMENITIES);
  const template = randomItem(ROOM_DESC_TEMPLATES);
  return template
    .replace("{type}", type)
    .replace("{amenity}", amenity);
};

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
      `INSERT INTO users (first_name, last_name, email, password, user_type, phone, avatar_url, birth_date, gender, country)
       VALUES ($1, $2, $3, $4, 'admin', $5, $6, $7, $8, $9) RETURNING id`,
      [
        faker.person.firstName(),
        faker.person.lastName(),
        faker.internet.email(),
        hashedPassword,
        faker.phone.number({ style: "international" }),   // phone (nullable, on met quand même)
        faker.image.avatar(),                              // avatar_url
        faker.date.birthdate({ min: 25, max: 50, mode: "age" }), // birth_date
        randomItem(GENDERS),                              // gender
        "France",                                         // country — default France
      ]
    );
    users.push({ id: res.rows[0].id, type: "admin" });
  }

  // Clients
  for (let i = 0; i < NB_CLIENTS; i++) {
    const hasPhone = faker.datatype.boolean();            // ~50% ont un téléphone
    const hasAvatar = faker.datatype.boolean();           // ~50% ont un avatar
    const hasGender = faker.datatype.boolean(0.8);        // ~80% ont renseigné le genre

    const res = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password, user_type, phone, avatar_url, birth_date, gender, country)
       VALUES ($1, $2, $3, $4, 'client', $5, $6, $7, $8, $9) RETURNING id`,
      [
        faker.person.firstName(),
        faker.person.lastName(),
        faker.internet.email(),
        hashedPassword,
        hasPhone ? faker.phone.number({ style: "international" }) : null,
        hasAvatar ? faker.image.avatar() : null,
        faker.date.birthdate({ min: 18, max: 70, mode: "age" }),  // birth_date toujours rempli
        hasGender ? randomItem(GENDERS) : null,
        randomItem(COUNTRIES),                            // country — varié pour les clients
      ]
    );
    users.push({ id: res.rows[0].id, type: "client" });
  }

  console.log(`   ✓ ${users.length} users créés`);
  return users;
}

async function seedRooms(admins) {
  console.log("🏠 Seeding rooms...");
  const rooms = [];
  const admin = admins[0];

  for (let i = 0; i < NB_ROOMS; i++) {
    const res = await pool.query(
      `INSERT INTO room (title, description, price, number_of_rooms, latitude, longitude, address, city, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [
        makeRoomTitle(),
        makeRoomDescription(),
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

  console.log(`   ✓ ${rooms.length} rooms créées`);
  return rooms;
}

async function seedAvailabilities(roomIds) {
  console.log("📅 Seeding availabilities...");
  let count = 0;

  for (const roomId of roomIds) {
    // Base availability: 1 year from June 1st
    const start = new Date(BASE_START_DATE);
    const end = new Date(start);
    end.setUTCFullYear(end.getUTCFullYear() + 1);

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

  for (const roomId of roomIds) {
    for (let monthOffset = 0; monthOffset < NB_BOOKINGS_PER_ROOM; monthOffset++) {
      const client = randomItem(clients);
      const start = new Date(BASE_START_DATE);
      start.setUTCMonth(start.getUTCMonth() + monthOffset);
      start.setUTCDate(faker.number.int({ min: 1, max: 20 }));
      start.setUTCHours(12, 0, 0, 0);

      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + faker.number.int({ min: 3, max: 7 }));

      const res = await pool.query(
        `INSERT INTO booking (start_date, end_date, user_id, room_id)
         VALUES ($1, $2, $3, $4) RETURNING id, user_id, room_id`,
        [start, end, client.id, roomId]
      );
      bookings.push(res.rows[0]);

      await updateAvailabilitiesForBooking(roomId, start, end);
    }
  }

  console.log(`   ✓ ${bookings.length} bookings créés`);
  return bookings;
}

async function seedFavorites(clients, roomIds) {
  console.log("💜 Seeding favorites...");
  let count = 0;

  for (const client of clients) {
    const picked = new Set();

    while (picked.size < Math.min(NB_FAVORITES_PER_CLIENT, roomIds.length)) {
      picked.add(randomItem(roomIds));
    }

    for (const roomId of picked) {
      await pool.query(
        `INSERT INTO favorite (user_id, room_id)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [client.id, roomId]
      );
      count++;
    }
  }

  console.log(`   ✓ ${count} favorites créés`);
}

async function seedReviews(bookings) {
  console.log("⭐ Seeding reviews...");
  let count = 0;

  const REVIEW_TEMPLATES = {
    5: [
      "Séjour parfait, logement impeccable et très bien équipé.",
      "Excellente expérience, tout était conforme et très agréable.",
      "Super adresse, calme et confortable, je recommande."
    ],
    4: [
      "Très bon séjour, logement propre et bien situé.",
      "Confortable et pratique, quelques détails mineurs à améliorer.",
      "Bon rapport qualité-prix, je reviendrai."
    ],
    3: [
      "Séjour correct, le logement est conforme mais sans plus.",
      "Globalement satisfaisant, quelques points perfectibles.",
      "Rien d'exceptionnel mais fait le job."
    ],
    2: [
      "Décevant sur certains points, confort moyen.",
      "Logement correct mais plusieurs soucis à noter.",
      "Expérience moyenne, il y a des améliorations à faire."
    ],
    1: [
      "Mauvaise expérience, le logement ne correspondait pas aux attentes.",
      "Très déçu, plusieurs problèmes durant le séjour.",
      "À éviter, beaucoup de points négatifs."
    ]
  };

  const pickReviewText = (rate) => {
    const templates = REVIEW_TEMPLATES[rate] || REVIEW_TEMPLATES[3];
    return randomItem(templates);
  };

  // Grouper les bookings par room
  const bookingsByRoom = {};
  for (const booking of bookings) {
    if (!bookingsByRoom[booking.room_id]) {
      bookingsByRoom[booking.room_id] = [];
    }
    bookingsByRoom[booking.room_id].push(booking);
  }

  // Créer NB_REVIEWS_PER_ROOM reviews par room et ajuster la note du logement
  for (const roomId in bookingsByRoom) {
    const roomBookings = bookingsByRoom[roomId];
    const baseRating = faker.number.int({ min: 2, max: 5 });
    let sumRates = 0;
    let reviewCount = 0;
    for (let i = 0; i < Math.min(NB_REVIEWS_PER_ROOM, roomBookings.length); i++) {
      const booking = roomBookings[i];
      const rate = faker.number.int({ min: -1, max: 1 });
      const finalRate = Math.min(5, Math.max(1, baseRating + rate));
      await pool.query(
        `INSERT INTO review (content, rate, user_id, room_id, booking_id)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          pickReviewText(finalRate),
          finalRate,
          booking.user_id,
          booking.room_id,
          booking.id,
        ]
      );
      count++;
      sumRates += finalRate;
      reviewCount++;
    }

    if (reviewCount > 0) {
      const avgRate = Math.round((sumRates / reviewCount) * 10) / 10;
      await pool.query(
        `UPDATE room SET rate = $1 WHERE id = $2`,
        [avgRate, roomId]
      );
    }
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
    await seedFavorites(clients, roomIds);

    console.log("\n Seed terminé avec succès !");
  } catch (err) {
    console.error(" Erreur durant le seed :", err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();