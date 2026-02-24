const { isUUID } = require("validator");

module.exports = function generateGroupFieldsFilterString(data){
    const sqlString = [];
    for(const [key, value] of Object.entries(data)){
            if(isUUID(key)){
            const firstChar = key[0].toLowerCase();
            const columnName = `data_${firstChar}`;
            //console.log(key + ' = is UUID');
            let preparedValue = value;
            //console.log(preparedValue + ' = is prepValue');
            if(typeof value === 'string' || value instanceof String){
                preparedValue = `'%(` + value.split(',').join(`|`) + `)%'`;
            }
            if(typeof value === 'object'){
                try{
                preparedValue = JSON.stringify(value);
                } catch(e) {
                    throw new Error('Invalid Json!')
                }
            }
            sqlString.push(
                `${columnName}::jsonb->>'${key}'::text SIMILAR TO ${preparedValue}`
                );
        } else if (key == "name"){
            sqlString.push(`${key} ILIKE '%${value}%'`);
        }
    }
    return sqlString;
}