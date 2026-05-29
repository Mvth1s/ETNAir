const prisma = require('../config/prisma');

// GET /availabilities - Fetch all availabilities
const getAllAvailabilities = async (req, res) => {
  try {
    const availabilities = await prisma.availability.findMany({
      include: {
        room: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(200).json(availabilities);
  } catch (err) {
    console.log("GET ALL AVAILABILITIES ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// GET /availabilities/:id - Fetch a single availability
const getAvailabilityById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const availability = await prisma.availability.findUnique({
      where: { id },
      include: {
        room: { select: { id: true, title: true, price: true } }
      }
    });

    if (!availability) {
      return res.status(404).json({ error: 'Availability not found' });
    }

    return res.status(200).json(availability);
  } catch (err) {
    console.log("GET AVAILABILITY BY ID ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /availabilities - Create a new availability (requires JWT)
const createAvailability = async (req, res) => {
  const { startDate, endDate, roomId, isAvailable } = req.body;

  if (!startDate || !endDate || !roomId) {
    return res.status(400).json({ error: 'startDate, endDate and roomId are required' });
  }

  try {
    const availability = await prisma.availability.create({
      data: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        roomId,
        isAvailable: isAvailable !== undefined ? isAvailable : true
      },
      include: {
        room: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(201).json(availability);
  } catch (err) {
    console.log("CREATE AVAILABILITY ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// PUT /availabilities/:id - Update availability dates (can extend but not reduce if booking exists)
const updateAvailability = async (req, res) => {
  const id = parseInt(req.params.id);
  const { startDate, endDate } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'startDate and endDate are required' });
  }

  try {
    // Fetch current availability
    const currentAvailability = await prisma.availability.findUnique({
      where: { id }
    });

    if (!currentAvailability) {
      return res.status(404).json({ error: 'Availability not found' });
    }

    const newStartDate = new Date(startDate);
    const newEndDate = new Date(endDate);
    const currentStartDate = new Date(currentAvailability.startDate);
    const currentEndDate = new Date(currentAvailability.endDate);

    // Check if we're trying to shorten the availability period
    if (newStartDate > currentStartDate || newEndDate < currentEndDate) {
      // Get bookings for this room
      const bookings = await prisma.booking.findMany({
        where: { roomId: currentAvailability.roomId }
      });

      // Check if any booking overlaps with the reduced period
      for (const booking of bookings) {
        const bookingStart = new Date(booking.startDate);
        const bookingEnd = new Date(booking.endDate);

        // If shortening the start date and booking is in the reduced period
        if (newStartDate > currentStartDate) {
          if (bookingStart < newStartDate && bookingEnd > currentStartDate) {
            return res.status(400).json({ 
              error: 'Cannot shorten availability: booking exists in the period being removed at start date' 
            });
          }
        }

        // If shortening the end date and booking is in the reduced period
        if (newEndDate < currentEndDate) {
          if (bookingStart < currentEndDate && bookingEnd > newEndDate) {
            return res.status(400).json({ 
              error: 'Cannot shorten availability: booking exists in the period being removed at end date' 
            });
          }
        }
      }
    }

    // Update the availability
    const updatedAvailability = await prisma.availability.update({
      where: { id },
      data: {
        startDate: newStartDate,
        endDate: newEndDate
      },
      include: {
        room: { select: { id: true, title: true, price: true } }
      }
    });

    return res.status(200).json(updatedAvailability);
  } catch (err) {
    console.log("UPDATE AVAILABILITY ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};


// DELETE /availabilities/:id - Delete an availability (only if no booking or booking starts in more than 1 month)
const deleteAvailability = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    // Fetch the availability
    const availability = await prisma.availability.findUnique({ where: { id } });
    if (!availability) {
      return res.status(404).json({ error: 'Availability not found' });
    }

    // Get bookings for this room that overlap with the availability
    const bookings = await prisma.booking.findMany({
      where: {
        roomId: availability.roomId,
        startDate: { lte: availability.endDate },
        endDate: { gte: availability.startDate }
      }
    });

    if (bookings.length > 0) {
      // Check if all bookings start at least 1 month after the availability startDate
      const oneMonthMs = 30 * 24 * 60 * 60 * 1000;
      const now = new Date();
      for (const booking of bookings) {
        const bookingStart = new Date(booking.startDate);
        // booking doit commencer au moins 1 mois après la date de début de la disponibilité
        if (bookingStart - now < oneMonthMs) {
          return res.status(400).json({
            error: 'Cannot delete: booking exists and starts in less than 1 month from availability start date'
          });
        }
      }
    }

    // Delete the availability
    await prisma.availability.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    console.log("DELETE AVAILABILITY ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllAvailabilities, getAvailabilityById, createAvailability, updateAvailability, deleteAvailability };