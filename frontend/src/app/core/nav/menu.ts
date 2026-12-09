import { Rol } from '../models/api.models';

export interface MenuItem { label: string; icon: string; path: string; roles?: Rol[]; cus: string }

const STAFF: Rol[] = ['ADMIN', 'ADMISION'];

/** Fuente única de verdad: el menú y los guards usan los mismos roles. */
export const MENU: MenuItem[] = [
  { label: 'Inicio', icon: 'home', path: '/dashboard', cus: '' },
  { label: 'Registrar cita', icon: 'event_available', path: '/citas/nueva', roles: [...STAFF, 'ASEGURADO'], cus: 'CUS-06' },
  { label: 'Citas', icon: 'event_note', path: '/citas', roles: [...STAFF, 'ASEGURADO', 'MEDICO'], cus: 'CUS-07/08/09' },
  { label: 'Verificar acreditación', icon: 'verified_user', path: '/acreditacion', roles: [...STAFF, 'ASEGURADO'], cus: 'CUS-04' },
  { label: 'Lista de espera', icon: 'hourglass_top', path: '/lista-espera', roles: [...STAFF, 'ASEGURADO'], cus: 'CUS-10' },
  { label: 'Notificaciones', icon: 'notifications', path: '/notificaciones', roles: [...STAFF, 'ASEGURADO', 'MEDICO'], cus: 'CUS-11' },
  { label: 'Atención', icon: 'medical_services', path: '/atencion', roles: ['MEDICO', 'ADMIN'], cus: 'CUS-12' },
  { label: 'Agendas', icon: 'calendar_month', path: '/agendas', roles: ['PROGRAMADOR', 'ADMIN', 'JEFE_SERVICIO'], cus: 'CUS-03/13' },
  { label: 'Especialidades', icon: 'category', path: '/especialidades', roles: ['ADMIN'], cus: 'CUS-02' },
  { label: 'Médicos', icon: 'stethoscope', path: '/medicos', roles: ['ADMIN'], cus: 'CUS-02' },
  { label: 'Reportes', icon: 'bar_chart', path: '/reportes', roles: ['JEFE_SERVICIO', 'ADMIN'], cus: 'CUS-14' },
  { label: 'Reclamos', icon: 'feedback', path: '/reclamos', roles: [...STAFF, 'ASEGURADO'], cus: 'CUS-15' },
];

export function rolesDe(path: string): Rol[] | undefined {
  return MENU.find((m) => m.path === path)?.roles;
}
