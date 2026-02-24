const { isEmpty } = require('lodash');
const errorHandler = require('./errorHandler');
module.exports = async function filterFields(req, res, rows) {
    try {
        var filteredArray = new Array;
        if (!isEmpty(rows)) {
            for (let i = 0; i < rows.length; i++) {
                // console.log(i);
                if (JSON.stringify(req.body.allowedGroupFields)?.includes(rows[i].id) ||
                    JSON.stringify(req.body.allowedPersonFields)?.includes(rows[i].id) ||
                    JSON.stringify(req.body.allowedPersonGroupFields)?.includes(rows[i].id)) {
                    // console.log(rows[i]);
                    filteredArray.push(rows[i]);
                }
            };
        }
        return filteredArray;
    } catch (e) {
        errorHandler(res, e, 401);
    }
};