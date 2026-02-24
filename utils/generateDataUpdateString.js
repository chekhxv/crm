const { isUUID } = require("validator");

module.exports = function generateDataUpdateString(data){
    function addToMapArray(key, val, map){
        if(map.get(key)!=undefined){
            map.get(key).push(val);
        } else{
            map.set(key,[val]);
        }
    }
    const updateRows = [];
    const updateJSONObj = {};
    for(const [key, value] of Object.entries(data)){
        if(isUUID(key)){
            const firstChar = key[0].toLowerCase();
            const columnName = `data_${firstChar}`;
            var preparedValue = value;

            if(typeof value === 'string' || value instanceof String){
                preparedValue = value;
            }
            if(typeof value === 'object'){
                try{
                preparedValue = JSON.stringify(value);
                } catch(e) {
                    throw new Error('Invalid Json!')
                }
            }
            //console.log('data detected: ' + columnName+ ' ::: ' + key + ' ::: ' + preparedValue);
            updateJSONObj[columnName]==undefined?
            updateJSONObj[columnName]={[key]:preparedValue}:
            updateJSONObj[columnName][key] = preparedValue;
        }
    }
    for(const [key, value] of Object.entries(updateJSONObj)){
        if(value!=undefined && value!=null){
            console.log('v::: ' + String(value));
                updateRows.push(
                    `${key} = ${key}::jsonb || json('${JSON.stringify(value)}')::jsonb`
                );
                console.log('update sent');
                console.log(JSON.stringify(value));
            }
       }
    return updateRows;
}