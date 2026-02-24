const express = require("express");
const router = express.Router();
const controller = require("../controllers/participations");
const  checkJwt = require("../../midware/checkJwt");


router.get("/", [checkJwt], controller.getAllParticipations);
router.put("/:activity_id/:person_id", [checkJwt],  controller.createOrUpdateParticipation);
router.delete("/:activity_id/:person_id", [checkJwt],  controller.deleteParticipationById);
module.exports = router;