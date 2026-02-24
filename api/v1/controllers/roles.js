const validator = require("validator");
const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllRoles = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT * FROM roles ORDER BY name ASC;`
    );
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.getRoleById = async function (req, res) {
  try {
    const data = await db.query(
      `SELECT * FROM roles WHERE id = $1`,
      [req.params.id]
    );

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Роль не найдена" });
    } else {
      res.status(200).json(data.rows[0]);
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.updateRole = async function (req, res) {
  try {
    const data = await db.query(
       `UPDATE roles SET 
       name = $1,
       person_access = $2,
       group_access = $3,
       user_access = $4,
       person_section_allow = $5,
       group_section_allow = $6,
       group_type_allow = $7  WHERE id = $8     
       ` ,[req.body.name, req.body.person, req.body.group, req.body.user, req.body.person_section_allow,
        req.body.group_section_allow, req.body.group_type_allow, req.params.id
       ]
    )
    if (data.rowCount === 0) {
      res.status(404).json({ message: "Роль не найдена" })
    } else {
      res.status(200).json({ message: "Роль обновлена" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};

module.exports.createRole = async function (req, res) {
  try {
    const data = await db.query(
      `INSERT INTO roles (name, person_access, group_access, user_access, person_section_allow, group_section_allow,
       group_type_allow) VALUES ($1, $2, $3, $4, $5, $6, $7)      
       RETURNING id`
    , [req.body.name, req.body.person, req.body.group, req.body.user, req.body.person_section_allow,
        req.body.group_section_allow, req.body.group_type_allow]
    );
    res.status(200).json(data.rows)
  } catch (e) {
    errorHandler(res, e);
  }

};

module.exports.deleteRoleById = async function (req, res) {
  try {
    const data = await db.query(
      'DELETE FROM roles WHERE id = $1 RETURNING id',
      [req.params.id]
    )

    if (data.rowCount === 0) {
      res.status(404).json({ message: "Роль не найдена" });
    } else {
      res.status(200).json({ message: "Роль удалена" });
    }
  } catch (e) {
    errorHandler(res, e);
  }
};