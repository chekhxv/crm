const express = require("express");
const router = express.Router();
const controller = require("../controllers/person_types");
const  checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");


router.get("/" , [checkJwt], controller.getAllPersonTypes);
router.get("/:id",[checkJwt],  controller.getPersonTypeById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])),  controller.createPersonType);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.updatePersonType);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access',['M']]])), controller.deletePersonType);
// router.get('/:id', controller.getPersonById);
// router.post('/', controller.createPerson);
// router.put('/:id', controller.updatePerson);
// router.delete('/:id', controller.deletePerson);

module.exports = router;
