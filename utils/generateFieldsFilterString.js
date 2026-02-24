const { isUUID } = require("validator");

module.exports = function generateFieldsFilterString(data){
    const sqlString = [];
    for(const [key, value] of Object.entries(data)){

        if(key!="fts"){
            if((typeof key === 'string' || key instanceof String)&&(typeof value === 'string' || value instanceof String)){
            let preparedValue = value;
               switch(key){
                    case "name":
                        sqlString.push(`${key} ILIKE '%${preparedValue}%'`);
                        break;
                    case "surname":
                        sqlString.push(`${key} ILIKE '%${preparedValue}%'`);
                        break;
                    case "patronymic":
                        sqlString.push(`${key} ILIKE '%${preparedValue}%'`);
                        break;    
                    case "birthdate_from":
                        sqlString.push(`birthdate >= '${preparedValue}'::date`);
                        console.log('DATE_FROM DETECTED')
                        break;
                    case "birthdate_to":
                        sqlString.push(`birthdate <= '${preparedValue}'::date`);
                        console.log('DATE_TO DETECTED')
                        break;
                    case "is_draft":
                        sqlString.push(`${key} = ${preparedValue}::boolean`);
                        break;    

                } 
            }
            if(key.indexOf("_")>0){
                var operation = null;
            switch(key.split("_").pop()){
                case "from" :
                    operation = ">=";
                    break;
                case "to" :
                    operation = "<=";
                    break;
                default:
                    return;
                }
                let uuid = key.split("_")[0];
                if(isUUID(uuid)){
                    const firstChar = uuid[0].toLowerCase();
                    const columnName = `data_${firstChar}`;
                    let preparedValue = value;
                    sqlString.push(
                        `(${columnName}::jsonb->>'${uuid}')::date ${operation} '${preparedValue}'::date`
                        );
                }

            }
            if(isUUID(key)){
            const firstChar = key[0].toLowerCase();
            const columnName = `data_${firstChar}`;
            let preparedValue = value;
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
    }
    return sqlString;
}