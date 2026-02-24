const express = require("express");
const router = express.Router();
const controller = require("../controllers/groups");
const checkJwt = require("../../midware/checkJwt");
const checkRole = require("../../midware/checkRole");
const checkAccessRights = require("../../midware/checkAccessRights");
const modifyRequestByRights = require("../../midware/modifyRequestByRights");


router.get("/", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['group_access',['R']]])),  controller.getAllGroups);
//router.get("/", [checkJwt], checkRole(new Map([['group_access', ['R']]])), controller.getAllGroups);
//router.get("/count", [checkJwt], checkRole(new Map([['group_access', ['R']]])), controller.getGroupsCount);
router.get("/count", [checkJwt, checkAccessRights], checkRole(new Map([['group_access',['R']]])), controller.getGroupsCount);
router.get("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['group_access', ['R']]])), controller.getGroupById);
router.post("/", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['W']]])), controller.createGroup);
router.put("/:id", [checkJwt, checkAccessRights, modifyRequestByRights], checkRole(new Map([['group_access', ['W']]])), controller.updateGroup);
router.delete("/:id", [checkJwt, checkAccessRights], checkRole(new Map([['group_access', ['D']]])), controller.deleteGroupById);

module.exports = router;
