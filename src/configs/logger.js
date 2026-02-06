const winston = require('winston');
const path = require('path');
require('winston-daily-rotate-file');

const environment = process.env.NODE_ENV;
const formatTimestamp = 'DD-MM-YYYY HH:mm:ss.SSS';

const syntaxMessage = winston.format.printf(({ level, message, timestamp, file }) => {
  const nameFile = file == null ? '' : `[${file}]`;
  return `${level} ${timestamp} ${nameFile} - ${message}`;
});

const loggerOptionsProd = {
  level: 'http',
  format: winston.format.combine(
    winston.format.timestamp({ format: formatTimestamp }),
    winston.format.splat(),
    syntaxMessage,
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.DailyRotateFile({
      filename: path.join(__dirname, '/../logs/muni-error-%DATE%.log'),
      level: 'error',
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
    }),
    new winston.transports.DailyRotateFile({
      filename: path.join(__dirname, '/../logs/muni-%DATE%.log'),
      maxSize: '20m',
      maxFiles: '14d',
      zippedArchive: true,
    }),
  ],
};

const loggerOptionsDev = {
  level: 'http',
  format: winston.format.combine(
    winston.format.colorize({ all: true }),
    winston.format.timestamp({ format: formatTimestamp }),
    winston.format.splat(),
    syntaxMessage,
  ),
  transports: [new winston.transports.Console()],
};

const loggerOptions = environment === 'production' ? loggerOptionsProd : loggerOptionsDev;

winston.loggers.add(environment, loggerOptions);
const winstonInstance = winston.loggers.get(environment);

winstonInstance.init = (module) => {
  const pathList = module.id.split('/');
  let add = false;

  const reducedPath = pathList.filter((element) => {
    if (!add && element === 'src') add = true;
    return add;
  });

  const formattedPath = (reducedPath.length > 0) ? reducedPath.join('/') : module.id;
  return winstonInstance.child({ file: formattedPath });
};

module.exports = winstonInstance;
