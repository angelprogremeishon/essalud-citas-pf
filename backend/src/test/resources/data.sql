INSERT INTO centro_asistencial (id_centro, codigo_renipress, nombre, nivel_atencion, red_asistencial, direccion) VALUES
(1, '00004567', 'Hospital Nacional Edgardo Rebagliati Martins', 'IV', 'Red Prestacional Rebagliati', 'Av. Edgardo Rebagliati 490, Lima'),
(2, '00004890', 'Policlinico Chincha', 'I', 'Red Asistencial Ica', 'Av. Benavides 215, Chincha Alta');
INSERT INTO especialidad (id_especialidad, nombre, descripcion, activo) VALUES
(1, 'Medicina General', 'Atencion primaria', true),
(2, 'Cardiologia', 'Enfermedades del corazon', true),
(3, 'Pediatria', 'Atencion de ninos', true),
(4, 'Traumatologia', 'Sistema musculo-esqueletico', true);
INSERT INTO asegurado (id_asegurado, tipo_documento, numero_documento, nombres, apellidos, fecha_nacimiento, sexo, telefono, correo, tipo_asegurado, estado_acreditacion, id_centro) VALUES
(1, 'DNI', '45871236', 'Maria Elena', 'Quispe Huaman', '1985-03-14', 'F', '987654321', 'maria.quispe@correo.pe', 'TITULAR', 'VIGENTE', 1),
(2, 'DNI', '40125987', 'Carlos Alberto', 'Rojas Mendoza', '1979-11-02', 'M', '976543210', 'carlos.rojas@correo.pe', 'TITULAR', 'VIGENTE', 1),
(3, 'DNI', '72458963', 'Lucia Fernanda', 'Torres Castillo', '2001-07-21', 'F', '965432109', 'lucia.torres@correo.pe', 'DERECHOHABIENTE', 'VIGENTE', 2),
(4, 'DNI', '09874512', 'Jose Luis', 'Paredes Vargas', '1958-01-30', 'M', '954321098', NULL, 'TITULAR', 'VIGENTE', 2),
(5, 'DNI', '76321458', 'Valeria Sofia', 'Mamani Condori', '2016-09-09', 'F', NULL, NULL, 'DERECHOHABIENTE', 'VIGENTE', 1),
(6, 'DNI', '43698521', 'Pedro Pablo', 'Gutierrez Salas', '1990-05-17', 'M', '943210987', 'pedro.gutierrez@correo.pe', 'TITULAR', 'NO_VIGENTE', 1);
INSERT INTO medico (id_medico, cmp, rne, nombres, apellidos, activo, id_especialidad, id_centro) VALUES
(1, '045123', NULL, 'Ricardo', 'Valdivia Prado', true, 1, 1),
(2, '051874', 'E12345', 'Andrea', 'Salazar Ortiz', true, 2, 1),
(3, '038902', 'E20418', 'Luis Fernando', 'Cardenas Rivas', true, 3, 1),
(4, '047236', 'E30977', 'Patricia', 'Huaringa Leon', true, 4, 2);
INSERT INTO usuario (id_usuario, username, password_hash, rol, activo, id_asegurado, id_medico) VALUES
(1, 'admin', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ADMIN', true, NULL, NULL),
(2, 'admision01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ADMISION', true, NULL, NULL),
(3, 'programador01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'PROGRAMADOR', true, NULL, NULL),
(4, 'medico01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'MEDICO', true, NULL, 1),
(5, 'jefe01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'JEFE_SERVICIO', true, NULL, NULL),
(6, 'atencion01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ATENCION', true, NULL, NULL),
(7, 'asegurado01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ASEGURADO', true, 1, NULL);
INSERT INTO consultorio (id_consultorio, numero, piso, activo, id_centro) VALUES
(1, '101', 1, true, 1), (2, '205', 2, true, 1), (3, '102', 1, true, 2);

INSERT INTO agenda_medica (id_agenda, fecha, turno, hora_inicio, hora_fin, minutos_por_cupo, estado, id_medico, id_consultorio) VALUES
(1, DATEADD('DAY', 1, CURRENT_DATE), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 1, 1),
(2, DATEADD('DAY', 1, CURRENT_DATE), 'TARDE', '14:00:00', '16:00:00', 30, 'PUBLICADA', 2, 2),
(3, DATEADD('DAY', 2, CURRENT_DATE), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 3, 1),
(4, DATEADD('DAY', 2, CURRENT_DATE), 'TARDE', '14:00:00', '16:00:00', 30, 'PUBLICADA', 4, 3),
(5, DATEADD('DAY', 3, CURRENT_DATE), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 1, 1),
(6, DATEADD('DAY', 3, CURRENT_DATE), 'TARDE', '14:00:00', '16:00:00', 30, 'PUBLICADA', 2, 2),
(7, DATEADD('DAY', 4, CURRENT_DATE), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 3, 1),
(8, DATEADD('DAY', 4, CURRENT_DATE), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 4, 3);
INSERT INTO cupo (id_cupo, hora_inicio, hora_fin, es_adicional, estado, id_agenda) VALUES
(1, '08:00:00', '08:30:00', false, 'RESERVADO', 1),
(2, '08:30:00', '09:00:00', false, 'LIBRE', 1),
(3, '09:00:00', '09:30:00', false, 'LIBRE', 1),
(4, '09:30:00', '10:00:00', false, 'LIBRE', 1),
(5, '14:00:00', '14:30:00', false, 'RESERVADO', 2),
(6, '14:30:00', '15:00:00', false, 'LIBRE', 2),
(7, '15:00:00', '15:30:00', false, 'LIBRE', 2),
(8, '15:30:00', '16:00:00', false, 'BLOQUEADO', 2),
(9, '08:00:00', '08:30:00', false, 'RESERVADO', 3),
(10, '08:30:00', '09:00:00', false, 'LIBRE', 3),
(11, '09:00:00', '09:30:00', false, 'LIBRE', 3),
(12, '09:30:00', '10:00:00', false, 'LIBRE', 3),
(13, '14:00:00', '14:30:00', false, 'LIBRE', 4),
(14, '14:30:00', '15:00:00', false, 'LIBRE', 4),
(15, '15:00:00', '15:30:00', false, 'LIBRE', 4),
(16, '15:30:00', '16:00:00', false, 'LIBRE', 4),
(17, '08:00:00', '08:30:00', false, 'LIBRE', 5),
(18, '08:30:00', '09:00:00', false, 'LIBRE', 5),
(19, '09:00:00', '09:30:00', false, 'LIBRE', 5),
(20, '09:30:00', '10:00:00', false, 'LIBRE', 5),
(21, '14:00:00', '14:30:00', false, 'LIBRE', 6),
(22, '14:30:00', '15:00:00', false, 'LIBRE', 6),
(23, '15:00:00', '15:30:00', false, 'LIBRE', 6),
(24, '15:30:00', '16:00:00', false, 'LIBRE', 6),
(25, '08:00:00', '08:30:00', false, 'LIBRE', 7),
(26, '08:30:00', '09:00:00', false, 'LIBRE', 7),
(27, '09:00:00', '09:30:00', false, 'LIBRE', 7),
(28, '09:30:00', '10:00:00', false, 'LIBRE', 7),
(29, '08:00:00', '08:30:00', false, 'LIBRE', 8),
(30, '08:30:00', '09:00:00', false, 'LIBRE', 8),
(31, '09:00:00', '09:30:00', false, 'LIBRE', 8),
(32, '09:30:00', '10:00:00', false, 'LIBRE', 8);
INSERT INTO cita (id_cita, codigo, fecha_registro, canal, estado, observacion, id_asegurado, id_cupo) VALUES
(1, 'CIT-000000-0001', CURRENT_TIMESTAMP, 'WEB', 'PROGRAMADA', NULL, 1, 1),
(2, 'CIT-000000-0002', CURRENT_TIMESTAMP, 'PRESENCIAL', 'PROGRAMADA', 'Control cardiologico', 2, 5),
(3, 'CIT-000000-0003', CURRENT_TIMESTAMP, 'TELEFONICO', 'PROGRAMADA', NULL, 5, 9);
INSERT INTO lista_espera (id_solicitud, fecha_solicitud, prioridad, estado, id_asegurado, id_especialidad, id_cita) VALUES
(1, CURRENT_TIMESTAMP, 2, 'PENDIENTE', 3, 1, NULL),
(2, CURRENT_TIMESTAMP, 1, 'PENDIENTE', 4, 2, NULL);

ALTER TABLE centro_asistencial ALTER COLUMN id_centro RESTART WITH 3;
ALTER TABLE especialidad ALTER COLUMN id_especialidad RESTART WITH 5;
ALTER TABLE asegurado ALTER COLUMN id_asegurado RESTART WITH 7;
ALTER TABLE usuario ALTER COLUMN id_usuario RESTART WITH 8;
ALTER TABLE medico ALTER COLUMN id_medico RESTART WITH 5;
ALTER TABLE consultorio ALTER COLUMN id_consultorio RESTART WITH 4;
ALTER TABLE agenda_medica ALTER COLUMN id_agenda RESTART WITH 9;
ALTER TABLE cupo ALTER COLUMN id_cupo RESTART WITH 33;
ALTER TABLE cita ALTER COLUMN id_cita RESTART WITH 4;
ALTER TABLE lista_espera ALTER COLUMN id_solicitud RESTART WITH 3;
