const { isEmpty } = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const bcrypt = require('bcrypt');
module.exports.getUserById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT id, login, role FROM users WHERE id = $1`,
      [req.params.id]
    );

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Пользователь не найден" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateUser = async function (req, res) {
  try {
    const data = await db.query(
      `UPDATE users SET 
       login = $2,
       password = $3,
       role = $4
       WHERE id = $1     
       ` ,[req.params.id, req.body.login, bcrypt.hashSync(req.body.password,8), req.body.role]
    )
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Пользователь не найден" })
    } else {
      res.status(200).json({ message: "Пользователь обновлён" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createUser = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO users (id, login, password, role) VALUES ($1, $2, $3, $4)      
       RETURNING id`
      , [req.body.person_id, req.body.login, bcrypt.hashSync(req.body.password, 8), req.body.role]
    );
    res.status(200).json(data.rows)
  } catch (e) {
    errorHandler(res, e);
  }

};

module.exports.deleteUserById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Пользователь не найден" });
    } else {
      res.status(200).json({ message: "Пользователь удалён" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};