const { isNil } = require("lodash");
const { isUUID } = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllOptions = async function (req, res) {
  try {
    if (!isNil(req.query.list_id) && isUUID(req.query.list_id)) {
      const data = await db.query(
        `SELECT id, list_id, name, score FROM options WHERE list_id = $1 ORDER BY score, name`,
        [req.query.list_id]
      );
      res.status(200).json(data.rows);
    } else throw new Error("Обязательный параметр отсутствует!")
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getOptionById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT * FROM options WHERE id = $1`, [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Опция не найдена" })
    } else {
      res.status(200).json(data.rows[0])
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createOption = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO options (list_id, name, score) VALUES ($1, $2, $3) RETURNING id`,
      [req.body.list_id, req.body.name, req.body.score]
    );
    res.status(200).json(data.rows[0])
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateOptionById = async function (req, res) {
  try {
    const data = await db.query(
      `UPDATE options SET name = $1, score = $2 WHERE id = $3 RETURNING id`,
      [req.body.name, req.body.score, req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Опция не найдена" })
    } else {
      res.status(200).json({ message: "Опция обновлена" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deleteOptionById = async function (req, res) {
  try {
    const data = await db.query(
      `DELETE FROM options WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Опция не найдена" })
    } else {
      res.status(200).json({ message: "Опция удалена" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};