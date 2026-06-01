const prisma = require('../config/prisma');

// GET /reviews - Fetch all reviews
const getAllReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        room: { select: { id: true, title: true } },
        booking: { select: { id: true, startDate: true, endDate: true } }
      }
    });
    return res.status(200).json(reviews);
  } catch (err) {
    console.log("GET ALL REVIEWS ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// GET /reviews/:id - Fetch a single review
const getReviewById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        room: { select: { id: true, title: true } },
        booking: { select: { id: true, startDate: true, endDate: true } }
      }
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    return res.status(200).json(review);
  } catch (err) {
    console.log("GET REVIEW BY ID ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /reviews - Create a new review (requires JWT)
const createReview = async (req, res) => {
  const { content, rate, roomId, bookingId } = req.body;
  const userId = req.user.id; // Comes from JWT middleware

  if (!content || !rate || !roomId || !userId) {
    return res.status(400).json({ error: 'content, rate, roomId and userId are required' });
  }

  try {
    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          rate,
          content,
          roomId,
          bookingId: bookingId || null,
          userId

        },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          room: { select: { id: true, title: true } }
        }
      });

      const aggregate = await tx.review.aggregate({
        where: { roomId },
        _avg: { rate: true }
      });

      await tx.room.update({
        where: { id: roomId },
        data: { rate: aggregate._avg.rate || 0 }
      });

      return created;
    });
    return res.status(201).json(review);
  } catch (err) {
    console.log("CREATE REVIEW ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// DELETE /reviews/:id - Delete a review (requires JWT)
const deleteReview = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const review = await prisma.review.findUnique({
      where: { id }
    });

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    await prisma.review.delete({
      where: { id }
    });

    return res.status(200).json({
      message: 'Review deleted successfully',
      deletedReview: {
        id: review.id,
        roomId: review.roomId,
        rate: review.rate
      }
    });
  } catch (err) {
    console.log('DELETE REVIEW ERROR:', err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllReviews, getReviewById, createReview, deleteReview };
