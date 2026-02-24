const express = require("express");
const router = express.Router();
const controller = require("../controllers/group_fields");
const checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");

// router.get("/", [checkJwt, checkAccessRights, modifyRequestByRights], controller.getAllGroupFields);
router.get("/", [checkJwt], controller.getAllGroupFields);
router.get("/:id", [checkJwt, checkAccessRights], controller.getGroupFieldById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.createGroupField);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.updateGroupField);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.deleteGroupFieldById);

module.exports = router;