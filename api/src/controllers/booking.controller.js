const prisma = require('../config/prisma');

// GET /bookings - Fetch all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        room: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(200).json(bookings);
  } catch (err) {
    console.log("GET ALL BOOKINGS ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// GET /bookings/:id - Fetch a single booking
const getBookingById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        room: { select: { id: true, title: true, price: true } }
      }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    return res.status(200).json(booking);
  } catch (err) {
    console.log("GET BOOKING BY ID ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /bookings - Create a new booking (requires JWT)
const createBooking = async (req, res) => {
  const { startDate, endDate, roomId } = req.body;
  const userId = req.user.id;

  if (!startDate || !endDate || !roomId || !userId) {
    return res.status(400).json({ error: 'startDate, endDate, roomId and userId are required' });
  }

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Créer la réservation
    const booking = await prisma.booking.create({
      data: {
        startDate: start,
        endDate: end,
        roomId,
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        room: { select: { id: true, title: true, price: true } }
      }
    });

    // Trouver toutes les disponibilités qui chevauchent
    const overlappingAvailabilities = await prisma.availability.findMany({
      where: {
        roomId,
        startDate: { lt: end },
        endDate: { gt: start }
      }
    });

    // Fragmenter les disponibilités
    for (const availability of overlappingAvailabilities) {
      const availStart = new Date(availability.startDate);
      const availEnd = new Date(availability.endDate);

      // Créer les périodes fragmentées et supprimer l'originale
      const newAvailabilities = [];

      // Période avant le booking (si elle existe)
      if (availStart < start) {
        newAvailabilities.push({
          startDate: availStart,
          endDate: start,
          roomId,
          isAvailable: true
        });
      }

      // Période du booking (bloquée)
      const bookingStart = start > availStart ? start : availStart;
      const bookingEnd = end < availEnd ? end : availEnd;
      newAvailabilities.push({
        startDate: bookingStart,
        endDate: bookingEnd,
        roomId,
        isAvailable: false
      });

      // Période après le booking (si elle existe)
      if (availEnd > end) {
        newAvailabilities.push({
          startDate: end,
          endDate: availEnd,
          roomId,
          isAvailable: true
        });
      }

      // Supprimer l'availability originale et créer les nouvelles
      await prisma.availability.delete({
        where: { id: availability.id }
      });

      for (const newAvail of newAvailabilities) {
        await prisma.availability.create({
          data: newAvail
        });
      }
    }

    return res.status(201).json(booking);
  } catch (err) {
    console.log("CREATE BOOKING ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllBookings, getBookingById, createBooking };