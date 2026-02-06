const moment = require('moment');

class DateUtils {
  static now(format = 'YYYY-MM-DD HH:mm:ss.SSS') {
    const currentDate = new Date();
    return DateUtils.format(currentDate, format);
  }

  static format(date = '', format = 'YYYY-MM-DD HH:mm:ss.SSS') {
    return moment(date).format(format);
  }
}

module.exports = DateUtils;
