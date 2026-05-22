const express = require('express');
const app = express();
const cors = require('cors');

// Middlewares

app.use(express.json());
// express.json() permet de lire le body des requêtes POST en JSON

const allowedOrigins = [
  "http://localhost:5173",
  "http://172.16.248.210:5173",
  "http://172.16.248.60:5173",
  "http://172.25.152.49:5173"
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Routes
const userRoutes = require('./src/routes/user.routes');

app.use('/users', userRoutes);

const roomRoutes = require('./src/routes/room.routes');
app.use('/rooms', roomRoutes);

const bookingRoutes = require('./src/routes/booking.routes');
app.use('/bookings', bookingRoutes);

const reviewRoutes = require('./src/routes/review.routes');
app.use('/reviews', reviewRoutes);

const availabilityRoutes = require('./src/routes/availability.routes');
app.use('/availabilities', availabilityRoutes)

const authRoutes = require('./src/routes/auth.routes');
app.use('/auth', authRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Hello, ETNAir!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));