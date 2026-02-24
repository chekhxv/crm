const express = require("express");
const router = express.Router();
const controller = require("../controllers/group_sections");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");


router.get("/", [checkJwt], controller.getAllGroupSections);
router.get("/:id", [checkJwt], controller.getGroupSectionById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])), controller.createGroupSection);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])),  controller.updateGroupSectionById);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['M']]])),  controller.deleteGroupSectionById);
module.exports = router;