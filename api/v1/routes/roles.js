const express = require("express");
const router = express.Router();
const controller = require("../controllers/roles");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const personSections = require('../controllers/person_sections');


router.get("/", [checkJwt, checkAccessRights], checkRole(new Map([['user_access',['M']]])), controller.getAllRoles);
router.get("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['user_access',['M']]])), controller.getRoleById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['user_access',['M']]])), controller.createRole);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['user_access',['M']]])), controller.updateRole);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['user_access',['M']]])), controller.deleteRoleById);
router.get('/person_sections', personSections.getAllPersonSections);

module.exports = router;