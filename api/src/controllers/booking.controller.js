const prisma = require('../config/prisma');

// GET /bookings - Fetch all bookings
const getAllBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(200).json(bookings);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching bookings' });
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
        listing: { select: { id: true, title: true, price: true } }
      }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    return res.status(200).json(booking);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching booking' });
  }
};

// POST /bookings - Create a new booking (requires JWT)
const createBooking = async (req, res) => {
  const { startDate, endDate, listingId } = req.body;
  const userId = req.user.id;

  if (!startDate || !endDate || !listingId || !userId) {
    return res.status(400).json({ error: 'startDate, endDate, listingId and userId are required' });
  }

  try {
    const booking = await prisma.booking.create({
      data: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        listingId,
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(201).json(booking);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating booking' });
  }
};

module.exports = { getAllBookings, getBookingById, createBooking };