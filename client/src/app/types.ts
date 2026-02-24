type DataObject = {
    [key: string]: any;
};

export type ResponseCount = {
    count: number
}

export type ResponseMessage = {
    message: string
}

export type ResponseId = {
    id: string
}

export type Column = 0 | 1 | 2 | 3 | 4;


export type PersonField = {
    id: string
    name: string
    placeholder?: string
    help?: string
    section_id?: string | null
    row?: number
    col?: Column
    type: string
    list_id?: string | null
    options?: Option[]
    is_multi?: boolean
    is_auto?: boolean
    auto?: string
    person_type_id?: string
    width?: number
    position?: number
    is_hidden?: boolean
    is_field?: boolean
    is_system?: boolean
    is_required?: boolean
    is_edit?: boolean
}

export type Person = {
    id: string
    name: string
    surname: string
    patronymic: string
    birthdate: Date
    is_draft: boolean
    data: DataObject
}

export type PersonType = {
    id: string
    name: string
}

export type PersonTypeLink = {
    person_id: string
    type_id: string
}

export type GroupField = {
    id: string
    name?: string
    placeholder?: string
    help?: string
    section_id?: string | null
    row?: number
    col?: 0 | 1 | 2
    type: string
    list_id?: string | null
    options?: Option[]
    is_multi: boolean
    is_auto: boolean
    auto?: string
    group_type_id: string
    width?: number
    position?: number
    is_hidden?: boolean
    is_field?: boolean
    is_system?: boolean
    is_required?: boolean
    is_edit?: boolean
}

export type Group = {
    id: string
    name: string
    type_id: string
    is_draft: boolean
    data: DataObject
}

export type GroupType = {
    id: string
    name: string
}

export type PersonGroupField = {
    id: string
    name: string
    placeholder?: string
    help?: string
    section_id?: string | null
    row?: number
    col?: 0 | 1 | 2
    type: string
    list_id?: string | null
    options?: Option[]
    is_multi?: boolean
    is_auto?: boolean
    auto?: string
    group_type_id: string
    width?: number
    position?: number
    is_hidden?: boolean
    is_field?: boolean
    is_system?: boolean
    is_required?: boolean
    is_edit?: boolean
}

export type Field = PersonField | GroupField | PersonGroupField

export type FormCode = "group" | "person" | "person_group" | "period";

export type List = {
    id: string
    name: string
    is_scale: boolean
}

export type Option = {
    id: string
    list_id?: string
    name: string
    score?: number
}

export type Activity = {
    id: string
    name: string;
    start_period: Date;
    end_period: Date;
    parent_id?: string
    children?: Activity[]
}



export type User = {
    id: string
    login?: string;
    password?: string
    role?: string
    person_id?: string
    data: DataObject
}

export type Period = {
    id: string
    type_id: string
    person_id?: string
    group_id?: string
    person_group_number?: number
    start_date: string | Date | null
    end_date: string | Date | null
    data: DataObject
}

export type PeriodType = {
    id: string
    name: string
    scope: 'person' | 'group' | 'person_group'
}

export type PeriodField = {
    id: string
    name: string
    placeholder?: string
    help?: string
    section_id?: string | null
    row: number
    column: number
    type: string
    list_id?: string | null
    options?: Option[]
    is_multi?: boolean
    is_auto?: boolean
    auto?: string
    period_type_id: string
    width?: number
    position?: number
    is_hidden?: boolean
    is_field?: boolean
    is_system?: boolean
    is_required?: boolean
    is_edit?: boolean
}
