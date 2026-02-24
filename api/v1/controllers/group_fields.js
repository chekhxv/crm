const validator = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const filterFields = require("../../../utils/filterFields");
module.exports.getAllGroupFields = async function (req, res) {
  try {
    if (req.query.group_type_id === undefined || !validator.isUUID(req.query.group_type_id)) {
      throw new Error("Обязательный параметр отсутствует или не соответствует типу");
    }
    const data = await db.query(
      `SELECT * FROM group_fields_view WHERE group_type_id = $2 AND ($1::bool IS NULL OR is_field = $1) ORDER BY position ASC;`,
      [req.query.is_field, req.query.group_type_id]
    );
    // data.rows = await filterFields(req, res, data.rows);
    res.status(200).json(data.rows);
  } catch (e) {
    console.log(e)
    errorHandler(res, e);
  }
};

module.exports.getGroupFieldById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT * FROM group_fields_view WHERE id = $1`,
      [req.params.id]
    );
    data.rows = await filterFields(req, res, data.rows);
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Поле не найдено" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateGroupField = async function (req, res) {
  try {
    var tableName = validator.isUUID(req.params.id) ? "group_fields" : "system_group_fields";
    const data = await db.query(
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
      group_type_id = $13, 
      width = $14, 
      position = $15, 
      is_hidden = $16 
      WHERE id = $17
      RETURNING id
      `, [req.body.is_required, req.body.name, req.body.placeholder, req.body.help, req.body.section_id, req.body.row,
    req.body.col, req.body.type, req.body.list_id, req.body.is_multi, req.body.is_auto, req.body.auto,
    req.body.group_type_id, req.body.width, req.body.position, req.body.is_hidden, req.params.id]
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

module.exports.createGroupField = async function (req, res) {
  try {
    const data = await db.query(
      `
      INSERT INTO group_fields (
      is_required, name, placeholder, help, section_id, row, col, type, list_id, is_multi, is_auto, auto,
      group_type_id, width, position, is_hidden) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
      RETURNING id
      `, [req.body.is_required, req.body.name, req.body.placeholder, req.body.help, req.body.section_id, req.body.row,
    req.body.col, req.body.type, req.body.list_id, req.body.is_multi, req.body.is_auto, req.body.auto,
    req.body.group_type_id, req.body.width, req.body.position, req.body.is_hidden]
    );
    res.status(200).json(data.rows[0])
  } catch (e) {
    errorHandler(res, e);
  }

};

module.exports.deleteGroupFieldById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM group_fields WHERE id = $1 RETURNING id',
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
