const express = require('express');
const app = express();

// Middlewares
app.use(express.json());
// express.json() permet de lire le body des requêtes POST en JSON

// Routes
const userRoutes = require('./src/routes/user.routes');
app.use('/users', userRoutes);

const listingRoutes = require('./src/routes/listing.routes');
app.use('/listings', listingRoutes);

const bookingRoutes = require('./src/routes/booking.routes');
app.use('/bookings', bookingRoutes);

const commentRoutes = require('./src/routes/comment.routes');
app.use('/comments', commentRoutes);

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