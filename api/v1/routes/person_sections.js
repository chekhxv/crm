const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_sections");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt], controller.getAllPersonSections);
router.get("/:id", [checkJwt], controller.getPersonSectionById);
router.post("/",[checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.createPersonSection);
router.put("/:id",[checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.updatePersonSectionById);
router.delete("/:id",[checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.deletePersonSectionById);
module.exports = router;