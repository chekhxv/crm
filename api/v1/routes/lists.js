const express = require("express");
const router = express.Router();
const controller = require("../controllers/lists");
const  checkJwt = require("../../midware/checkJwt");


router.get("/", [checkJwt], controller.getAllLists);
router.get("/:id", [checkJwt], controller.getListById);
router.post("/", [checkJwt], controller.createList);
router.put("/:id", [checkJwt],  controller.updateListById);
router.delete("/:id", [checkJwt],  controller.deleteListById);
module.exports = router;