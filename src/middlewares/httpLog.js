const morgan = require('morgan');
const logger = require('../configs/logger');

const httpLog = morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  {
    stream: {
      write: (message) => logger.http(message.trim()),
    },
  },
);

module.exports = httpLog;
