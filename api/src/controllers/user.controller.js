const prisma = require('../config/prisma');

// GET /users - Fetch all users
const getAllUsers = async (req, res) => {
  
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        userType: true,
        avatarUrl: true,
        country: true
      }      // select: on ne retourne pas le password pour des raisons de sécurité
    });
    return res.status(200).json(users);
  } catch (err) {
    console.log("GET ALL USERS ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// GET /user/:id - Fetch a single user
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
        firstName: true,
        lastName: true,
        email: true,
        userType: true,
        phone: true,
        avatarUrl: true,
        birthDate: true,
        gender: true,
        country: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json(user);
  } catch (err) {
    console.log("GET USER BY ID ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};



// PUT /users/:id - Update a user
const updateUser = async (req, res) => {

  const id = parseInt(req.params.id);
  const { firstName, lastName, email, userType, phone, avatarUrl, birthDate, gender, country } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });

    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const validUserTypes = ['admin', 'client'];
    const validGenders = ['male', 'female', 'other'];

    const safeExistingUserType = validUserTypes.includes(existingUser.userType)
      ? existingUser.userType
      : 'client';

    const safeExistingGender = validGenders.includes(existingUser.gender)
      ? existingUser.gender
      : null;

    const normalizedUserType = req.body.hasOwnProperty('userType')
      ? (validUserTypes.includes(userType) ? userType : safeExistingUserType)
      : safeExistingUserType;

    const normalizedGender = req.body.hasOwnProperty('gender')
      ? (gender === null ? null : validGenders.includes(gender) ? gender : existingUser.gender)
      : existingUser.gender;

    const normalizedBirthDate = req.body.hasOwnProperty('birthDate')
      ? (birthDate === '' ? existingUser.birthDate : (birthDate ? new Date(birthDate) : null))
      : existingUser.birthDate;

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        firstName:  firstName  ?? existingUser.firstName,
        lastName:   lastName   ?? existingUser.lastName,
        email:      email      ?? existingUser.email,
        userType:   normalizedUserType,
        phone:      phone      ?? existingUser.phone,
        avatarUrl:  avatarUrl  ?? existingUser.avatarUrl,
        birthDate:  normalizedBirthDate,
        gender:     normalizedGender,
        country:    country    ?? existingUser.country
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        userType: true,
        phone: true,
        avatarUrl: true,
        birthDate: true,
        gender: true,
        country: true
      }
    });

    return res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser
    });

  } catch (err) {
    console.log("UPDATE USER ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

//DELETE /users/:id - Delete a user

const deleteUser = async (req, res) => {

  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({error: 'Invalid ID'});
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id }
    });


  if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await prisma.user.delete({
      where: { id }
    })

    return res.status(200).json({
      message: 'User deleted successfully'
    });
  } catch (err) {
    console.log("DELETE USER ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};


module.exports = { getAllUsers, getUserById, updateUser, deleteUser };