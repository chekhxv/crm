const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllPersonTypes = async function (req, res) {
  try {
    const data = await db.query(
      `
      SELECT * FROM person_types ORDER BY name ASC;
      `
    );

    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getPersonTypeById = async function (req, res) {
  try {
    const data = await db.query(`
            SELECT * FROM person_types WHERE id = $1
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

module.exports.createPersonType = async function (req, res) {
  try {
    const data = await db.query(
      'INSERT INTO person_types (name) VALUES ($1) RETURNING id',
      [req.body.name]
    )
    res.status(201).json(data.rows[0]);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updatePersonType = async function (req, res) {
  try {
    const data = await db.query(
      'UPDATE person_types SET name = $2 WHERE id = $1 RETURNING id',
      [req.params.id, req.body.name]
    )
    
    if (data.rowCount === 0) {
        res.status(404).json({ message: "Категория не найдена" });
      } else {
        res.status(204).json({ message: "Успешно обновлено." });
      }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deletePersonType = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM person_types WHERE id = $1 RETURNING id',
      [req.params.id]
    )
    
    if (data.rowCount === 0) {
        res.status(404).json({ message: "Категория не найдена" })
      } else {
        res.status(204).json({ message: "Категория удалена" });
      }
  } catch (e) {
    errorHandler(res, e);
  }
};

