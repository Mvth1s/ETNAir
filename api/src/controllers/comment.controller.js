const prisma = require('../config/prisma');

// GET /comments - Fetch all comments
const getAllComments = async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, title: true } },
        booking: { select: { id: true, startDate: true, endDate: true } }
      }
    });
    return res.status(200).json(comments);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching comments' });
  }
};

// GET /comments/:id - Fetch a single comment
const getCommentById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const comment = await prisma.comment.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, title: true } },
        booking: { select: { id: true, startDate: true, endDate: true } }
      }
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    return res.status(200).json(comment);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching comment' });
  }
};

// POST /comments - Create a new comment (requires JWT)
const createComment = async (req, res) => {
  const { content, listingId, bookingId } = req.body;
  const userId = req.user.id; // Comes from JWT middleware

  if (!content || !listingId || !userId) {
    return res.status(400).json({ error: 'content, listingId and userId are required' });
  }

  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        listingId,
        bookingId: bookingId || null,
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, title: true } }
      }
    });
    return res.status(201).json(comment);
  } catch (err) {
    return res.status(500).json({ error: 'Error creating comment' });
  }
};

module.exports = { getAllComments, getCommentById, createComment };