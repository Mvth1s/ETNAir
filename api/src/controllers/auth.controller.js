const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

// POST /auth/register - Register a new user
const register = async (req, res) => {
  const { firstName, lastName, email, password, userType, phone } = req.body;
  console.log("REGISTER HIT");
  console.log("HEADERS:", req.headers);
  console.log("BODY:", req.body); 

  if (!firstName || !lastName || !email || !password || !userType || !phone) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);
    

    const user = await prisma.user.create({
      data: { firstName, lastName, email, password: hashedPassword, userType, phone },
      select: { id: true, firstName: true, lastName: true, email: true, userType: true, phone: true }
    });

    return res.status(201).json({ message: 'User created successfully', user });
  } catch (err) {
    console.log("REGISTER ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

// POST /auth/login - Login and get JWT token
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Compare the provided password with the hashed one
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, userType: user.userType },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, userType: user.userType }
    });
  } catch (err) {
    console.log("LOGIN ERROR:", err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { register, login };