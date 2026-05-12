const express = require('express');
const router = express.Router();
const { getAllListings, getListingById, createListing } = require('../controllers/listing.controller');

// GET /listings - Get all listings
router.get('/', getAllListings);

// GET /listings/:id - Get a single listing
router.get('/:id', getListingById);

// POST /listings - Create a listing (JWT required)
router.post('/', createListing);
// Note: on ajoutera le middleware JWT sur cette route à l'étape 3

module.exports = router;