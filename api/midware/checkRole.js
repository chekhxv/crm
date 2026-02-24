const db = require("../../config/db");
const errorHandler = require('../../utils/errorHandler');

const checkRole = (accessMap) => {
    return async (req, res, next) => {
        try{
            const data = await db.query(
                `SELECT 
                r.person_access,
                r.group_access,
                r.user_access
                FROM users u JOIN roles r ON u.role = r.id
                WHERE u.id = $1
                `, [req.token.payload.payload]);
                if(data.rowCount>0){
                    for (let cat of accessMap.keys()){
                        if(data.rows[0][cat]==undefined||!(data.rows[0][cat].includes(accessMap.get(cat)[0])))
                            throw new Error('Нет доступа.');
                        }
                    next();
                } else{
                    throw new Error('Пользователь не найден или роли не назначены');
                }
        }
        catch(e){
            errorHandler(res,e);
        }
    }
};
module.exports = checkRole;