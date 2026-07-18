const mongoose = require('mongoose');

let mongoStatus = 'Connecting...';

const connectDB = () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mern-3d-portfolio';
  
  mongoose.connect(mongoURI)
    .then(() => {
      mongoStatus = 'Connected';
      console.log('MongoDB successfully connected.');
    })
    .catch((err) => {
      mongoStatus = `Connection Error: ${err.message}`;
      console.error('MongoDB connection error:', err);
    });

  mongoose.connection.on('disconnected', () => {
    mongoStatus = 'Disconnected';
    console.log('MongoDB disconnected.');
  });

  mongoose.connection.on('reconnected', () => {
    mongoStatus = 'Connected';
    console.log('MongoDB reconnected.');
  });
};

const getMongoStatus = () => mongoStatus;

module.exports = { connectDB, getMongoStatus };
