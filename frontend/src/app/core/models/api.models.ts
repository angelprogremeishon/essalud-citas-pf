export type Rol = 'ADMIN' | 'ADMISION' | 'PROGRAMADOR' | 'MEDICO' | 'JEFE_SERVICIO' | 'ASEGURADO';

export interface ApiError {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string> | null;
}

export interface LoginRequest { username: string; password: string }
export interface LoginResponse {
  token: string;
  username: string;
  rol: Rol;
  idAsegurado: number | null;
  idMedico: number | null;
  expiraEn: string | number;
}
export interface Usuario {
  username: string;
  rol: Rol;
  idAsegurado: number | null;
  idMedico: number | null;
}

export interface Especialidad { idEspecialidad: number; nombre: string; descripcion: string; activo: boolean }
export type EspecialidadRequest = Pick<Especialidad, 'nombre' | 'descripcion'>;

export interface Medico {
  idMedico: number; cmp: string; rne?: string | null; nombres: string; apellidos: string; activo: boolean;
  idEspecialidad: number; especialidad: string; idCentro: number; centro: string;
}
export interface MedicoRequest {
  cmp: string; rne?: string | null; nombres: string; apellidos: string; idEspecialidad: number; idCentro: number;
}
export interface Centro { idCentro: number; nombre: string }
export interface Consultorio { idConsultorio: number; numero: string | number; piso: string | number }

export type TurnoAgenda = 'MANANA' | 'TARDE' | 'MAÑANA' | string;
export type EstadoAgenda = 'BORRADOR' | 'PUBLICADA' | 'CERRADA' | string;
export interface Agenda {
  idAgenda: number; fecha: string; turno: string; horaInicio: string; horaFin: string; minutosPorCupo: number;
  estado: EstadoAgenda; idMedico: number; medico: string; especialidad: string; idConsultorio: number;
  consultorio: string; cuposTotales: number; cuposLibres: number;
}
export interface AgendaRequest {
  fecha: string; turno: string; horaInicio: string; horaFin: string; minutosPorCupo: number;
  idMedico: number; idConsultorio: number;
}
export interface CupoAdicionalRequest { horaInicio: string; horaFin: string }

export interface Acreditacion {
  idAsegurado: number; numeroDocumento: string; nombreCompleto: string; tipoAsegurado: string;
  estadoAcreditacion: string; vigente: boolean; centro: string;
}

export interface CupoDisponible {
  idCupo: number; fecha: string; horaInicio: string; horaFin: string; turno: string; medico: string;
  especialidad: string; consultorio: string; centro: string; esAdicional: boolean;
}

export type EstadoCita = 'PROGRAMADA' | 'REPROGRAMADA' | 'ANULADA' | 'ATENDIDA' | 'NO_ASISTIO' | string;
export interface CitaDetalle {
  idCita: number; codigo: string; fechaRegistro: string; canal: string; estado: EstadoCita;
  observacion: string | null; idAsegurado: number; paciente: string; numeroDocumento: string;
  idCupo: number; fecha: string; horaInicio: string; horaFin: string; medico: string;
  especialidad: string; consultorio: string; centro: string;
}
export interface CitaRequest { numeroDocumento: string; idCupo: number; canal: string; observacion?: string | null }
export interface Constancia {
  codigo: string; fechaRegistro: string; paciente: string; numeroDocumento: string; especialidad: string;
  medico: string; fecha: string; horaInicio: string; consultorio: string; centro: string; estado: string;
  indicaciones: string;
}
export interface ReprogramarRequest { idCupoNuevo: number; motivo: string }
export interface AnularRequest { motivo: string }
export interface CitaFiltros { estado?: string; numeroDocumento?: string; fecha?: string }

export interface SolicitudEspera {
  idSolicitud: number; fechaSolicitud: string; prioridad: number; estado: string; idAsegurado: number;
  paciente: string; numeroDocumento: string; idEspecialidad: number; especialidad: string; idCita: number | null;
}
export interface SolicitudEsperaRequest { numeroDocumento: string; idEspecialidad: number; prioridad: number }

export interface Notificacion {
  idNotificacion: number; tipo: string; canal: string; mensaje: string; fechaEnvio: string; estado: string;
  idCita: number; codigoCita: string;
}

export interface AtencionRequest { idCita: number; asistio: boolean; diagnosticoCie10?: string | null; observacion?: string | null }

export interface ResumenEspecialidad { especialidad: string; total: number; atendidas: number; noAsistio: number }
export interface ReporteResumen {
  totalCitas: number;
  porEstado: Record<string, number>;
  porEspecialidad: ResumenEspecialidad[];
  porCanal: Record<string, number>;
  tasaInasistencia: number;
  diferimientoPromedioDias: number;
  listaEsperaPendiente: number;
}

export interface Reclamo {
  idReclamo?: number; id?: number; numeroDocumento?: string; descripcion: string; idCita?: number | null;
  estado?: string; respuesta?: string | null; fecha?: string; fechaRegistro?: string; [k: string]: unknown;
}
export interface ReclamoRequest { numeroDocumento: string; descripcion: string; idCita?: number | null }
export interface ReclamoRespuestaRequest { respuesta: string; estado: string }
