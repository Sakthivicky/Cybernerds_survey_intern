// test-mongodb.js
require('dotenv').config(); // must be at the very top

console.log('MONGODB_URI:', process.env.MONGODB_URI);

const mongoose = require('mongoose');

if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI is not set. Check your .env file.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected!'))
  .catch(err => console.error('Mongo connection failed:', err));
