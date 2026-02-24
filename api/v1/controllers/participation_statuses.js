const db = require("../../../config/db");
const errorHandler = require("../../../utils/errorHandler");

module.exports.getAllParticipationStatuses = async function (req, res) {
  try {
    const data = await db.query(
      `
      SELECT id, name FROM participation_statuses;
      `
    );
    res.status(200).json(data.rows);
  } catch (e) {
    errorHandler(res, e);
  }
};
