const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllActivities = async function (req, res) {
  try {
    let name = req.query.name ? `%${req.query.name.trim()}%` : ''
    let isParentSet = 'parent_id' in req.query ? true : false
    if (req.query.parent_id == 'null') req.query.parent_id = null

    const data = await db.query(
      `SELECT * FROM activities
      WHERE ($1::date IS NULL OR start_period >= $1)
      AND ($2::date IS NULL OR start_period <= $2)
      AND ($3::date IS NULL OR end_period >= $3)
      AND ($4::date IS NULL OR end_period <= $4)
      AND ($6 IS false OR $5::UUID IS null AND parent_id IS NULL OR parent_id = $5::UUID)
      AND ($7 = '' OR name ILIKE $7)
      ORDER BY start_period DESC NULLS LAST, end_period ASC, start_time DESC NULLS LAST, end_time ASC
      LIMIT $8 OFFSET $9;
       `, [req.query.start_period_from, req.query.start_period_to,
    req.query.end_period_from, req.query.end_period_to, req.query.parent_id, isParentSet, name, req.query.limit, req.query.offset])

    res.status(200).json(data.rows);

  } catch (e) {
    errorHandler(res, e);
  }
};
module.exports.getActivitiesCount = async function (req, res) {
  try {
    let name = req.query.name ? `%${req.query.name.trim()}%` : ''
    let isParentSet = 'parent_id' in req.query ? true : false
    if (req.query.parent_id == 'null') req.query.parent_id = null

    const data = await db.query(
      `SELECT COUNT(*) FROM activities
      WHERE ($1::date IS NULL OR start_period >= $1)
      AND ($2::date IS NULL OR start_period <= $2)
      AND ($3::date IS NULL OR end_period >= $3)
      AND ($4::date IS NULL OR end_period <= $4)
      AND ($6 IS false OR $5::UUID IS null AND parent_id IS NULL OR parent_id = $5::UUID)
      AND ($7 = '' OR name ILIKE $7::text);
       `, [req.query.start_period_from, req.query.start_period_to,
    req.query.end_period_from, req.query.end_period_to, req.query.parent_id, isParentSet, name])

    res.status(200).json(data.rows[0]);

  } catch (e) {
    errorHandler(res, e);
  }
};
module.exports.getActivityById = async function (req, res) {
  try {
    if (req.params.id) {
      const data = await db.query(
        `SELECT * FROM activities WHERE id = $1`, [req.params.id]);
      res.status(200).json(data.rows[0]);
    } else throw new Error("Обязательный параметр отсутствует!");

  } catch (e) {
    errorHandler(res, e);
  }


};
module.exports.createActivity = async function (req, res) {
  try {
    const data = await db.query(`INSERT INTO activities (parent_id, name, start_period, end_period, start_time, end_time)
         VALUES ($1, $2, $3::date, $4::date, $5::timestamp, $6::timestamp) 
        RETURNING id;`, [req.body.parent_id, req.body.name, req.body.start_period, req.body.end_period,
    req.body.start_time, req.body.end_time]);
    res.status(200).json(data.rows[0]);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateActivity = async function (req, res) {
  try {
    const data = await db.query(
      `UPDATE activities SET 
        parent_id = $1, 
        name = $2,
        start_period = $3,
        end_period = $4,
        start_time = $5,
        end_time = $6
        WHERE id = $7
         RETURNING id`,
      [req.body.parent_id, req.body.name, req.body.start_period, req.body.end_period,
      req.body.start_time, req.body.end_time, req.params.id]
    );
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Мероприятие не найдено" })
    } else {
      res.status(200).json({ message: "Мероприятие обновлено" })
    }
  } catch (e) {
    errorHandler(res, e);
  }
};


// TODO: UPDATE или DELETE в таблице "activities" нарушает ограничение внешнего ключа "fk_participations_activities" таблицы "participations" MStr::DONE
module.exports.deleteActivityById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM activities WHERE id = $1',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Мероприятие не найдено" });
    } else {
      res.status(200).json({ message: "Мероприятие удалено" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};