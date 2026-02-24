const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllLists = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT id, name, is_scale FROM lists ORDER BY name LIMIT $1 OFFSET $2`,
      [req.query.limit, req.query.offset]
    );
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getListById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT id, name, is_scale FROM lists WHERE id = $1`, [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Лист не найден" })
    } else {
      res.status(200).json(data.rows[0])
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createList = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO lists (name, is_scale) VALUES ($1, $2) RETURNING id`, [req.body.name, req.body.is_scale]
    );
    res.status(200).json(data.rows[0])
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateListById = async function (req, res) {
  try {
    const data = await db.query(
      `UPDATE lists SET name = $1, is_scale = $2 WHERE id = $3 RETURNING id`,
      [req.body.name, req.body.is_scale, req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Лист не найден" })
    } else {
      res.status(200).json({ message: "Лист обновлён" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deleteListById = async function (req, res) {
  try {
    const data = await db.query(
      `DELETE FROM lists WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Лист не найден" })
    } else {
      res.status(200).json({ message: "Лист удалён" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};