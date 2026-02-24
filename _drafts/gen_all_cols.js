const Pool = require('pg').Pool
const keys = require('../config/keys')

const orm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_orm_100000_types"
})

const rm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_rm_100000_types"
})
const COLS = 100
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

    const uuid_arr = []

    for (let i = 0; i < COLS; i++) {
        await rm.query(`
            ALTER TABLE public.clients
            add col${i + 1} text
            `)
        uuid_arr.push(crypto.randomUUID())
    }



    for (let i = 0; i < 100_000; i++) {
        let sex = Math.random() > 0.5 ? 'female' : 'male'
        let person = {
            name: faker.person.firstName(sex),
            surname: faker.person.lastName(sex),
            patronymic: faker.person.middleName(sex),
            email: faker.internet.email(),
            tel: faker.phone.number(),
            birth_date: faker.date.birthdate()
        }

        let res_orm = {
            '11c21cab-ec6f-471f-94ea-f12014c29c6f': person.name,
            'a40311bc-9924-4a70-80f6-312dbf22b666': person.surname,
            '29dae910-bdb1-478c-9a2c-d78c9b91c436': person.patronymic,
            '3efe4580-9161-4f78-ac96-2ceadcb18ff4': person.email,
            '21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf': person.tel,
            '8f560dce-132b-480f-a7e6-6050c7fad881': person.birth_date
        }

        let res_rm = [
            person.name,
            person.surname,
            person.patronymic,
            person.email,
            person.tel,
            person.birth_date
        ]

        for (let i = 0; i < COLS; i++) {
            let word = faker.lorem.word()
            res_rm.push(word)
            res_orm[uuid_arr[i]] = word
        }

        await orm.query(`
            INSERT INTO clients (data) 
            VALUES ($1)
        `, [res_orm])
        await rm.query(`
            INSERT INTO clients (name, surname, patronymic, email, tel, birth_date, ${getRepeatStr('col', COLS)}) 
            VALUES (${getRepeatStr('$', COLS + 6)})
            `, res_rm)
    }
}

function getRepeatStr(str, n) {
    let res = str + '1'
    for (let i = 2; i <= n; i++) {
        res += `, ${str}${i}`
    }
    return res
}

generate()