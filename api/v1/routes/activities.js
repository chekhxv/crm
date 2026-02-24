const express = require("express");
const router = express.Router();
const controller = require("../controllers/activities");
const checkJwt = require("../../midware/checkJwt");


router.get("/", [checkJwt], controller.getAllActivities);
router.get("/count", [checkJwt], controller.getActivitiesCount);
router.get("/:id", [checkJwt], controller.getActivityById);
router.post("/", [checkJwt], controller.createActivity);
router.put("/:id", [checkJwt], controller.updateActivity);
router.delete("/:id", [checkJwt], controller.deleteActivityById);
module.exports = router;