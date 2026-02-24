const { isEmpty } = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");
const generateDataUpdateString = require("../../../utils/generateDataUpdateString");
const generateFieldsFilterString = require("../../../utils/generateFieldsFilterString");

module.exports.getAllPersons = async function (req, res) {
  try {
    var searchByFieldsString = isEmpty(generateFieldsFilterString(req.query).join(" AND ")) ? '' : 'WHERE ' + generateFieldsFilterString(req.query).join(" AND ");
    if (req.query.fts == undefined || isEmpty(req.query.fts)) {
      const data = await db.query(`
      SELECT 
      id, is_draft, name, surname, patronymic, birthdate,
        data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
        data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
        data_c    || data_d    || data_e    || data_f AS data 
      FROM persons ${searchByFieldsString} LIMIT $1 OFFSET $2;`,
        [req.query.limit, req.query.offset]);
      res.status(200).json(data.rows);
    } else {
      searchByFieldsString = isEmpty(searchByFieldsString)? 'WHERE ': searchByFieldsString + ' AND ';
      const data = await db.query(`
        SELECT 
        id, is_draft, name, surname, patronymic, birthdate::text,
          data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
          data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
          data_c    || data_d    || data_e    || data_f AS data 
        FROM persons 
        ${searchByFieldsString}
        to_tsvector('russian', CONCAT(
        name::text , ' ' ,
        surname::text , ' ' , 
        patronymic::text , ' ' , 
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
        data_f::text) ) @@ to_tsquery('russian', $3)	  
		ORDER BY ts_rank(to_tsvector('russian', CONCAT(
    name::text , ' ' , 
    surname::text , ' ' , 
    patronymic::text , ' ' , 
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
    data_f::text)), to_tsquery('russian', $3)) DESC
    LIMIT $1 OFFSET $2;`,
    [req.query.limit, req.query.offset, req.query.fts.replaceAll(" "," & ")]);
    res.status(200).json(data.rows);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};


module.exports.getPersonById = async function (req, res) {
  try {
    const data = await db.query(
      `
        SELECT id, is_draft, name, surname, patronymic, birthdate,
        data_0    || data_1    || data_2    || data_3    || data_4    || data_5   || 
        data_6    || data_7    || data_8    || data_9    || data_a    || data_b   || 
        data_c    || data_d    || data_e    || data_f AS data 
        FROM persons WHERE id = $1
        `,
      [req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Человек не найден" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createPerson = async function (req, res) {
  try {

    const data = await db.query(`INSERT INTO persons (is_draft) VALUES (true) RETURNING id;`);

    res.status(200).json(data.rows[0]);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updatePerson = async function (req, res) {
  try {
    const { name, surname, patronymic, birthdate, ...data } = req.body;
    const updates = [];
    //console.log('ID = '+ req.params.id);
    if (name !== undefined) {
      updates.push(name==null?`name = NULL`:`name = '${name}'`);
    }
    if (surname !== undefined) {
      updates.push(surname==null?'surname = NULL':`surname = '${surname}'`);
    }
    if (patronymic !== undefined) {
      updates.push(patronymic==null?'patronymic = NULL':`patronymic = '${patronymic}'`);
    }
    if (birthdate !== undefined) {
      updates.push(birthdate==null?'birthdate = NULL':`birthdate = '${birthdate}'`);
    }
    const data_update_string = isEmpty(generateDataUpdateString(req.body).join("")) ? '' : ',' + generateDataUpdateString(req.body);
    const result = await db.query(
      `
      UPDATE persons
      SET ${updates.join(", ")}
      ${data_update_string} 
      WHERE id = $1`,
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Человек не найден" });
    }
    res.status(200).json({ message: "Человек обновлён" });
  } catch (e) {
    errorHandler(res, e);
  }
};

// получать список таблиц и что-то из них удалять не нужно, это будет делаться через ON DELETE CASCADE
module.exports.deletePerson = async function (req, res) {
  try {
    const personId = req.params.id;

    // Получаем список всех таблиц, где есть колонка person_id
    const { rows: tables } = await db.query(`
      SELECT table_name
      FROM information_schema.columns
      WHERE column_name = 'person_id'
        AND table_schema = 'public'; 
    `);

    // Удаляем записи из всех найденных таблиц
    for (const table of tables) {
      await db.query(`DELETE FROM ${table.table_name} WHERE person_id = $1;`, [
        personId,
      ]);
    }

    const data = await db.query("DELETE FROM persons WHERE id = $1;", [
      personId,
    ]);

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Человек не найден" });
    } else {
      res.status(200).json({ message: "Человек удален" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getPersonsCount = async function (req, res) {
  try {
    var searchByFieldsString = isEmpty(generateFieldsFilterString(req.query).join(" AND ")) ? '' : 'WHERE ' + generateFieldsFilterString(req.query).join(" AND ");
    if (req.query.fts == undefined || isEmpty(req.query.fts)) {
      const data = await db.query(`
      SELECT count(*)
      FROM persons ${searchByFieldsString};`);
      res.status(200).json({ count: data.rows[0].count });
    } else {
      //console.log(['fts:= ' + req.query.fts]);
      searchByFieldsString = isEmpty(searchByFieldsString)? 'WHERE ': searchByFieldsString + ' AND ';
      const data = await db.query(`
        SELECT count(*)
        FROM persons 
        ${searchByFieldsString}
        to_tsvector('russian', CONCAT(
        name::text , ' ' ,
        surname::text , ' ' , 
        patronymic::text , ' ' , 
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
        data_f::text) ) @@ to_tsquery('russian', $1)`,
        [req.query.fts.replaceAll(" "," & ")]);

    res.status(200).json({ count: data.rows[0].count });
  } 
}  catch (e) {
    errorHandler(res, e);
  }
};
