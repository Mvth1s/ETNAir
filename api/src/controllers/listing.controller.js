const prisma = require('../config/prisma');

// GET /listings - Fetch all listings
const getAllListings = async (req, res) => {
  try {
    const listings = await prisma.listing.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } }
        // include: on récupère aussi les infos de l'utilisateur lié
      }
    });
    return res.status(200).json(listings);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching listings' });
  }
};

// GET /listings/:id - Fetch a single listing
const getListingById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    return res.status(200).json(listing);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching listing' });
  }
};

// POST /listings - Create a new listing (requires JWT)
const createListing = async (req, res) => {
  const { title, description, price } = req.body;
  const userId = req.user.id; // Comes from JWT middleware

  if (!title || price === undefined) {
    return res.status(400).json({ error: 'Title and price are required' });
  }

  if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
    return res.status(400).json({ error: 'Price must be a positive number' });
  }

  try {
    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });
    return res.status(201).json(listing);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating listing' });
  }
};

module.exports = { getAllListings, getListingById, createListing };