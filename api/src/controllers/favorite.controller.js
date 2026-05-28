const prisma = require('../config/prisma');

// GET /favorites - Fetch current user's favorites
const getFavorites = async (req, res) => {
  const userId = req.user.id;

  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        room: {
          select: {
            id: true,
            title: true,
            price: true,
            city: true,
            address: true
          }
        }
      }
    });

    return res.status(200).json(favorites);
  } catch (err) {
    console.log('GET FAVORITES ERROR:', err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /favorites/:roomId - Add a room to favorites (requires JWT)
const addFavorite = async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const userId = req.user.id;

  if (isNaN(roomId)) {
    return res.status(400).json({ error: 'Invalid room ID' });
  }

  try {
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const favorite = await prisma.favorite.upsert({
      where: { userId_roomId: { userId, roomId } },
      update: {},
      create: { userId, roomId }
    });

    return res.status(201).json(favorite);
  } catch (err) {
    console.log('ADD FAVORITE ERROR:', err);
    return res.status(500).json({ error: err.message });
  }
};

// DELETE /favorites/:roomId - Remove a room from favorites (requires JWT)
const removeFavorite = async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const userId = req.user.id;

  if (isNaN(roomId)) {
    return res.status(400).json({ error: 'Invalid room ID' });
  }

  try {
    await prisma.favorite.delete({
      where: { userId_roomId: { userId, roomId } }
    });

    return res.status(200).json({ message: 'Favorite removed' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    console.log('REMOVE FAVORITE ERROR:', err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getFavorites, addFavorite, removeFavorite };
