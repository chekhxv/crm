const validator = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllPersonFields = async function (req, res) {
  try {
    var data;

    if (!req.query.person_type_id) {

      data = await db.query(`SELECT * FROM person_fields_view WHERE $1::bool IS NULL OR is_field = $1 ORDER BY position ASC;`,
        [req.query.is_field])

    } else if (req.query.person_type_id == "null") {

      data = await db.query(
        `SELECT * FROM person_fields_view WHERE person_type_id IS NULL AND ($1::bool IS NULL OR is_field = $1) ORDER BY position ASC;`,
        [req.query.is_field]
      );

    } else if (validator.isUUID(req.query.person_type_id)) {

      data = await db.query(
        `SELECT * FROM person_fields_view WHERE person_type_id = $1 AND ($2::bool IS NULL OR is_field = $2) ORDER BY position ASC;`,
        [req.query.person_type_id, req.query.is_field]
      );

    } else {
      throw new Error("Параметр не соответствует типу!");
    }
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getPersonFieldById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT * FROM person_fields_view WHERE id = $1`,
      [req.params.id]
    );

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Поле не найдено" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updatePersonField = async function (req, res) {
  try {
    var tableName = validator.isUUID(req.params.id) ? "person_fields" : "system_person_fields";
    var data = await db.query(
      `
      UPDATE ${tableName} SET 
      is_required = $1,
      name = $2, 
      placeholder = $3,
      help = $4, 
      section_id = $5,
      row = $6, 
      col = $7, 
      type = $8, 
      list_id = $9, 
      is_multi = $10, 
      is_auto = $11, 
      auto = $12,
      person_type_id = $13, 
      width = $14, 
      position = $15, 
      is_hidden = $16
      WHERE id = $17 
      RETURNING id
      `, [req.body.is_required, req.body.name, req.body.placeholder, req.body.help, req.body.section_id, req.body.row,
    req.body.col, req.body.type, req.body.list_id ?? null, req.body.is_multi, req.body.is_auto, req.body.auto,
    req.body.person_type_id ?? null, req.body.width, req.body.position, req.body.is_hidden, req.params.id]
    );

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Поле не найдено" })
    } else {
      res.status(200).json({ message: "Поле обновлено" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createPersonField = async function (req, res) {
  try {
    const data = await db.query(
      `
      INSERT INTO person_fields (
      is_required, name, placeholder, help, section_id, row, col, type, list_id, is_multi, is_auto, auto,
      person_type_id, width, position, is_hidden) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      RETURNING id
      `, [req.body.is_required, req.body.name, req.body.placeholder, req.body.help, req.body.section_id, req.body.row,
    req.body.col, req.body.type, req.body.list_id, req.body.is_multi, req.body.is_auto, req.body.auto,
    req.body.person_type_id, req.body.width, req.body.position, req.body.is_hidden]
    );
    res.status(200).json(data.rows)
  } catch (e) {
    errorHandler(res, e);
  }

};

module.exports.deletePersonFieldById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM person_fields WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Поле не найдено" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

