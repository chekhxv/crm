const express = require("express");
const router = express.Router();
const controller = require("../controllers/users");
const checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");


router.get("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['R']]])), controller.getUserById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['W']]])), controller.createUser);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['W']]])), controller.updateUser);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['person_access', ['D']]])), controller.deleteUserById);

module.exports = router;