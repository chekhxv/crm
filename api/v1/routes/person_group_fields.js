const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_group_fields");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt], controller.getAllPersonGroupFields);
router.get("/:id", [checkJwt], controller.getPersonGroupFieldById);
router.post("/", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['M']]])), controller.createPersonGroupField);
router.put("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['M']]])), controller.updatePersonGroupField);
router.delete("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['M']]])), controller.deletePersonGroupFieldById);

module.exports = router;