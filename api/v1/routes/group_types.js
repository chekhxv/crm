const express = require("express");
const router = express.Router();
const controller = require("../controllers/group_types");
const checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


// router.get("/", [checkJwt, checkAccessRights], controller.getAllGroupTypes);
router.get("/", [checkJwt], controller.getAllGroupTypes);
router.get("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], controller.getGroupTypeById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.createGroupType);
router.put("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.updateGroupType);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['M']]])), controller.deleteGroupType);

module.exports = router;