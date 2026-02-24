DROP TRIGGER IF EXISTS 
update_person_group_links_trigger ON person_group_links;
DROP TRIGGER IF EXISTS
delete_from_data_trigger_person_fields ON person_fields;
DROP TRIGGER IF EXISTS
delete_from_data_trigger_person_types ON person_types;
DROP TRIGGER IF EXISTS 
delete_from_data_trigger_person_group_fields ON person_group_fields;
DROP TRIGGER IF EXISTS 
calculate_is_draft_trigger_groups ON groups;
DROP TRIGGER IF EXISTS 
calculate_is_draft_trigger_persons ON persons;
DROP FUNCTION IF EXISTS
check_is_required_fields_filled();
DROP FUNCTION IF EXISTS 
delete_from_data_trigger_function();
DROP FUNCTION IF EXISTS
check_jsonb_integrity_function();
DROP VIEW IF EXISTS 
person_group_fields_view, group_fields_view, person_fields_view;
DROP INDEX IF EXISTS 
idx_gin_groups; 
DROP INDEX IF EXISTS 
idx_gin_persons; 
DROP TABLE IF EXISTS
participations, activities, participation_statuses, system_person_group_fields, system_person_fields, system_group_fields,
person_fields, group_fields, person_group_fields,
options, lists, group_sections, person_sections, person_group_sections, person_types, person_type_links, person_group_links, groups, group_types,
users, persons, roles;
DROP TYPE IF EXISTS
data_type;
CREATE TYPE data_type AS ENUM('text', 'list', 'boolean', 'integer', 'float', 'date', 'time', 'interval');
CREATE TABLE IF NOT EXISTS participation_statuses (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(50),
CONSTRAINT pk_participation_statuses PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS activities (
id uuid NOT NULL DEFAULT gen_random_uuid(),
parent_id uuid,
name varchar(255) NOT NULL,
start_period date,
end_period date,
start_time timestamp,
end_time timestamp,
CONSTRAINT pk_activities PRIMARY KEY (id),
CONSTRAINT fk_parent_activity FOREIGN KEY (parent_id) REFERENCES activities(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS roles (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(50),
person_access char[],
group_access char[],
user_access char[],
person_section_allow uuid[],
group_section_allow uuid[],
group_type_allow uuid[],
CONSTRAINT pk_roles PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS persons (
id uuid NOT NULL DEFAULT gen_random_uuid(),
is_draft boolean NOT NULL DEFAULT TRUE,
name varchar(255),
surname varchar(255),
patronymic varchar(255),
birthdate date,
data_0 jsonb NOT NULL DEFAULT '{}',
data_1 jsonb NOT NULL DEFAULT '{}',
data_2 jsonb NOT NULL DEFAULT '{}',
data_3 jsonb NOT NULL DEFAULT '{}',
data_4 jsonb NOT NULL DEFAULT '{}',
data_5 jsonb NOT NULL DEFAULT '{}',
data_6 jsonb NOT NULL DEFAULT '{}',
data_7 jsonb NOT NULL DEFAULT '{}',
data_8 jsonb NOT NULL DEFAULT '{}',
data_9 jsonb NOT NULL DEFAULT '{}',
data_a jsonb NOT NULL DEFAULT '{}',
data_b jsonb NOT NULL DEFAULT '{}',
data_c jsonb NOT NULL DEFAULT '{}',
data_d jsonb NOT NULL DEFAULT '{}',
data_e jsonb NOT NULL DEFAULT '{}',
data_f jsonb NOT NULL DEFAULT '{}',
CONSTRAINT pk_persons PRIMARY KEY (id)
);
CREATE INDEX idx_gin_persons 
ON persons
USING gin (to_tsvector('russian',
name::text || ' ' || 
surname::text || ' ' || 
patronymic::text || ' ' || 
data_0::text || ' ' ||
data_1::text || ' ' ||
data_2::text || ' ' ||
data_3::text || ' ' ||
data_4::text || ' ' ||
data_5::text || ' ' ||
data_6::text || ' ' ||
data_7::text || ' ' ||
data_8::text || ' ' ||
data_9::text || ' ' ||
data_a::text || ' ' ||
data_b::text || ' ' ||
data_c::text || ' ' ||
data_d::text || ' ' ||
data_e::text || ' ' ||
data_f::text
));
CREATE TABLE IF NOT EXISTS users (
id uuid,
login varchar(50) UNIQUE,
password varchar(60),
last_auth timestamp,
role uuid,
CONSTRAINT pk_users PRIMARY KEY (id),
CONSTRAINT fk_users_persons FOREIGN KEY (id) REFERENCES persons(id),
CONSTRAINT fk_uses_roles FOREIGN KEY (role) REFERENCES roles(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS lists (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(50),
is_scale boolean,
CONSTRAINT pk_lists PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS options (
id uuid NOT NULL DEFAULT gen_random_uuid(),
list_id uuid,
name varchar(200),
score integer,
CONSTRAINT pk_options PRIMARY KEY (id),
CONSTRAINT fk_options_lists FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS person_sections (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
row smallint,
CONSTRAINT pk_person_sections PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS group_sections (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
row smallint,
CONSTRAINT pk_group_sections PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS person_group_sections (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
row smallint,
CONSTRAINT pk_person_group_sections PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS person_types (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
CONSTRAINT pk_person_types PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS person_type_links(
person_id uuid,
type_id uuid,
CONSTRAINT pk_person_type_links PRIMARY KEY (person_id, type_id),
CONSTRAINT fk_person_type_links_persons FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE,
CONSTRAINT fk_person_type_links_person_types FOREIGN KEY (type_id) REFERENCES person_types(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS group_types (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
CONSTRAINT pk_group_types PRIMARY KEY (id)
);
CREATE TABLE IF NOT EXISTS groups (
id uuid NOT NULL DEFAULT gen_random_uuid(),
name varchar(100),
type_id uuid NOT NULL,
is_draft boolean NOT NULL DEFAULT TRUE,
data_0 jsonb NOT NULL DEFAULT '{}',
data_1 jsonb NOT NULL DEFAULT '{}',
data_2 jsonb NOT NULL DEFAULT '{}',
data_3 jsonb NOT NULL DEFAULT '{}',
data_4 jsonb NOT NULL DEFAULT '{}',
data_5 jsonb NOT NULL DEFAULT '{}',
data_6 jsonb NOT NULL DEFAULT '{}',
data_7 jsonb NOT NULL DEFAULT '{}',
data_8 jsonb NOT NULL DEFAULT '{}',
data_9 jsonb NOT NULL DEFAULT '{}',
data_a jsonb NOT NULL DEFAULT '{}',
data_b jsonb NOT NULL DEFAULT '{}',
data_c jsonb NOT NULL DEFAULT '{}',
data_d jsonb NOT NULL DEFAULT '{}',
data_e jsonb NOT NULL DEFAULT '{}',
data_f jsonb NOT NULL DEFAULT '{}',
CONSTRAINT pk_groups PRIMARY KEY (id),
CONSTRAINT fk_groups_group_types FOREIGN KEY (type_id) REFERENCES group_types(id)  ON DELETE CASCADE
);
CREATE INDEX idx_gin_groups 
ON persons
USING gin (to_tsvector('russian',
name::text || ' ' || 
data_0::text || ' ' ||
data_1::text || ' ' ||
data_2::text || ' ' ||
data_3::text || ' ' ||
data_4::text || ' ' ||
data_5::text || ' ' ||
data_6::text || ' ' ||
data_7::text || ' ' ||
data_8::text || ' ' ||
data_9::text || ' ' ||
data_a::text || ' ' ||
data_b::text || ' ' ||
data_c::text || ' ' ||
data_d::text || ' ' ||
data_e::text || ' ' ||
data_f::text
));
CREATE TABLE IF NOT EXISTS person_group_links(
person_id uuid,
group_id uuid,
is_draft boolean,
data_0 jsonb NOT NULL DEFAULT '{}',
data_1 jsonb NOT NULL DEFAULT '{}',
data_2 jsonb NOT NULL DEFAULT '{}',
data_3 jsonb NOT NULL DEFAULT '{}',
data_4 jsonb NOT NULL DEFAULT '{}',
data_5 jsonb NOT NULL DEFAULT '{}',
data_6 jsonb NOT NULL DEFAULT '{}',
data_7 jsonb NOT NULL DEFAULT '{}',
data_8 jsonb NOT NULL DEFAULT '{}',
data_9 jsonb NOT NULL DEFAULT '{}',
data_a jsonb NOT NULL DEFAULT '{}',
data_b jsonb NOT NULL DEFAULT '{}',
data_c jsonb NOT NULL DEFAULT '{}',
data_d jsonb NOT NULL DEFAULT '{}',
data_e jsonb NOT NULL DEFAULT '{}',
data_f jsonb NOT NULL DEFAULT '{}',
CONSTRAINT pk_person_group_links PRIMARY KEY (person_id, group_id),
CONSTRAINT fk_person_group_links_persons FOREIGN KEY (person_id) REFERENCES persons(id),
CONSTRAINT fk_person_group_links_groups FOREIGN KEY (group_id) REFERENCES groups(id)
);
CREATE TABLE IF NOT EXISTS person_fields (
id uuid NOT NULL DEFAULT gen_random_uuid(),
is_required boolean DEFAULT FALSE,
name varchar(255),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
person_type_id uuid,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
CONSTRAINT pk_person_fields PRIMARY KEY (id),
CONSTRAINT fk_person_fields_person_sections FOREIGN KEY (section_id) REFERENCES person_sections(id) ON DELETE SET NULL,
CONSTRAINT fk_person_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE RESTRICT,
CONSTRAINT fk_person_fields_person_types FOREIGN KEY (person_type_id) REFERENCES person_types(id) ON DELETE CASCADE,
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS group_fields (
id uuid NOT NULL DEFAULT gen_random_uuid(),
is_required boolean DEFAULT FALSE,
name varchar(50),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
group_type_id uuid NOT NULL,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
CONSTRAINT pk_group_fields PRIMARY KEY (id),
CONSTRAINT fk_group_fields_group_sections FOREIGN KEY (section_id) REFERENCES group_sections(id),
CONSTRAINT fk_group_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE RESTRICT,
CONSTRAINT fk_group_fields_group_types FOREIGN KEY (group_type_id) REFERENCES group_types(id),
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS person_group_fields (
id uuid NOT NULL DEFAULT gen_random_uuid(),
is_required boolean DEFAULT FALSE,
name varchar(50),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
group_type_id uuid NOT NULL,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
CONSTRAINT pk_person_group_fields PRIMARY KEY (id),
CONSTRAINT fk_person_group_fields_group_sections FOREIGN KEY (section_id) REFERENCES person_group_sections(id) ON DELETE SET NULL,
CONSTRAINT fk_person_group_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE RESTRICT,
CONSTRAINT fk_person_group_fields_group_types FOREIGN KEY (group_type_id) REFERENCES group_types(id),
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS system_person_fields (
id varchar(50),
is_required boolean DEFAULT FALSE,
name varchar(50),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
person_type_id uuid,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
is_field boolean DEFAULT TRUE,
CONSTRAINT pk_system_person_fields PRIMARY KEY (id),
CONSTRAINT fk_system_person_fields_person_sections FOREIGN KEY (section_id) REFERENCES person_sections(id) ON DELETE SET NULL,
CONSTRAINT fk_system_person_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id),
CONSTRAINT fk_system_person_fields_person_types FOREIGN KEY (person_type_id) REFERENCES person_types(id),
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS system_group_fields (
id varchar(50),
is_required boolean DEFAULT FALSE,
name varchar(50),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
group_type_id uuid NOT NULL,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
is_field boolean DEFAULT TRUE,
CONSTRAINT pk_system_group_fields PRIMARY KEY (id),
CONSTRAINT fk_system_group_fields_group_sections FOREIGN KEY (section_id) REFERENCES group_sections(id),
CONSTRAINT fk_system_group_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id),
CONSTRAINT fk_system_group_fields_group_types FOREIGN KEY (group_type_id) REFERENCES group_types(id),
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS system_person_group_fields (
id varchar(50),
is_required boolean DEFAULT FALSE,
name varchar(50),
placeholder varchar(50),
help varchar(255),
section_id uuid,
row smallint,
col smallint,
type data_type,
list_id uuid,
is_multi boolean DEFAULT FALSE,
is_auto boolean DEFAULT FALSE,
auto text,
group_type_id uuid NOT NULL,
width smallint DEFAULT 50,
position smallint,
is_hidden boolean DEFAULT FALSE,
is_field boolean DEFAULT TRUE,
CONSTRAINT pk_system_person_group_fields PRIMARY KEY (id),
CONSTRAINT fk_system_person_group_fields_group_sections FOREIGN KEY (section_id) REFERENCES person_group_sections(id) ON DELETE SET NULL,
CONSTRAINT fk_system_person_group_fields_lists FOREIGN KEY (list_id) REFERENCES lists(id),
CONSTRAINT fk_system_person_group_fields_group_types FOREIGN KEY (group_type_id) REFERENCES group_types(id),
CONSTRAINT col_check CHECK(col in (0,1,2))
);
CREATE TABLE IF NOT EXISTS participations (
activity_id uuid NOT NULL,
person_id uuid NOT NULL,
status_id uuid NOT NULL,
CONSTRAINT pk_participations PRIMARY KEY (activity_id,person_id),
CONSTRAINT fk_participations_activities FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
CONSTRAINT fk_participations_participation_statuses FOREIGN KEY (status_id) REFERENCES participation_statuses(id) ON DELETE RESTRICT,
CONSTRAINT fk_participations_persons FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
);
CREATE VIEW person_fields_view AS 
SELECT * FROM ( SELECT s.id, s.is_required, s.name, s.placeholder, s.help, s.section_id, s.row,
s.col, s.type, s.list_id, s.is_multi, s.is_auto, s.auto, s.person_type_id, s.width, s.position,
s.is_hidden, s.is_field, true as "is_system"
FROM system_person_fields s
UNION
SELECT CAST(p.id as varchar(36)), p.is_required, p.name, p.placeholder, p.help, p.section_id, p.row,
p.col, p.type, p.list_id, p.is_multi, p.is_auto, p.auto, p.person_type_id, p.width, p.position,
p.is_hidden, true as "is_field", false as "is_system"
FROM person_fields p );
CREATE VIEW group_fields_view AS 
SELECT * FROM ( SELECT s.id, s.is_required, s.name, s.placeholder, s.help, s.section_id, s.row,
s.col, s.type, s.list_id, s.is_multi, s.is_auto, s.auto, s.group_type_id, s.width, s.position,
s.is_hidden, s.is_field, true as "is_system"
FROM system_group_fields s
UNION
SELECT CAST(g.id as varchar(36)), g.is_required, g.name, g.placeholder, g.help, g.section_id, g.row,
g.col, g.type, g.list_id, g.is_multi, g.is_auto, g.auto, g.group_type_id, g.width, g.position,
g.is_hidden, true as "is_field", false as "is_system"
FROM group_fields g );
CREATE VIEW person_group_fields_view AS 
SELECT * FROM ( SELECT s.id, s.is_required, s.name, s.placeholder, s.help, s.section_id, s.row,
s.col, s.type, s.list_id, s.is_multi, s.is_auto, s.auto, s.group_type_id, s.width, s.position,
s.is_hidden, s.is_field, true as "is_system"
FROM system_person_group_fields s
UNION
SELECT CAST(g.id as varchar(36)), g.is_required, g.name, g.placeholder, g.help, g.section_id, g.row,
g.col, g.type, g.list_id, g.is_multi, g.is_auto, g.auto, g.group_type_id, g.width, g.position,
g.is_hidden, true as "is_field", false as "is_system"
FROM person_group_fields g );
CREATE OR REPLACE FUNCTION delete_from_data_trigger_function() RETURNS trigger
AS $dfdtf$
    DECLARE tblName VARCHAR(20);
	BEGIN
	FOREACH tblName IN ARRAY TG_ARGV LOOP
	 	EXECUTE 
		'UPDATE ' || quote_ident(tblName) || ' SET 
       data_0 = data_0 - $1, 
       data_1 = data_1 - $1, 
       data_2 = data_2 - $1, 
       data_3 = data_3 - $1,
       data_4 = data_4 - $1,
       data_5 = data_5 - $1,
       data_6 = data_6 - $1,
       data_7 = data_7 - $1,
       data_8 = data_8 - $1,
       data_9 = data_9 - $1,
       data_a = data_a - $1,
       data_b = data_b - $1,
       data_c = data_c - $1,
       data_d = data_d - $1,
       data_e = data_e - $1,
       data_f = data_f - $1' 
	   USING OLD.id::varchar;
	   END LOOP;
	   RETURN NULL;
	END;
$dfdtf$ language plpgsql;
CREATE OR REPLACE FUNCTION check_jsonb_integrity_function() RETURNS trigger
	AS $cjif$
	DECLARE rowId text;
			data_x_column varchar(10);
			ids text[];
			emptyIds uuid[];
			checker uuid;
	BEGIN
	IF NEW.is_draft = FALSE
	THEN
		EXECUTE 'SELECT array_agg(id::text) FROM '|| quote_ident(TG_ARGV[0]) ||' WHERE is_required = TRUE' INSERT INTO ids USING NULL;
		FOREACH rowId IN ARRAY ids LOOP
		BEGIN
			checker = rowId::uuid;
			data_x_column = 'data_'|| lower(left(rowId::varchar,1));
			EXECUTE 
				'SELECT array_agg(NEW.person_id::uuid) 
             	FROM  person_group_links  
             	WHERE ('|| quote_ident(data_x_column) ||' ->> $1 IS NULL OR '
			 	|| quote_ident(data_x_column) ||' ->> $1 = $4 OR '
			 	|| quote_ident(data_x_column) ||' ->> $1 = $5) NEW.person_id = $2 AND NEW.group_id = $3'
			 INSERT INTO emptyIds
			 USING rowId::varchar, NEW.person_id, NEW.group_id, '{}', '[]';
		EXCEPTION 
			WHEN SQLSTATE '22P02' THEN NULL;
			END;
		END LOOP;
		IF cardinality(emptyIds)>0 
		THEN 
			RAISE EXCEPTION 'Mandatory fields are not filled!';
		ELSE 
			RETURN NEW;
		END IF;
	ELSE
		RETURN NEW;
	END IF;
	END;
$cjif$ 
LANGUAGE plpgsql;
CREATE OR REPLACE FUNCTION check_is_required_fields_filled() RETURNS trigger
AS $cirff$
	BEGIN
		IF TG_TABLE_NAME IS NOT NULL THEN
			 NEW.is_draft:= false;
		END IF;
		RETURN NEW;
	END;
$cirff$ language plpgsql;
CREATE OR REPLACE TRIGGER calculate_is_draft_trigger_persons BEFORE UPDATE 
ON persons
FOR EACH ROW 
EXECUTE FUNCTION check_is_required_fields_filled();
CREATE OR REPLACE TRIGGER calculate_is_draft_trigger_groups BEFORE UPDATE 
ON groups
FOR EACH ROW 
EXECUTE FUNCTION check_is_required_fields_filled();
CREATE OR REPLACE TRIGGER delete_from_data_trigger_person_fields AFTER DELETE 
ON person_fields
FOR EACH ROW 
EXECUTE FUNCTION delete_from_data_trigger_function('persons');
CREATE OR REPLACE TRIGGER delete_from_data_trigger_person_types AFTER DELETE 
ON person_types
FOR EACH ROW 
EXECUTE FUNCTION delete_from_data_trigger_function('persons');
CREATE OR REPLACE TRIGGER delete_from_data_trigger_person_group_fields AFTER DELETE 
ON person_group_fields
FOR EACH ROW 
EXECUTE FUNCTION delete_from_data_trigger_function('person_group_links');
CREATE OR REPLACE TRIGGER update_person_group_links_trigger BEFORE 
UPDATE ON person_group_links
FOR EACH ROW
EXECUTE FUNCTION check_jsonb_integrity_function('person_group_fields_view');

