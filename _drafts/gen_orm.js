const Pool = require('pg').Pool
const keys = require('../config/keys')

const db = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_orm_20000"
})
/*
INSERT INTO client_fields (id, name)
VALUES 
('11c21cab-ec6f-471f-94ea-f12014c29c6f','name'), 
('a40311bc-9924-4a70-80f6-312dbf22b666', 'surname'), 
('29dae910-bdb1-478c-9a2c-d78c9b91c436','patronymic'), 
('3efe4580-9161-4f78-ac96-2ceadcb18ff4','email'), 
('21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf','tel'), 
('8f560dce-132b-480f-a7e6-6050c7fad881','birth_date')
*/

const { fakerRU: faker } = require('@faker-js/faker');

async function generate() {

    for (let i = 0; i < 20000; i++) {
        let sex = Math.random() > 0.5 ? 'female' : 'male'
        await db.query(`
            INSERT INTO clients (data) 
            VALUES ($1)
        `, [{
            '11c21cab-ec6f-471f-94ea-f12014c29c6f': faker.person.firstName(sex),
            'a40311bc-9924-4a70-80f6-312dbf22b666': faker.person.lastName(sex),
            '29dae910-bdb1-478c-9a2c-d78c9b91c436': faker.person.middleName(sex),
            '3efe4580-9161-4f78-ac96-2ceadcb18ff4': faker.internet.email(),
            '21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf': faker.phone.number(),
            '8f560dce-132b-480f-a7e6-6050c7fad881': faker.date.birthdate()
        }])
    }
}

generate()