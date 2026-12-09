-- Datos de prueba del Sistema de Gestión de Citas Médicas (EsSalud)
SET NAMES utf8mb4;
USE bd_citas_essalud;

INSERT INTO centro_asistencial (id_centro, codigo_renipress, nombre, nivel_atencion, red_asistencial, direccion) VALUES
(1, '00004567', 'Hospital Nacional Edgardo Rebagliati Martins', 'IV', 'Red Prestacional Rebagliati', 'Av. Edgardo Rebagliati 490, Jesús María, Lima'),
(2, '00004890', 'Policlínico Chincha', 'I', 'Red Asistencial Ica', 'Av. Benavides 215, Chincha Alta, Ica');

INSERT INTO especialidad (id_especialidad, nombre, descripcion, activo) VALUES
(1, 'Medicina General', 'Atención primaria y control de salud general', 1),
(2, 'Cardiología', 'Diagnóstico y tratamiento de enfermedades del corazón', 1),
(3, 'Pediatría', 'Atención médica de niños y adolescentes', 1),
(4, 'Traumatología', 'Lesiones del sistema músculo-esquelético', 1);

INSERT INTO asegurado (id_asegurado, tipo_documento, numero_documento, nombres, apellidos, fecha_nacimiento, sexo, telefono, correo, tipo_asegurado, estado_acreditacion, id_centro) VALUES
(1, 'DNI', '45871236', 'María Elena', 'Quispe Huamán', '1985-03-14', 'F', '987654321', 'maria.quispe@correo.pe', 'TITULAR', 'VIGENTE', 1),
(2, 'DNI', '40125987', 'Carlos Alberto', 'Rojas Mendoza', '1979-11-02', 'M', '976543210', 'carlos.rojas@correo.pe', 'TITULAR', 'VIGENTE', 1),
(3, 'DNI', '72458963', 'Lucía Fernanda', 'Torres Castillo', '2001-07-21', 'F', '965432109', 'lucia.torres@correo.pe', 'DERECHOHABIENTE', 'VIGENTE', 2),
(4, 'DNI', '09874512', 'José Luis', 'Paredes Vargas', '1958-01-30', 'M', '954321098', NULL, 'TITULAR', 'VIGENTE', 2),
(5, 'DNI', '76321458', 'Valeria Sofía', 'Mamani Condori', '2016-09-09', 'F', NULL, NULL, 'DERECHOHABIENTE', 'VIGENTE', 1),
(6, 'DNI', '43698521', 'Pedro Pablo', 'Gutiérrez Salas', '1990-05-17', 'M', '943210987', 'pedro.gutierrez@correo.pe', 'TITULAR', 'NO_VIGENTE', 1);

INSERT INTO medico (id_medico, cmp, rne, nombres, apellidos, activo, id_especialidad, id_centro) VALUES
(1, '045123', NULL, 'Ricardo', 'Valdivia Prado', 1, 1, 1),
(2, '051874', 'E12345', 'Andrea', 'Salazar Ortiz', 1, 2, 1),
(3, '038902', 'E20418', 'Luis Fernando', 'Cárdenas Rivas', 1, 3, 1),
(4, '047236', 'E30977', 'Patricia', 'Huaringa León', 1, 4, 2);

-- Usuarios de prueba. Contraseña de todos: Essalud2026 (hash BCrypt)
INSERT INTO usuario (id_usuario, username, password_hash, rol, activo, id_asegurado, id_medico) VALUES
(1, 'admin',         '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ADMIN',         1, NULL, NULL),
(2, 'admision01',    '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ADMISION',      1, NULL, NULL),
(3, 'programador01', '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'PROGRAMADOR',   1, NULL, NULL),
(4, 'medico01',      '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'MEDICO',        1, NULL, 1),
(5, 'jefe01',        '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'JEFE_SERVICIO', 1, NULL, NULL),
(6, 'atencion01',    '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ATENCION',      1, NULL, NULL),
(7, 'asegurado01',   '$2a$10$gA77Hw2YoE7OtYMfjaFufuAhMXY.TC7DLM4QKoMHvpRkDjYVA0W3G', 'ASEGURADO',     1, 1,    NULL);

INSERT INTO consultorio (id_consultorio, numero, piso, activo, id_centro) VALUES
(1, '101', 1, 1, 1),
(2, '205', 2, 1, 1),
(3, '102', 1, 1, 2);

-- Agendas con fechas relativas a CURDATE() para que nunca queden vencidas
INSERT INTO agenda_medica (id_agenda, fecha, turno, hora_inicio, hora_fin, minutos_por_cupo, estado, id_medico, id_consultorio) VALUES
(1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 1, 1),
(2, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'TARDE',  '14:00:00', '16:00:00', 30, 'PUBLICADA', 2, 2),
(3, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 3, 1),
(4, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'TARDE',  '14:00:00', '16:00:00', 30, 'PUBLICADA', 4, 3),
(5, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 1, 1),
(6, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 'TARDE',  '14:00:00', '16:00:00', 30, 'PUBLICADA', 2, 2),
(7, DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 3, 1),
(8, DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'MANANA', '08:00:00', '10:00:00', 30, 'PUBLICADA', 4, 3);

-- 4 cupos de 30 min por agenda = 32 cupos (ids correlativos por agenda)
INSERT INTO cupo (hora_inicio, hora_fin, es_adicional, estado, id_agenda)
SELECT ADDTIME(a.hora_inicio, SEC_TO_TIME(n.i * a.minutos_por_cupo * 60)),
       ADDTIME(a.hora_inicio, SEC_TO_TIME((n.i + 1) * a.minutos_por_cupo * 60)),
       0, 'LIBRE', a.id_agenda
FROM agenda_medica a
CROSS JOIN (SELECT 0 AS i UNION SELECT 1 UNION SELECT 2 UNION SELECT 3) n
ORDER BY a.id_agenda, n.i;

-- Un cupo bloqueado y tres reservados por citas existentes
UPDATE cupo SET estado = 'BLOQUEADO' WHERE id_cupo = 8;
UPDATE cupo SET estado = 'RESERVADO' WHERE id_cupo IN (1, 5, 9);

INSERT INTO cita (id_cita, codigo, fecha_registro, canal, estado, observacion, id_asegurado, id_cupo) VALUES
(1, CONCAT('CIT-', DATE_FORMAT(CURDATE(), '%y%m%d'), '-0001'), NOW(), 'WEB',        'PROGRAMADA', NULL, 1, 1),
(2, CONCAT('CIT-', DATE_FORMAT(CURDATE(), '%y%m%d'), '-0002'), NOW(), 'PRESENCIAL', 'PROGRAMADA', 'Control cardiológico', 2, 5),
(3, CONCAT('CIT-', DATE_FORMAT(CURDATE(), '%y%m%d'), '-0003'), NOW(), 'TELEFONICO', 'PROGRAMADA', NULL, 5, 9);

INSERT INTO notificacion (tipo, canal, mensaje, fecha_envio, estado, id_cita)
SELECT 'CONFIRMACION', IF(a.correo IS NULL, 'SMS', 'CORREO'),
       CONCAT('Su cita ', c.codigo, ' fue registrada.'), NOW(), 'ENVIADA', c.id_cita
FROM cita c JOIN asegurado a ON a.id_asegurado = c.id_asegurado;

-- Solicitudes pendientes en lista de espera (Medicina General y Cardiología)
INSERT INTO lista_espera (id_solicitud, fecha_solicitud, prioridad, estado, id_asegurado, id_especialidad, id_cita) VALUES
(1, NOW(), 2, 'PENDIENTE', 3, 1, NULL),
(2, NOW(), 1, 'PENDIENTE', 4, 2, NULL);
