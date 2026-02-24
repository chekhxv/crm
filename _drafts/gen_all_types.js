const Pool = require('pg').Pool
const keys = require('../config/keys')

const orm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_orm_5000_types"
})

const rm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_rm_5000_types"
})
const COLS = 20
const TYPES = 8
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

    for (let i = 0; i < TYPES; i++) {
        await rm.query(`
            CREATE TABLE IF NOT EXISTS public.type_${i + 1}
            (
                id uuid
            )
            `)

        for (let j = 0; j < COLS; j++) {
            await rm.query(`
                ALTER TABLE public.type_${i + 1}
                add column if not exists col${j + 1} text
                `)
        }
    }

    await orm.query(`
        CREATE TABLE IF NOT EXISTS public.clients
        (
            id uuid DEFAULT gen_random_uuid(),
            data jsonb
        )`)

    await orm.query(`
        CREATE TABLE IF NOT EXISTS public.types
        (
            type integer,
            client_id uuid,
            data jsonb
        )`)


    const uuid_arr = []

    for (let t = 0; t < TYPES; t++) {
        uuid_arr.push([])
        for (let i = 0; i < COLS; i++) {
            uuid_arr[t].push(crypto.randomUUID())
        }
    }

    console.log(uuid_arr)


    for (let i = 0; i < 5000; i++) {
        let sex = Math.random() > 0.5 ? 'female' : 'male'
        let person = {
            name: faker.person.firstName(sex),
            surname: faker.person.lastName(sex),
            patronymic: faker.person.middleName(sex),
            email: faker.internet.email(),
            tel: faker.phone.number(),
            birth_date: faker.date.birthdate()
        }

        let uuid = crypto.randomUUID()

        let res_orm = {
            '11c21cab-ec6f-471f-94ea-f12014c29c6f': person.name,
            'a40311bc-9924-4a70-80f6-312dbf22b666': person.surname,
            '29dae910-bdb1-478c-9a2c-d78c9b91c436': person.patronymic,
            '3efe4580-9161-4f78-ac96-2ceadcb18ff4': person.email,
            '21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf': person.tel,
            '8f560dce-132b-480f-a7e6-6050c7fad881': person.birth_date
        }

        let res_rm = [
            uuid,
            person.name,
            person.surname,
            person.patronymic,
            person.email,
            person.tel,
            person.birth_date
        ]

        await orm.query(`
            INSERT INTO clients (id, data) 
            VALUES ($1, $2)
        `, [uuid, res_orm])
        await rm.query(`
            INSERT INTO clients (id, name, surname, patronymic, email, tel, birth_date) 
            VALUES (${getRepeatStr('$', 7)})
            `, res_rm)


        for (let t = 0; t < TYPES; t++) {
            if (Math.random() < (t + 1) / 10) {

                let type_rm_data = [uuid]
                let type_orm_data = {}

                for (let j = 0; j < COLS; j++) {
                    let word = j > 0 ? faker.lorem.word() : faker.color.human()
                    type_rm_data.push(word)
                    type_orm_data[uuid_arr[t][j]] = word
                }


                await orm.query(`
                    INSERT INTO types (client_id, type, data) 
                    VALUES ($1, $2, $3)
                `, [uuid, t, type_orm_data])

                await rm.query(`
                    INSERT INTO type_${t + 1} (id, ${getRepeatStr('col', COLS)}) 
                    VALUES (${getRepeatStr('$', COLS + 1)})
                    `, type_rm_data)
            }
        }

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