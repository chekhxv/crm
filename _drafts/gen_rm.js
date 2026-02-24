const Pool = require('pg').Pool
const keys = require('../config/keys')

const db = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_rm_20000"
})

const { fakerRU: faker } = require('@faker-js/faker');

async function generate() {

    await db.query(`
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

    for (let i = 0; i < 20000; i++) {
        let sex = Math.random() > 0.5 ? 'female' : 'male'
        await db.query(`
            INSERT INTO clients (name, surname, patronymic, email, tel, birth_date) 
            VALUES ($1, $2, $3, $4, $5, $6)
            `, [
            faker.person.firstName(sex),
            faker.person.lastName(sex),
            faker.person.middleName(sex),
            faker.internet.email(),
            faker.phone.number(),
            faker.date.birthdate()
        ])
    }
}

generate()
