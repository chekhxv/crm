const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_type_links");
const checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['R']]])), controller.getPersonTypeLinks);
router.post("/:person_id/:type_id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['W']]])), controller.createPersonTypeLink);
router.delete("/:person_id/:type_id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['W']]])), controller.deletePersonTypeLink);

module.exports = router;
