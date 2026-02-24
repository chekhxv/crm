const express = require("express");
const router = express.Router();
const controller = require("../controllers/persons");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['R']]])),  controller.getAllPersons);
router.get("/count", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['R']]])), controller.getPersonsCount);
router.get("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['R']]])), controller.getPersonById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['W']]])), controller.createPerson);
router.put("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['person_access',['W']]])), controller.updatePerson);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['D']]])), controller.deletePerson);

module.exports = router;
