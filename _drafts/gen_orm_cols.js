const Pool = require('pg').Pool
const keys = require('../config/keys')

const orm = new Pool({
    user: keys.pgUser,
    password: keys.pgPassword,
    host: 'localhost',
    port: keys.pgPort,
    database: "bonbon_test_orm_100000_100cols"
})

const COLS_COUNT = 100
const COLS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f']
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

    await orm.query(`
        CREATE TABLE IF NOT EXISTS public.clients_with_cols
        (
            id uuid DEFAULT gen_random_uuid()
        )
        `)

    const uuid_arr = []

    for (let i = 0; i < COLS_COUNT; i++) {
        uuid_arr.push(crypto.randomUUID())
    }

    for (let n of COLS) {
        await orm.query(`
            ALTER TABLE public.clients_with_cols
            ADD COLUMN IF NOT EXISTS data_${n} jsonb
            `)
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

        let res_obj = {
            '11c21cab-ec6f-471f-94ea-f12014c29c6f': person.name,
            'a40311bc-9924-4a70-80f6-312dbf22b666': person.surname,
            '29dae910-bdb1-478c-9a2c-d78c9b91c436': person.patronymic,
            '3efe4580-9161-4f78-ac96-2ceadcb18ff4': person.email,
            '21bf6b39-48cf-45b8-8155-ac1bf3d7fbaf': person.tel,
            '8f560dce-132b-480f-a7e6-6050c7fad881': person.birth_date
        }

        let res_array = []
        for (let _ in COLS) {
            res_array.push({})
        }


        for (let key in res_obj) {
            res_array[COLS.indexOf(key[0])][key] = res_obj[key]
        }

        for (let j = 0; j < COLS_COUNT; j++) {
            let word = faker.lorem.word()
            res_array[COLS.indexOf(uuid_arr[j][0])][uuid_arr[j]] = word
        }

        await orm.query(`
            INSERT INTO clients_with_cols (data_${COLS.join(',data_')}) 
            VALUES (${getRepeatStr('$', 16)})
        `, res_array)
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

