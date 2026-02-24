const db = require("../../config/db");
const errorHandler = require('../../utils/errorHandler');
const { isNil } = require("lodash");
const { isEmpty } = require("lodash");

module.exports = async function checkAccessRights(req, res, next) {
    try {
        const userId = req.token.payload.payload;
        //console.log("payload = " + req.token.payload.payload);
        const accessUUID = await db.query(`SELECT 
                r.person_section_allow,
                r.group_section_allow,
                r.group_type_allow
                FROM users u JOIN roles r ON u.role = r.id WHERE u.id = $1
                `, [userId])
            //console.log("dbAccessUUID = ", accessUUID.rows[0]);
            if (accessUUID.rowCount > 0) {
            var groupFields = null;
            var groupSectionId = accessUUID.rows[0].group_section_allow;
            if (!isEmpty(accessUUID.rows[0].group_type_allow)) {
                if (!isEmpty(groupSectionId)) {
                    groupFields = await db.query(`SELECT 
                    id,
                    is_required
                    FROM group_fields WHERE group_type_id IN ('${accessUUID.rows[0].group_type_allow.join("','")}') 
                    OR (section_id IN ('${groupSectionId.join("','")}') OR section_id IS NULL)
                    `);
                }
                else {
                    groupFields = await db.query(`SELECT 
                            id,
                            is_required
                            FROM group_fields WHERE group_type_id 
                            IN ('${accessUUID.rows[0].group_type_allow.join("','")}') 
                            `);
                }
            } else if (isNil(accessUUID.rows[0].group_type_allow)) {
                groupFields = await db.query(`SELECT 
                        id,
                        is_required
                        FROM group_fields
                        `);

            } else if (!isEmpty(groupSectionId)) {
                groupFields = await db.query(`SELECT 
                        id,
                        is_required
                        FROM group_fields WHERE section_id IN ('${groupSectionId.join("','")}') OR section_id IS NULL
                        `);
            }

            var personFields = null;
            var personSectionId = isNil(accessUUID.rows[0].person_section_allow) ? [] : accessUUID.rows[0].person_section_allow;
            if (!isEmpty(personSectionId)) {
                personFields = await db.query(`SELECT 
                        id,
                        is_required
                        FROM person_fields WHERE section_id IN ('${personSectionId.join("','")}') OR section_id IS NULL
                        `);
            } else {
                personFields = await db.query(`SELECT
                    id,
                    is_required
                    FROM person_fields
                    `);
            }

            var personGroupFields = null;
            if (!isEmpty(accessUUID.rows[0].group_type_allow)) {
                personGroupFields = await db.query(`SELECT 
                    id,
                    is_required
                    FROM person_group_fields WHERE group_type_id IN ('${accessUUID.rows[0].group_type_allow.join("','")}') 
                    `);
            } else {
                personGroupFields = await db.query(`SELECT 
                        id,
                        is_required
                        FROM person_group_fields
                        `);
            }
            req.body.accessUUID = accessUUID.rows[0];
            req.body.allowedGroupFields = isEmpty(groupFields) ? null : groupFields.rows;
            req.body.allowedPersonFields = isEmpty(personFields) ? null : personFields.rows;
            req.body.allowedPersonGroupFields = isEmpty(personGroupFields) ? null : personGroupFields.rows;
            //console.log("Body = {}",req.body)
            next();
        } else {
            throw new Error('');
        }
    }
    catch (e) {
        errorHandler(res, e);
    }
};