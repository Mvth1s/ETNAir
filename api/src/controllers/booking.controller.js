const prisma = require('../config/prisma');

// GET /bookings - Fetch all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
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
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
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
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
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
          startDate: new Date(availStart),
          endDate: new Date(start),
          roomId,
          isAvailable: true
        });
      }

      // Période du booking (bloquée)
      const bookingStart = start > availStart ? new Date(start) : new Date(availStart);
      const bookingEnd = end < availEnd ? new Date(end) : new Date(availEnd);
      newAvailabilities.push({
        startDate: bookingStart,
        endDate: bookingEnd,
        roomId,
        isAvailable: false
      });

      // Période après le booking (si elle existe)
      if (availEnd > end) {
        newAvailabilities.push({
          startDate: new Date(end),
          endDate: new Date(availEnd),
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

// DELETE /bookings/:id - Delete a booking and restore availabilities
const deleteBooking = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const { startDate, endDate, roomId } = booking;

    // Repasser les availabilities bloquées (isAvailable = false) à true
    await prisma.availability.updateMany({
      where: {
        roomId,
        isAvailable: false,
        startDate: { gte: new Date(startDate) },
        endDate: { lte: new Date(endDate) }
      },
      data: { isAvailable: true }
    });

    // Supprimer le booking
    await prisma.booking.delete({
      where: { id }
    });

    return res.status(200).json({
      message: 'Booking deleted successfully and availabilities restored'
    });
  } catch (err) {
    console.log("DELETE BOOKING ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// PUT /bookings/:id - Update booking and adjust availabilities
const updateBooking = async (req, res) => {
  const id = parseInt(req.params.id);
  const { startDate, endDate, roomId } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  if (!startDate || !endDate || !roomId) {
    return res.status(400).json({ error: 'startDate, endDate and roomId are required' });
  }

  try {
    const existingBooking = await prisma.booking.findUnique({
      where: { id }
    });

    if (!existingBooking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const oldStart = new Date(existingBooking.startDate);
    const oldEnd = new Date(existingBooking.endDate);

    const newStart = new Date(startDate);
    const newEnd = new Date(endDate);

    const targetRoomId = roomId;

    // Restaurer les anciennes availabilities (zone ancien booking)
    await prisma.availability.updateMany({
      where: {
        roomId: existingBooking.roomId,
        isAvailable: false,
        startDate: { gte: oldStart },
        endDate: { lte: oldEnd }
      },
      data: { isAvailable: true }
    });

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        startDate: newStart,
        endDate: newEnd,
        roomId: targetRoomId
      }
    });

    // Refaire logique de fragmentation (comme createBooking)

    const overlappingAvailabilities = await prisma.availability.findMany({
      where: {
        roomId: targetRoomId,
        startDate: { lt: newEnd },
        endDate: { gt: newStart }
      }
    });

    for (const availability of overlappingAvailabilities) {
      const availStart = new Date(availability.startDate);
      const availEnd = new Date(availability.endDate);

      const newAvailabilities = [];

      // avant booking
      if (availStart < newStart) {
        newAvailabilities.push({
          startDate: availStart,
          endDate: newStart,
          roomId: targetRoomId,
          isAvailable: true
        });
      }

      // zone booking
      const bookingStart = newStart > availStart ? newStart : availStart;
      const bookingEnd = newEnd < availEnd ? newEnd : availEnd;

      newAvailabilities.push({
        startDate: bookingStart,
        endDate: bookingEnd,
        roomId: targetRoomId,
        isAvailable: false
      });

      // après booking
      if (availEnd > newEnd) {
        newAvailabilities.push({
          startDate: newEnd,
          endDate: availEnd,
          roomId: targetRoomId,
          isAvailable: true
        });
      }

      await prisma.availability.delete({
        where: { id: availability.id }
      });

      for (const na of newAvailabilities) {
        await prisma.availability.create({
          data: na
        });
      }
    }

    return res.status(200).json(updatedBooking);

  } catch (err) {
    console.log("UPDATE BOOKING ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllBookings, getBookingById, createBooking, deleteBooking, updateBooking };