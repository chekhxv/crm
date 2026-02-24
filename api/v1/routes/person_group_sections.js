const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_group_sections");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");

router.get("/", [checkJwt], controller.getAllPersonGroupSections);
router.get("/:id", [checkJwt], controller.getPersonGroupSectionById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])), controller.createPersonGroupSection);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])), controller.updatePersonGroupSectionById);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])), controller.deletePersonGroupSectionById);
module.exports = router;