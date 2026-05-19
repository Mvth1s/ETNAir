const prisma = require('../config/prisma');

// GET /rooms - Fetch all rooms
const getAllRooms = async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } }
        // include: on récupère aussi les infos de l'utilisateur lié
      }
    });
    return res.status(200).json(rooms);
  } catch (err) {
    console.log("GET ALL ROOMS ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// GET /rooms/:id - Fetch a single room
const getRoomById = async (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const room = await prisma.room.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    return res.status(200).json(room);
  } catch (err) {
    console.log("GET ROOM BY ID ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /rooms - Create a new room (requires JWT)
const createRoom = async (req, res) => {
  const {
    title,
    description,
    price,
    numberOfRooms,
    latitude,
    longitude,
    address
  } = req.body;

  const userId = req.user.id; // Comes from JWT middleware

  if (!title || price === undefined) {
    return res.status(400).json({ error: 'Title and price are required' });
  }

  if (isNaN(parseFloat(price)) || parseFloat(price) < 0) {
    return res.status(400).json({ error: 'Price must be a positive number' });
  }

  try {
    const room = await prisma.room.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        numberOfRooms: numberOfRooms ? parseInt(numberOfRooms) : null,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address,
        userId
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    return res.status(201).json(room);
  } catch (err) {
    console.log("CREATED ROOM ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

//PUT update room
const updateRoom = async (req, res) => {
  const id = parseInt(req.params.id);

  console.log("UPDATE ROOM HIT");

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  const { title, description, price } = req.body;

  try {
    const existingRoom = await prisma.room.findUnique({
      where: { id }
    });

    if (!existingRoom) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const updatedRoom = await prisma.room.update({
      where: { id },
      data: {
        title: title ?? existingRoom.title,
        description: description ?? existingRoom.description,
        price: price !== undefined ? parseFloat(price) : existingRoom.price
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    return res.status(200).json({
      message: 'Room updated successfully',
      room: updatedRoom
    });

  } catch (err) {
    console.log("UPDATE ROOM ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

//DELETE /rooms/:id - delete a room

const deleteRoom = async(req, res) => {

  const id = parseInt(req.params.id);

  if(isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  try {
    const room = await prisma.room.findUnique({
    where: { id }
  });

  if (!room) {
    return res.status(404).json({error: 'Room not found'})
  }
      await prisma.room.delete({
        where: {id}
      })
     
      return res.status(200).json({
        message: 'Room deleted successfully',
        deleteRoom: {
          title: room.title,
          price: room.price
        }
      });

  } catch (err) {
    console.log("DELETE ROOM ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom };
