const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const { isEmpty } = require("lodash");
const generateGroupFieldsFilterString = require("../../../utils/generateGroupFieldsFilterString");
const generateDataUpdateString = require("../../../utils/generateDataUpdateString");

module.exports.getAllGroups = async function (req, res) {
  try {
    if (!isEmpty(req.query.type_id)) {
      var searchByFieldsString = isEmpty(generateGroupFieldsFilterString(req.query).join(" AND ")) ? '' : 'AND ' + generateGroupFieldsFilterString(req.query).join(" AND ");
      if (isEmpty(req.query.fts)) {
        const data = await db.query(
          `SELECT id, is_draft, name, 
          data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
          data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
          data_c    || data_d    || data_e    || data_f AS data 
          FROM groups WHERE type_id = $1 ${searchByFieldsString}
                LIMIT $2
                OFFSET $3
                `, [req.query.type_id, req.query.limit, req.query.offset])
        res.status(200).json(data.rows);
      } else {
        const data = await db.query(
          `SELECT id, is_draft, name,
          data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
          data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
          data_c    || data_d    || data_e    || data_f AS data 
          FROM groups WHERE type_id = $1 ${searchByFieldsString} AND (
                to_tsvector('russian', CONCAT(
        name::text , ' ' ,
        data_0::text , ' ' ,
        data_1::text , ' ' ,
        data_2::text , ' ' ,
        data_3::text , ' ' ,
        data_4::text , ' ' ,
        data_5::text , ' ' ,
        data_6::text , ' ' ,
        data_7::text , ' ' ,
        data_8::text , ' ' ,
        data_9::text , ' ' ,
        data_a::text , ' ' ,
        data_b::text , ' ' ,
        data_c::text , ' ' ,
        data_d::text , ' ' ,
        data_e::text , ' ' ,
        data_f::text) ) @@ to_tsquery('russian', $4))	  
		ORDER BY ts_rank(to_tsvector('russian', CONCAT(
    name::text , ' ' , 
    data_0::text , ' ' ,
    data_1::text , ' ' ,
    data_2::text , ' ' ,
    data_3::text , ' ' ,
    data_4::text , ' ' ,
    data_5::text , ' ' ,
    data_6::text , ' ' ,
    data_7::text , ' ' ,
    data_8::text , ' ' ,
    data_9::text , ' ' ,
    data_a::text , ' ' ,
    data_b::text , ' ' ,
    data_c::text , ' ' ,
    data_d::text , ' ' ,
    data_e::text , ' ' ,
    data_f::text)), to_tsquery('russian', $4)) DESC
    LIMIT $2 OFFSET $3;
                 `, [req.query.type_id, req.query.limit, req.query.offset, req.query.fts.replaceAll(" ", " & ")]);
        res.status(200).json(data.rows);
      }
    } else throw new Error("Обязательный параметр отсутствует!");

  } catch (e) {
    errorHandler(res, e);
  }
};
module.exports.getGroupsCount = async function (req, res) {
  try {
    if (!isEmpty(req.query.type_id)) {
      var searchByFieldsString = isEmpty(generateGroupFieldsFilterString(req.query).join(" AND ")) ? '' : 'AND ' + generateGroupFieldsFilterString(req.query).join(" AND ");
      if (isEmpty(req.query.fts)) {
        const data = await db.query(
          `SELECT COUNT(*) FROM groups WHERE type_id = $1 ${searchByFieldsString}
                `, [req.query.type_id])
        res.status(200).json({ count: data.rows[0].count });
      } else {
        //let searchString = '_' + req.query.fts + '_';
        const data = await db.query(
          `SELECT COUNT(*)
          FROM groups WHERE type_id = $1 ${searchByFieldsString} AND (
                to_tsvector('russian', CONCAT(
        name::text , ' ' ,
        data_0::text , ' ' ,
        data_1::text , ' ' ,
        data_2::text , ' ' ,
        data_3::text , ' ' ,
        data_4::text , ' ' ,
        data_5::text , ' ' ,
        data_6::text , ' ' ,
        data_7::text , ' ' ,
        data_8::text , ' ' ,
        data_9::text , ' ' ,
        data_a::text , ' ' ,
        data_b::text , ' ' ,
        data_c::text , ' ' ,
        data_d::text , ' ' ,
        data_e::text , ' ' ,
        data_f::text) ) @@ to_tsquery('russian', $2))
                 `, [req.query.type_id, req.query.fts.replaceAll(" ", " & ")]
        )
        res.status(200).json({ count: data.rows[0].count });
      }
    } else throw new Error("Обязательный параметр отсутствует!");

  } catch (e) {
    console.log(e)
    errorHandler(res, e);
  }
};
module.exports.getGroupById = async function (req, res) {
  try {
    if (req.params.id != undefined) {
      const data = await db.query(
        `SELECT id, is_draft, name, type_id,
        data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
        data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
        data_c    || data_d    || data_e    || data_f AS data 
        FROM groups WHERE id = $1`, [req.params.id]);
      res.status(200).json(data.rows[0]);
    } else throw new Error("Обязательный параметр отсутствует!");

  } catch (e) {
    errorHandler(res, e);
  }


};
module.exports.createGroup = async function (req, res) {
  try {
    const data = await db.query(`INSERT INTO groups (type_id, name) VALUES ($1, $2) 
        RETURNING id;`, [req.body.type_id, req.body.name]);
    res.status(200).json(data.rows[0]);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateGroup = async function (req, res) {
  try {
    if (!isEmpty(req.body)) {
      const { name, is_draft } = req.body;
      const updates = [];
      if (name !== undefined) {
        updates.push(`name = '${name}'`);
      }
      if (is_draft !== undefined) {
        updates.push(`is_draft = '${is_draft}'`);
      }
      const data_update_string = isEmpty(generateDataUpdateString(req.body).join("")) ? '' : ',' + generateDataUpdateString(req.body);
      const data = await db.query(`
        UPDATE groups SET 
        ${updates.join(", ")}
        ${data_update_string} 
        WHERE id = $1;`, [req.params.id]);
      res.status(200).json(data.rows[0]);
    } else throw new Error("Пустой запрос!")
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deleteGroupById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM groups WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Группа не найдена" });
    } else {
      res.status(200).json({ message: "Группа удалёна" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};