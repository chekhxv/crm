const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const filterTypes = require("../../../utils/filterTypes");

module.exports.getAllGroupTypes = async function (req, res) {
  try {
    const data = await db.query(
      `
      SELECT * FROM group_types ORDER BY name ASC;
      `
    );
    // data.rows = await filterTypes(req, res, data.rows);
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getGroupTypeById = async function (req, res) {
  try {
    const data = await db.query(`
            SELECT * FROM group_types WHERE id = $1
            `, [req.params.id]
    )
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Категория не найдена" })
    } else {
      res.status(200).json(data.rows[0])
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createGroupType = async function (req, res) {
  try {
    const data = await db.query(
      'INSERT INTO group_types (name) VALUES ($1) RETURNING id',
      [req.body.name]
    )
    res.status(200).json(data.rows[0]);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateGroupType = async function (req, res) {
  try {
    const data = await db.query(
      'UPDATE group_types SET name = $2 WHERE id = $1 RETURNING id',
      [req.params.id, req.body.name]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Категория не найдена" });
    } else {
      res.status(200).json({ message: "Успешно обновлено." });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deleteGroupType = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM group_types WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Категория не найдена" })
    } else {
      res.status(200).json({ message: "Категория удалена" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};