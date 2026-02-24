const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_fields");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt],  controller.getAllPersonFields);
router.get("/:id", [checkJwt], controller.getPersonFieldById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.createPersonField);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.updatePersonField);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])),controller.deletePersonFieldById);
// router.post('/', controller.createPerson);
// router.put('/:id', controller.updatePerson);
// router.delete('/:id', controller.deletePerson);

module.exports = router;
