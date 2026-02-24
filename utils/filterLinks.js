const { isEmpty } = require('lodash');
const errorHandler = require('./errorHandler');
module.exports = async function filterTypess(req, res, rows) { 
    try {
        var filteredArray = new Array;
        if(!isEmpty(rows)){
        for(let i = 0; i<rows.length; i++){
            if(JSON.stringify(req.body.allowedGroups)?.includes(rows[i].group_id)){
            filteredArray.push(rows[i]);
            }
        };
    }
    return filteredArray;    
    } catch (e) {
        errorHandler(res,e,401);
    }
};