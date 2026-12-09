# API Contract — Sistema de Gestión de Citas Médicas (EsSalud)

Base URL: `http://localhost:8080/api` (configurable via `API_URL` in Angular environments).
Format: JSON, dates `yyyy-MM-dd`, times `HH:mm`, datetimes ISO-8601 `yyyy-MM-ddTHH:mm:ss`.
Auth: `Authorization: Bearer <jwt>` on every endpoint except `POST /api/auth/login`.

## Error envelope (all non-2xx)

```json
{ "timestamp": "2026-12-02T10:00:00", "status": 409, "error": "Conflict",
  "message": "El cupo seleccionado ya no está disponible", "path": "/api/citas",
  "fieldErrors": { "idCupo": "es obligatorio" } }
```
- 400 validation (`fieldErrors` present), 401 no/invalid token, 403 role not allowed,
  404 not found, 409 business rule violation (`ReglaNegocioException`).

## Roles
`ADMIN`, `ADMISION`, `PROGRAMADOR`, `MEDICO`, `JEFE_SERVICIO`, `ASEGURADO`.
Seed users (password for all: `Essalud2026`): `admin` (ADMIN), `admision01` (ADMISION),
`programador01` (PROGRAMADOR), `medico01` (MEDICO, linked to medico 1), `jefe01` (JEFE_SERVICIO),
`asegurado01` (ASEGURADO, linked to asegurado 1).

## CUS-01 Auth
- `POST /auth/login` `{username, password}` → 200 `{token, username, rol, idAsegurado|null, idMedico|null, expiraEn}`; 401 on bad credentials.
- `GET /auth/me` → `{username, rol, idAsegurado, idMedico}`.

## CUS-02 Especialidades y médicos (write: ADMIN; read: any authenticated)
- `GET /especialidades?soloActivas=true` → `[{idEspecialidad, nombre, descripcion, activo}]`
- `GET /especialidades/{id}`, `POST /especialidades`, `PUT /especialidades/{id}`, `DELETE /especialidades/{id}` (logical: activo=false → 204)
- `GET /medicos?idEspecialidad=` → `[{idMedico, cmp, rne, nombres, apellidos, activo, idEspecialidad, especialidad, idCentro, centro}]`
- `GET /medicos/{id}`, `POST /medicos`, `PUT /medicos/{id}`, `DELETE /medicos/{id}` (logical → 204)
  - body: `{cmp, rne?, nombres, apellidos, idEspecialidad, idCentro}`; 409 if cmp duplicated.
- `GET /centros` → `[{idCentro, nombre}]`, `GET /consultorios?idCentro=` → `[{idConsultorio, numero, piso}]`

## CUS-03 Agenda médica (PROGRAMADOR, ADMIN)
- `GET /agendas?desde=&hasta=&idMedico=` → `[{idAgenda, fecha, turno, horaInicio, horaFin, minutosPorCupo, estado, idMedico, medico, especialidad, idConsultorio, consultorio, cuposTotales, cuposLibres}]`
- `POST /agendas` `{fecha, turno, horaInicio, horaFin, minutosPorCupo, idMedico, idConsultorio}` → 201; generates cupos LIBRE automatically; 409 if médico already has an agenda that date+turno, or fecha in the past.
- `PATCH /agendas/{id}/publicar` → estado PUBLICADA. `PATCH /agendas/{id}/cerrar` → CERRADA.

## CUS-04 Acreditación (ADMISION, ADMIN, ASEGURADO for own document)
- `GET /asegurados/{numeroDocumento}/acreditacion` → `{idAsegurado, numeroDocumento, nombreCompleto, tipoAsegurado, estadoAcreditacion, vigente: boolean, centro}`; 404 unknown.

## CUS-05 Disponibilidad (any authenticated)
- `GET /cupos/disponibles?idEspecialidad=&fecha=` (fecha optional → next 14 days) → `[{idCupo, fecha, horaInicio, horaFin, turno, medico, especialidad, consultorio, centro, esAdicional}]` (only LIBRE cupos of PUBLICADA agendas, future).

## CUS-06..09 Citas
- `POST /citas` `{numeroDocumento, idCupo, canal, observacion?}` (ASEGURADO forced to own document and canal WEB) → 201 `CitaDetalle`; 409 if acreditación NO_VIGENTE, cupo not LIBRE, or asegurado already has a PROGRAMADA cita in the same especialidad. Transactional; creates notificación CONFIRMACION.
- `GET /citas?estado=&numeroDocumento=&fecha=` → `[CitaDetalle]` (ASEGURADO sees only own; MEDICO only own agenda).
- `GET /citas/{id}` → `CitaDetalle`
- `GET /citas/{id}/constancia` (CUS-07) → `{codigo, fechaRegistro, paciente, numeroDocumento, especialidad, medico, fecha, horaInicio, consultorio, centro, estado, indicaciones}`
- `PATCH /citas/{id}/reprogramar` (CUS-08) `{idCupoNuevo, motivo}` → `CitaDetalle`; frees old cupo, reserves new, estado REPROGRAMADA, movimiento REPROGRAMACION, notificación REPROGRAMACION.
- `PATCH /citas/{id}/anular` (CUS-09) `{motivo}` → `CitaDetalle`; frees cupo, movimiento ANULACION, notificación ANULACION, then assigns the freed cupo to the first PENDIENTE lista_espera request of that especialidad (prioridad desc, fecha asc) creating a new cita + notificación CUPO_LIBERADO.
- `CitaDetalle`: `{idCita, codigo, fechaRegistro, canal, estado, observacion, idAsegurado, paciente, numeroDocumento, idCupo, fecha, horaInicio, horaFin, medico, especialidad, consultorio, centro}`

## CUS-10 Lista de espera (ADMISION, ADMIN, ASEGURADO own)
- `GET /lista-espera?estado=&idEspecialidad=` → `[{idSolicitud, fechaSolicitud, prioridad, estado, idAsegurado, paciente, numeroDocumento, idEspecialidad, especialidad, idCita}]`
- `POST /lista-espera` `{numeroDocumento, idEspecialidad, prioridad (1-3)}` → 201; 409 if already PENDIENTE for that especialidad.
- `PATCH /lista-espera/{id}/cancelar` → CANCELADA.

## CUS-11 Notificaciones (simulated: persisted, estado ENVIADA, no real SMS)
- `GET /notificaciones?idCita=` → `[{idNotificacion, tipo, canal, mensaje, fechaEnvio, estado, idCita, codigoCita}]`

## CUS-12 Atención (MEDICO, ADMIN)
- `GET /atenciones/pendientes?fecha=` → citas PROGRAMADA/REPROGRAMADA of the logged médico for that date (`[CitaDetalle]`).
- `POST /atenciones` `{idCita, asistio, diagnosticoCie10?, observacion?}` → 201; cita → ATENDIDA or NO_ASISTIO; 409 if already registered.

## CUS-13 Cupos adicionales (JEFE_SERVICIO, ADMIN)
- `POST /agendas/{id}/cupos-adicionales` `{horaInicio, horaFin}` → 201 cupo with esAdicional=true.

## CUS-14 Reportes (JEFE_SERVICIO, ADMIN)
- `GET /reportes/resumen?desde=&hasta=` → `{totalCitas, porEstado: {PROGRAMADA: n, ...}, porEspecialidad: [{especialidad, total, atendidas, noAsistio}], porCanal: {WEB: n, ...}, tasaInasistencia, diferimientoPromedioDias, listaEsperaPendiente}`

## CUS-15 Reclamos (ASEGURADO creates own; ADMISION/ADMIN manage)
- `GET /reclamos`, `POST /reclamos` `{numeroDocumento, descripcion, idCita?}` → 201, `PATCH /reclamos/{id}/responder` `{respuesta, estado}`.

## Additive notes
- `CitaDetalle` also includes `idEspecialidad`.
- `POST /auth/login` and `GET /auth/me` also include `numeroDocumento` (null unless ASEGURADO). `expiraEn` is an ISO datetime.
- Reclamo response: `{idReclamo, codigo, fechaRegistro, descripcion, estado, respuesta, idAsegurado, paciente, numeroDocumento, idCita, codigoCita}`; `estado` in REGISTRADO|EN_TRAMITE|RESUELTO; `responder` accepts estado EN_TRAMITE or RESUELTO.
- `POST /atenciones` returns `{idAtencion, idCita, codigoCita, estadoCita, asistio, diagnosticoCie10, observacion, fechaHora}`.
- `tasaInasistencia` is a ratio 0..1 (noAsistio / (atendidas + noAsistio)).
