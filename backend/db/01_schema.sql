-- Script de creación de la base de datos del Sistema de Gestión de Citas (MySQL 8)
CREATE DATABASE IF NOT EXISTS bd_citas_essalud CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE bd_citas_essalud;

CREATE TABLE centro_asistencial (
  id_centro INT NOT NULL AUTO_INCREMENT,
  codigo_renipress VARCHAR(10) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  nivel_atencion VARCHAR(5) NOT NULL,
  red_asistencial VARCHAR(60) NOT NULL,
  direccion VARCHAR(150) NOT NULL,
  CONSTRAINT pk_centro_asistencial PRIMARY KEY (id_centro),
  CONSTRAINT uq_centro_asistencial_codigo_renipress UNIQUE (codigo_renipress)
) ENGINE=InnoDB;

CREATE TABLE especialidad (
  id_especialidad INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  descripcion VARCHAR(200) NULL,
  activo TINYINT(1) NOT NULL,
  CONSTRAINT pk_especialidad PRIMARY KEY (id_especialidad),
  CONSTRAINT uq_especialidad_nombre UNIQUE (nombre)
) ENGINE=InnoDB;

CREATE TABLE asegurado (
  id_asegurado INT NOT NULL AUTO_INCREMENT,
  tipo_documento VARCHAR(3) NOT NULL,
  numero_documento VARCHAR(12) NOT NULL,
  nombres VARCHAR(80) NOT NULL,
  apellidos VARCHAR(80) NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  sexo CHAR(1) NOT NULL,
  telefono VARCHAR(15) NULL,
  correo VARCHAR(100) NULL,
  tipo_asegurado ENUM('TITULAR','DERECHOHABIENTE') NOT NULL,
  estado_acreditacion ENUM('VIGENTE','NO_VIGENTE') NOT NULL,
  id_centro INT NOT NULL,
  CONSTRAINT pk_asegurado PRIMARY KEY (id_asegurado),
  CONSTRAINT uq_asegurado_numero_documento UNIQUE (numero_documento),
  CONSTRAINT fk_asegurado_centro_asistencial FOREIGN KEY (id_centro) REFERENCES centro_asistencial(id_centro)
) ENGINE=InnoDB;

CREATE TABLE medico (
  id_medico INT NOT NULL AUTO_INCREMENT,
  cmp VARCHAR(10) NOT NULL,
  rne VARCHAR(10) NULL,
  nombres VARCHAR(80) NOT NULL,
  apellidos VARCHAR(80) NOT NULL,
  activo TINYINT(1) NOT NULL,
  id_especialidad INT NOT NULL,
  id_centro INT NOT NULL,
  CONSTRAINT pk_medico PRIMARY KEY (id_medico),
  CONSTRAINT uq_medico_cmp UNIQUE (cmp),
  CONSTRAINT fk_medico_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad(id_especialidad),
  CONSTRAINT fk_medico_centro_asistencial FOREIGN KEY (id_centro) REFERENCES centro_asistencial(id_centro)
) ENGINE=InnoDB;

CREATE TABLE usuario (
  id_usuario INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  rol ENUM('ASEGURADO','ADMISION','PROGRAMADOR','MEDICO','JEFE_SERVICIO','ATENCION','ADMIN') NOT NULL,
  activo TINYINT(1) NOT NULL,
  id_asegurado INT NULL,
  id_medico INT NULL,
  CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuario_username UNIQUE (username),
  CONSTRAINT fk_usuario_asegurado FOREIGN KEY (id_asegurado) REFERENCES asegurado(id_asegurado),
  CONSTRAINT fk_usuario_medico FOREIGN KEY (id_medico) REFERENCES medico(id_medico)
) ENGINE=InnoDB;

CREATE TABLE consultorio (
  id_consultorio INT NOT NULL AUTO_INCREMENT,
  numero VARCHAR(10) NOT NULL,
  piso TINYINT NOT NULL,
  activo TINYINT(1) NOT NULL,
  id_centro INT NOT NULL,
  CONSTRAINT pk_consultorio PRIMARY KEY (id_consultorio),
  CONSTRAINT fk_consultorio_centro_asistencial FOREIGN KEY (id_centro) REFERENCES centro_asistencial(id_centro)
) ENGINE=InnoDB;

CREATE TABLE agenda_medica (
  id_agenda INT NOT NULL AUTO_INCREMENT,
  fecha DATE NOT NULL,
  turno ENUM('MANANA','TARDE') NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  minutos_por_cupo TINYINT NOT NULL,
  estado ENUM('PROGRAMADA','PUBLICADA','CERRADA') NOT NULL,
  id_medico INT NOT NULL,
  id_consultorio INT NOT NULL,
  CONSTRAINT pk_agenda_medica PRIMARY KEY (id_agenda),
  CONSTRAINT fk_agenda_medica_medico FOREIGN KEY (id_medico) REFERENCES medico(id_medico),
  CONSTRAINT fk_agenda_medica_consultorio FOREIGN KEY (id_consultorio) REFERENCES consultorio(id_consultorio)
) ENGINE=InnoDB;

CREATE TABLE cupo (
  id_cupo INT NOT NULL AUTO_INCREMENT,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  es_adicional TINYINT(1) NOT NULL,
  estado ENUM('LIBRE','RESERVADO','BLOQUEADO') NOT NULL,
  id_agenda INT NOT NULL,
  CONSTRAINT pk_cupo PRIMARY KEY (id_cupo),
  CONSTRAINT fk_cupo_agenda_medica FOREIGN KEY (id_agenda) REFERENCES agenda_medica(id_agenda)
) ENGINE=InnoDB;

CREATE TABLE cita (
  id_cita INT NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(15) NOT NULL,
  fecha_registro DATETIME NOT NULL,
  canal ENUM('PRESENCIAL','TELEFONICO','WEB') NOT NULL,
  estado ENUM('PROGRAMADA','REPROGRAMADA','ANULADA','ATENDIDA','NO_ASISTIO') NOT NULL,
  observacion VARCHAR(255) NULL,
  id_asegurado INT NOT NULL,
  id_cupo INT NOT NULL,
  CONSTRAINT pk_cita PRIMARY KEY (id_cita),
  CONSTRAINT uq_cita_codigo UNIQUE (codigo),
  CONSTRAINT fk_cita_asegurado FOREIGN KEY (id_asegurado) REFERENCES asegurado(id_asegurado),
  CONSTRAINT fk_cita_cupo FOREIGN KEY (id_cupo) REFERENCES cupo(id_cupo)
) ENGINE=InnoDB;

CREATE TABLE movimiento_cita (
  id_movimiento INT NOT NULL AUTO_INCREMENT,
  tipo ENUM('REPROGRAMACION','ANULACION') NOT NULL,
  motivo VARCHAR(255) NOT NULL,
  fecha_hora DATETIME NOT NULL,
  id_cita INT NOT NULL,
  id_usuario INT NOT NULL,
  CONSTRAINT pk_movimiento_cita PRIMARY KEY (id_movimiento),
  CONSTRAINT fk_movimiento_cita_cita FOREIGN KEY (id_cita) REFERENCES cita(id_cita),
  CONSTRAINT fk_movimiento_cita_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE lista_espera (
  id_solicitud INT NOT NULL AUTO_INCREMENT,
  fecha_solicitud DATETIME NOT NULL,
  prioridad TINYINT NOT NULL,
  estado ENUM('PENDIENTE','ASIGNADA','CANCELADA') NOT NULL,
  id_asegurado INT NOT NULL,
  id_especialidad INT NOT NULL,
  id_cita INT NULL,
  CONSTRAINT pk_lista_espera PRIMARY KEY (id_solicitud),
  CONSTRAINT fk_lista_espera_asegurado FOREIGN KEY (id_asegurado) REFERENCES asegurado(id_asegurado),
  CONSTRAINT fk_lista_espera_especialidad FOREIGN KEY (id_especialidad) REFERENCES especialidad(id_especialidad),
  CONSTRAINT fk_lista_espera_cita FOREIGN KEY (id_cita) REFERENCES cita(id_cita)
) ENGINE=InnoDB;

CREATE TABLE notificacion (
  id_notificacion INT NOT NULL AUTO_INCREMENT,
  tipo ENUM('CONFIRMACION','RECORDATORIO','REPROGRAMACION','ANULACION','CUPO_LIBERADO') NOT NULL,
  canal ENUM('SMS','CORREO') NOT NULL,
  mensaje VARCHAR(300) NOT NULL,
  fecha_envio DATETIME NULL,
  estado ENUM('PENDIENTE','ENVIADA','FALLIDA') NOT NULL,
  id_cita INT NOT NULL,
  CONSTRAINT pk_notificacion PRIMARY KEY (id_notificacion),
  CONSTRAINT fk_notificacion_cita FOREIGN KEY (id_cita) REFERENCES cita(id_cita)
) ENGINE=InnoDB;

CREATE TABLE atencion (
  id_atencion INT NOT NULL AUTO_INCREMENT,
  fecha_hora DATETIME NOT NULL,
  asistio TINYINT(1) NOT NULL,
  diagnostico_cie10 VARCHAR(10) NULL,
  observacion VARCHAR(255) NULL,
  id_cita INT NOT NULL,
  CONSTRAINT pk_atencion PRIMARY KEY (id_atencion),
  CONSTRAINT fk_atencion_cita FOREIGN KEY (id_cita) REFERENCES cita(id_cita),
  CONSTRAINT uq_atencion_id_cita UNIQUE (id_cita)
) ENGINE=InnoDB;

CREATE TABLE reclamo (
  id_reclamo INT NOT NULL AUTO_INCREMENT,
  codigo VARCHAR(15) NOT NULL,
  fecha_registro DATETIME NOT NULL,
  descripcion VARCHAR(500) NOT NULL,
  estado ENUM('REGISTRADO','EN_TRAMITE','RESUELTO') NOT NULL,
  respuesta VARCHAR(500) NULL,
  id_asegurado INT NOT NULL,
  id_cita INT NULL,
  CONSTRAINT pk_reclamo PRIMARY KEY (id_reclamo),
  CONSTRAINT uq_reclamo_codigo UNIQUE (codigo),
  CONSTRAINT fk_reclamo_asegurado FOREIGN KEY (id_asegurado) REFERENCES asegurado(id_asegurado),
  CONSTRAINT fk_reclamo_cita FOREIGN KEY (id_cita) REFERENCES cita(id_cita)
) ENGINE=InnoDB;

-- Índices de apoyo a las consultas de disponibilidad y de diferimiento
CREATE INDEX idx_agenda_fecha ON agenda_medica (fecha, turno);
CREATE INDEX idx_cupo_estado ON cupo (id_agenda, estado);
CREATE INDEX idx_cita_estado ON cita (estado, fecha_registro);
