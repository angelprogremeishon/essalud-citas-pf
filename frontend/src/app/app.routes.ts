import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/auth.guard';
import { rolesDe } from './core/nav/menu';
import { ShellComponent } from './layout/shell.component';

const g = (path: string) => ({ canActivate: [roleGuard], data: { roles: rolesDe(path) } });

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent) },
  {
    path: '',
    component: ShellComponent,
    canActivate: [roleGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'especialidades', ...g('/especialidades'), loadComponent: () => import('./features/catalogos/especialidades.component').then((m) => m.EspecialidadesComponent) },
      { path: 'medicos', ...g('/medicos'), loadComponent: () => import('./features/catalogos/medicos.component').then((m) => m.MedicosComponent) },
      { path: 'agendas', ...g('/agendas'), loadComponent: () => import('./features/agendas/agendas.component').then((m) => m.AgendasComponent) },
      { path: 'acreditacion', ...g('/acreditacion'), loadComponent: () => import('./features/acreditacion/acreditacion.component').then((m) => m.AcreditacionComponent) },
      { path: 'citas/nueva', ...g('/citas/nueva'), loadComponent: () => import('./features/citas/registrar-cita.component').then((m) => m.RegistrarCitaComponent) },
      { path: 'citas', ...g('/citas'), loadComponent: () => import('./features/citas/citas-list.component').then((m) => m.CitasListComponent) },
      { path: 'citas/:id', ...g('/citas'), loadComponent: () => import('./features/citas/cita-detalle.component').then((m) => m.CitaDetalleComponent) },
      { path: 'lista-espera', ...g('/lista-espera'), loadComponent: () => import('./features/lista-espera/lista-espera.component').then((m) => m.ListaEsperaComponent) },
      { path: 'notificaciones', ...g('/notificaciones'), loadComponent: () => import('./features/notificaciones/notificaciones.component').then((m) => m.NotificacionesComponent) },
      { path: 'atencion', ...g('/atencion'), loadComponent: () => import('./features/atencion/atencion.component').then((m) => m.AtencionComponent) },
      { path: 'reportes', ...g('/reportes'), loadComponent: () => import('./features/reportes/reportes.component').then((m) => m.ReportesComponent) },
      { path: 'reclamos', ...g('/reclamos'), loadComponent: () => import('./features/reclamos/reclamos.component').then((m) => m.ReclamosComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
