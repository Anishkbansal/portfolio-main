const mongoose = require('mongoose');
const { getMongoStatus } = require('../config/db');

exports.getHealth = (req, res) => {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  res.json({
    status: 'online',
    timestamp: new Date(),
    database: {
      status: getMongoStatus(),
      code: readyState,
      readableState: states[readyState] || 'Unknown'
    },
    uptime: process.uptime()
  });
};
