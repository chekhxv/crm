const e = require("express");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const generateDataUpdateString = require("../../../utils/generateDataUpdateString");
const { isEmpty } = require("validator");
const filterLinks = require("../../../utils/filterLinks");
const generatePersonGroupFieldsFilterString = require("../../../utils/generatePersonGroupFieldsFilterString");

module.exports.getPersonGroupLinks = async function (req, res) {
  try {
    var searchByFieldsString = isEmpty(generatePersonGroupFieldsFilterString(req.query).join(" AND ")) ? '' : 'AND ' + generatePersonGroupFieldsFilterString(req.query).join(" AND ");
    const data = await db.query(
      `SELECT l.person_id, l.group_id, p.name, p.surname, p.patronymic,
      l.data_0    || l.data_1    || l.data_2    || l.data_3    || l.data_4    || l.data_5   || 
      l.data_6    || l.data_7    || l.data_8    || l.data_9    || l.data_a    || l.data_b   || 
      l.data_c    || l.data_d    || l.data_e    || l.data_f AS data 
      FROM person_group_links l
      JOIN persons p ON l.person_id = p.id
      WHERE ($1::UUID IS NULL OR $1 = l.person_id)
      AND ($2::UUID IS NULL OR $2 = l.group_id) ${searchByFieldsString};
      `,
      [req.query.person_id, req.query.group_id]
    );
    //data.rows = await filterLinks(req, res, data.rows);
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createPersonGroupLink = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO person_group_links (person_id, group_id)
       VALUES ($1, $2) 
       ON CONFLICT DO NOTHING
       RETURNING person_id`, [req.params.person_id, req.params.group_id])
    if (data.rowCount === 0) {
      res.status(409).json({ message: "Связь уже существует" })
    } else {
      res.status(200).json({ message: "Связь создана" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deletePersonGroupLink = async function (req, res) {
  try {
    const data = await db.query('DELETE FROM person_group_links WHERE person_id = $1 AND group_id = $2 RETURNING person_id',
      [req.params.person_id, req.params.group_id])
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Связь не найдена" })
    } else {
      res.status(200).json({ message: "Связь удалена" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updatePersonGroupLink = async function (req, res) {
  const client = await db.connect();
  try {
    const updateString = generateDataUpdateString(req.body);
    const data = await client.query(
      `UPDATE person_group_links SET  
         ${updateString}, 
         is_draft = $1
         WHERE person_id = $2 AND group_id = $3
         RETURNING person_id`, [req.body.is_draft, req.params.person_id, req.params.group_id])
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Связь не найдена" })
    } else {
      res.status(200).json({ message: "Связь обновлена" });
    }
  } catch (e) {
    errorHandler(res, e);
  } finally {
    client.release()
  }
};