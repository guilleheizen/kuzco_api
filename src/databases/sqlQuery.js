const { DatabaseQueryUtils } = require('../utils');

class SqlQuery {
  constructor() {
    this.paramNum = 0;
    this.conditions = [];
    this.conditionValues = [];
    this.orderBy = null;
    this.limitOffset = null;
    this.select = '';
    this.from = '';
  }

  get index() {
    this.paramNum += 1;
    return this.paramNum;
  }

  addCondition(clause, value) {
    this.conditions.push(clause);

    if (value != null) {
      this.conditionValues.push(value);
    }
  }

  build() {
    const whereClause = DatabaseQueryUtils.buildWhere(this.conditions);
    let query = `${this.select} ${this.from} ${whereClause}`;

    if (this.orderBy != null) {
      query += ` ${this.orderBy}`;
    }

    if (this.limitOffset != null) {
      query += ` ${this.limitOffset}`;
    }
    return { query, values: this.conditionValues };
  }
}

module.exports = SqlQuery;
