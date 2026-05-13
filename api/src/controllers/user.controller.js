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

// POST /users - Create a new user
const createUser = async (req, res) => {
  const { name, email, password, userType } = req.body;
  // req.body contient les données envoyées par le client en JSON

  if (!name || !email || !password || !userType) {
    return res.status(400).json({ error: 'All fields are required' });
    // 400 Bad Request : le client a mal formulé sa requête
  }

  try {
    const user = await prisma.user.create({
      data: { name, email, password, userType },
      select: { id: true, name: true, email: true, userType: true }
      // on ne retourne pas le password dans la réponse
    });
    return res.status(201).json(user);
    // 201 Created : la ressource a bien été créée
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Email already in use' });
      // P2002 : code d'erreur Prisma pour une contrainte d'unicité violée (email dupliqué)
      // 409 Conflict : la ressource existe déjà
    }
    return res.status(500).json({ error: 'Error creating user' });
    // 500 Internal Server Error : erreur inattendue côté serveur
  }
};

module.exports = { getAllUsers, createUser };