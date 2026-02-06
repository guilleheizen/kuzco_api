class DatabaseQueryUtils {
  static generateOffset(pageNumber, pageSize) {
    if (pageNumber > 1) return pageSize * (pageNumber - 1);
    return 0;
  }

  static generateLimit(pageNumber, pageSize) {
    if (pageNumber > 1) {
      const offset = pageSize * (pageNumber - 1);
      return {
        offset,
        page: parseInt(pageNumber, 10),
        size: parseInt(pageSize, 10),
      };
    }
    return {
      offset: 0,
      page: parseInt(pageNumber, 10),
      size: parseInt(pageSize, 10),
    };
  }

  static getTotalPages(totalRows, pageSize) {
    let totalPages = totalRows / pageSize;
    if (totalRows % pageSize !== 0) totalPages += 1;
    return Math.trunc(totalPages);
  }

  static likeQuery(fields, query) {
    if (!query) return '';
    const searchQueryWithoutDigits = query.replace(/[^A-Za-z0-9@.\sáéíóúÁÉÍÓÚñÑüÜ¿¡!?,;-]/g, '');
    if (searchQueryWithoutDigits.length < 1) return '';
    let sqlQuery = '';
    for (let i = 0; i < fields.length; i += 1) {
      sqlQuery += `${i === 0 ? '' : 'OR'} ${fields[i]} LIKE '%${searchQueryWithoutDigits}%' `;
    }
    return sqlQuery;
  }

  static orderQuery(field, order) {
    return `ORDER BY ${field} ${order === 'ASC' ? order : 'DESC'}`;
  }

  static buildWhere(conditions) {
    if (!conditions) return '';
    const conditionWithAnd = conditions.join(' AND ');
    return ` WHERE ${conditionWithAnd}`;
  }
}

module.exports = DatabaseQueryUtils;
