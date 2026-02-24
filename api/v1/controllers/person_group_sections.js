const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllPersonGroupSections = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT id, row, name FROM person_group_sections`
    );
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getPersonGroupSectionById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT id, row, name FROM person_group_sections WHERE id = $1`, [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Секция не найдена" })
    } else {
      res.status(200).json(data.rows[0])
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createPersonGroupSection = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO person_group_sections (row, name) VALUES ($1, $2) RETURNING id`, [req.body.row, req.body.name]
    );
    res.status(200).json(data.rows[0])
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updatePersonGroupSectionById = async function (req, res) {
  try {
    const data = await db.query(
      `UPDATE person_group_sections SET row = $1, name = $2 WHERE id = $3 RETURNING id`,
      [req.body.row, req.body.name, req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Секция не найдена" })
    } else {
      res.status(200).json({ message: "Секция обновлена" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deletePersonGroupSectionById = async function (req, res) {
  try {
    const data = await db.query(
      `DELETE FROM person_group_sections WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Секция не найдена" })
    } else {
      res.status(200).json({ message: "Секция удалена" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};
