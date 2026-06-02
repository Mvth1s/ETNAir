const express = require('express');
const app = express();
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

// Middlewares

app.use(express.json());
// express.json() permet de lire le body des requêtes POST en JSON

const allowedOrigins = [
  "http://localhost:5173",
  "http://172.16.248.210:5173",
  "http://172.16.248.210:8080",
  "http://172.16.248.60:5173",
  "http:172.16.248.60:8080",
  "http://172.25.152.49:5173"
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ETNAir API',
      version: '1.0.0'
    },
    servers: [
      { url: 'http://localhost:3000' }
    ]
  },
  apis: ['./src/routes/*.js']
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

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
app.use('/availabilities', availabilityRoutes);

const authRoutes = require('./src/routes/auth.routes');
app.use('/auth', authRoutes);

const favoriteRoutes = require('./src/routes/favorite.routes');
app.use('/favorites', favoriteRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Hello, ETNAir!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0' ,() => console.log(`Server running on port ${PORT}`));
