const express = require('express');
const app = express();
require('dotenv').config();
const { connectDb } = require('./config/connectionDb');
const cors = require('cors');

const PORT = process.env.PORT || 5000;
connectDb();

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cors());
app.use(express.static('public'));

app.use('/user', require('./routes/user'));
app.use('/recipe', require('./routes/recipe'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'RecipeBook API', database: 'Supabase' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Error starting server:', err);
  } else {
    console.log(`RecipeBook backend is listening on port ${PORT}`);
  }
});
