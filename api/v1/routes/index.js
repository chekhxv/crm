var express = require("express");
var router = express.Router();

router.use("/persons", require("./persons"));
router.use("/person_fields", require("./person_fields"));
router.use("/person_types", require("./person_types"));
router.use("/person_type_links", require("./person_type_links"));
router.use("/person_group_sections", require("./person_group_sections"));
router.use("/group_fields", require("./group_fields"));
router.use("/group_sections", require("./group_sections"));
router.use("/person_sections", require("./person_sections"));
router.use("/person_group_fields", require("./person_group_fields"));
router.use("/person_group_links", require("./person_group_links"));
router.use("/group_types", require("./group_types"));
router.use("/groups", require("./groups"));
router.use("/users", require("./users"));
router.use("/roles", require("./roles"));
router.use("/auth", require("./auth"));
router.use("/lists", require("./lists"));
router.use("/options", require("./options"));
router.use("/participations", require("./participations"));
router.use("/participation_statuses", require("./participation_statuses"));
router.use("/activities", require("./activities"));
// router.use('/users', require('./users'));

module.exports = router;
