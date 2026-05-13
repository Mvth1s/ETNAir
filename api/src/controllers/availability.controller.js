const prisma = require('../config/prisma');

// GET /availabilities - Fetch all availabilities
const getAllAvailabilities = async (req, res) => {
  try {
    const availabilities = await prisma.availability.findMany({
      include: {
        listing: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(200).json(availabilities);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching availabilities' });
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
        listing: { select: { id: true, title: true, price: true } }
      }
    });

    if (!availability) {
      return res.status(404).json({ error: 'Availability not found' });
    }

    return res.status(200).json(availability);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching availability' });
  }
};

// POST /availabilities - Create a new availability (requires JWT)
const createAvailability = async (req, res) => {
  const { startDate, endDate, listingId, isAvailable } = req.body;

  if (!startDate || !endDate || !listingId) {
    return res.status(400).json({ error: 'startDate, endDate and listingId are required' });
  }

  try {
    const availability = await prisma.availability.create({
      data: {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        listingId,
        isAvailable: isAvailable !== undefined ? isAvailable : true
      },
      include: {
        listing: { select: { id: true, title: true, price: true } }
      }
    });
    return res.status(201).json(availability);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating availability' });
  }
};

module.exports = { getAllAvailabilities, getAvailabilityById, createAvailability };