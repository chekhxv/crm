const { sign } = require("jsonwebtoken");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const { config } = require("../../../config/jwtConfig");
const bcrypt = require('bcrypt');


module.exports.authenficateUser = async function (req, res) {
  try {
    if(req.body.login==undefined||req.body.login==null||req.body.password==undefined||req.body.password==null){
      throw new Error("Некорректный логин или пароль");
    }
    const data = await db.query(
      `SELECT id, password
      FROM users
      WHERE login = $1`, [req.body.login]);

    if (!bcrypt.compareSync(req.body.password, data.rows[0].password)) {
      throw new Error("Некорректный логин или пароль");
    }
    const payload = data.rows[0].id;
    const token = sign(
      {
        payload
      },
      config.jwt.secret,
      {
        expiresIn: '1h',
        notBefore: '0',
        algorithm: 'HS256',
        audience: config.jwt.audience,
        issuer: config.jwt.issuer
      }
    );
    res.status(200).json({ token: `Bearer ${token}` });
  } catch (e) {
    errorHandler(res, e);
  }
};
//JOIN roles r
// ON r.id = u.role
