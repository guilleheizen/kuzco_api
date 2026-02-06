class QueryResultUtils {
  static isEmpty(value) {
    return (value == null || Object.keys(value).length === 0);
  }
}

module.exports = QueryResultUtils;
