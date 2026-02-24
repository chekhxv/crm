const { isEmpty } = require('lodash');
const errorHandler = require('./errorHandler');
module.exports = async function filterTypes(req, res, rows) {
    try {
        var filteredArray = new Array;
        if (!isEmpty(rows)&&!isEmpty(req.body.accessUUID.group_type_allow)) {
            for (let i = 0; i < rows.length; i++) {
                if (JSON.stringify(req.body.accessUUID.group_type_allow)?.includes(rows[i].id)) {
                    filteredArray.push(rows[i]);
                }
            };
        } else {
            filteredArray = rows;
        }
        return filteredArray;
    } catch (e) {
        errorHandler(res, e, 401);
    }
};