const express = require("express");
const router = express.Router();
const controller = require("../controllers/options");
const  checkJwt = require("../../midware/checkJwt");


router.get("/", [checkJwt], controller.getAllOptions);
router.get("/:id", [checkJwt], controller.getOptionById);
router.post("/", [checkJwt], controller.createOption);
router.put("/:id", [checkJwt],  controller.updateOptionById);
router.delete("/:id", [checkJwt],  controller.deleteOptionById);
module.exports = router;