const express = require('express');
const app = express();

// Middlewares
app.use(express.json());
// express.json() permet de lire le body des requêtes POST en JSON

// Routes
const userRoutes = require('./src/routes/user.routes');
app.use('/users', userRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Hello, ETNAir!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));