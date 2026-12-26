const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || !mongoUri.trim()) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  const connection = await mongoose.connect(mongoUri);
  console.log(
    `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
  );
  return connection;
};

module.exports = connectDB;
