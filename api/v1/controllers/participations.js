const { isNil } = require("lodash");
const { isUUID } = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllParticipations = async function (req, res) {
  try {
    if (!isNil(req.query.activity_id) && isUUID(req.query.activity_id)) {
      const data = await db.query(
        `SELECT DISTINCT ON (prt.person_id) CASE activity_id WHEN $1 THEN prt.status_id ELSE null END AS status_id, prt.person_id, p.name, p.surname, p.birthdate, p.patronymic FROM persons p JOIN participations prt ON
                p.id = prt.person_id 
                WHERE activity_id IN 
                (WITH RECURSIVE r AS(
                SELECT id, parent_id
                FROM activities
                WHERE id = $1

                UNION
                
                SELECT a.id, a.parent_id
                FROM activities a
                JOIN r ON a.parent_id = r.id
                ) SELECT id FROM r)`,
        [req.query.activity_id]
      );
      res.status(200).json(data.rows);
    } else throw new Error("Обязательный параметр отсутствует!")
  } catch (e) {
    console.log(e)
    errorHandler(res, e);
  }
};

module.exports.createOrUpdateParticipation = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO participations (activity_id, person_id, status_id) VALUES ($1, $2, $3)
      ON CONFLICT (activity_id, person_id)
      DO UPDATE SET status_id = EXCLUDED.status_id
      RETURNING *`,
      [req.params.activity_id, req.params.person_id, req.body.status_id]
    );
    res.status(200).json({ message: "Участие записано" })
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.deleteParticipationById = async function (req, res) {
  try {
    const data = await db.query(
      `DELETE FROM participations WHERE activity_id = $1 AND person_id = $2 RETURNING *`,
      [req.params.activity_id, req.params.person_id]
    )
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Участие не найдено" })
    } else {
      res.status(200).json({ message: "Участие удалено" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};