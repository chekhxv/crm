const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_group_links");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['group_access',['R']],['person_access',['R']]])),  controller.getPersonGroupLinks);
router.post("/:person_id/:group_id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['W']]])), controller.createPersonGroupLink);
router.put("/:person_id/:group_id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['W']]])), controller.updatePersonGroupLink);
router.delete("/:person_id/:group_id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['W']]])), controller.deletePersonGroupLink);

module.exports = router;