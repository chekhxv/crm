const Pool = require('pg').Pool
const keys = require('../config/keys')

const orm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: 5432,
    database: "bonbon_test_orm_5000"
})

const rm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: 5432,
    database: "bonbon_test_rm_5000"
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

// console.log(crypto.randomUUID())

const { fakerRU: faker } = require('@faker-js/faker');

async function generate() {
    await rm.query(`
        CREATE TABLE IF NOT EXISTS public.clients
        (
            id uuid DEFAULT gen_random_uuid(),
            name character varying(200) COLLATE pg_catalog."default",
            surname character varying(200) COLLATE pg_catalog."default",
            patronymic character varying(200) COLLATE pg_catalog."default",
            email character varying(200) COLLATE pg_catalog."default",
            tel character varying(15) COLLATE pg_catalog."default",
            birth_date date
        )
        `)

    await orm.query(`
        CREATE TABLE IF NOT EXISTS public.clients
        (
            id uuid DEFAULT gen_random_uuid(),
            data jsonb
        )
        `)

    for (let i = 0; i < 5001; i++) {
        let sex = Math.random() > 0.5 ? 'female' : 'male'
        let person = {
            name: faker.person.firstName(sex),
            surname: faker.person.lastName(sex),
            patronymic: faker.person.middleName(sex),
            email: faker.internet.email(),
            tel: faker.phone.number(),
            birth_date: faker.date.birthdate()
        }
        await orm.query(`
            INSERT INTO clients (data) 
            VALUES ($1)
        `, [{
            '11c21cab-ec6f-471f-94ea-f12014c29c6f': person.name,
            'a40311bc-9924-4a70-80f6-312dbf22b666': person.surname,
            '29dae910-bdb1-478c-9a2c-d78c9b91c436': person.patronymic,
            '3efe4580-9161-4f78-ac96-2ceadcb18ff4': person.email,
            '21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf': person.tel,
            '8f560dce-132b-480f-a7e6-6050c7fad881': person.birth_date
        }])
        await rm.query(`
            INSERT INTO clients (name, surname, patronymic, email, tel, birth_date) 
            VALUES ($1, $2, $3, $4, $5, $6)
            `, [
            person.name,
            person.surname,
            person.patronymic,
            person.email,
            person.tel,
            person.birth_date
        ])
    }
}

generate()