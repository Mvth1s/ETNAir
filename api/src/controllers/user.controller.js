const prisma = require('../config/prisma');

// GET /users - Fetch all users
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, userType: true }
      // select: on ne retourne pas le password pour des raisons de sécurité
    });
    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching users' });
  }
};

// GET /bookings/:id - Fetch a single user
const getUserById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        userType: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (err) {
    return res.status(500).json({ error: 'Error fetching user' });
  }
};

module.exports = { getAllUsers, getUserById };