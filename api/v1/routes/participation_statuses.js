const express = require("express");
const router = express.Router();
const controller = require("../controllers/participation_statuses");
const  checkJwt = require("../../midware/checkJwt");


router.get("/", [checkJwt], controller.getAllParticipationStatuses);
module.exports = router;