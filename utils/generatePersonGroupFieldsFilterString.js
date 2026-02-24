const { isUUID } = require("validator");

module.exports = function generateGroupFieldsFilterString(data){
    const sqlString = [];
    for(const [key, value] of Object.entries(data)){
        if((typeof key === 'string' || key instanceof String)&&(typeof value === 'string' || value instanceof String)){
            let preparedValue = value;
            let preparedKey = 'p.' + key;
               switch(key){
                    case "name":
                        sqlString.push(`${preparedKey} ILIKE '%${preparedValue}%'`);
                        break;
                    case "surname":
                        sqlString.push(`${preparedKey} ILIKE '%${preparedValue}%'`);
                        break;
                    case "patronymic":
                        sqlString.push(`${preparedKey} ILIKE '%${preparedValue}%'`);
                        break;
                } 
            }
            if(isUUID(key)){
            const firstChar = key[0].toLowerCase();
            const columnName = `l.data_${firstChar}`;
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
        }
    }
    return sqlString;
}