const pg = require('pg')
const keys = require('./keys')
pg.types.setTypeParser(pg.types.builtins.DATE, value => value)

const pool = new pg.Pool({
  user: keys.pgUser,
  password: keys.pgPassword,
  host: keys.pgHost,
  port: keys.pgPort,
  database: keys.pgDatabase
})

module.exports = pool