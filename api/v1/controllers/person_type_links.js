const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getPersonTypeLinks = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT l.*
      FROM person_type_links l
      WHERE ($1::UUID IS NULL OR $1 = l.person_id)
      AND ($2::UUID IS NULL OR $2 = l.type_id);
      `,
      [req.query.person_id, req.query.type_id]
    );

    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createPersonTypeLink = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO person_type_links (person_id, type_id)
       VALUES ($1, $2) 
       ON CONFLICT DO NOTHING
       RETURNING person_id`, [req.params.person_id, req.params.type_id])

    if (data.rowCount === 0) {
      res.status(409).json({ message: "Связь уже существует" })
    } else {
      res.status(200).json({ message: "Связь создана" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deletePersonTypeLink = async function (req, res) {
  try {
    const data = await db.query('DELETE FROM person_type_links WHERE person_id = $1 AND type_id = $2 RETURNING person_id',
      [req.params.person_id, req.params.type_id])

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Связь не найдена" })
    } else {
      res.status(200).json({ message: "Связь удалена" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};
