import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth/auth.service';
import { MENU } from '../../core/nav/menu';

const SALUDO: Record<string, string> = {
  ADMIN: 'Administre catálogos, agendas, reportes y atención desde un solo lugar.',
  ADMISION: 'Registre citas, verifique acreditaciones y gestione la lista de espera.',
  PROGRAMADOR: 'Cree y publique las agendas médicas.',
  MEDICO: 'Revise sus citas del día y registre la atención.',
  JEFE_SERVICIO: 'Consulte indicadores y habilite cupos adicionales.',
  ASEGURADO: 'Reserve, reprograme o anule sus citas médicas.',
};

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Bienvenido, {{ auth.usuario()?.username }}</h1>
          <p class="subtitle">{{ saludo() }}</p>
        </div>
      </div>
      <div class="grid">
        @for (a of accesos(); track a.path) {
          <a class="card tile" [routerLink]="a.path">
            <mat-icon>{{ a.icon }}</mat-icon>
            <strong>{{ a.label }}</strong>
            @if (a.cus) { <small>{{ a.cus }}</small> }
          </a>
        }
      </div>
    </div>
  `,
  styles: [`
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 16px; }
    .tile { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; text-decoration: none; color: var(--essalud-blue-dark);
      transition: transform .15s, box-shadow .15s; }
    .tile:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,40,90,.2); }
    .tile mat-icon { font-size: 32px; width: 32px; height: 32px; color: var(--essalud-blue); }
    small { color: #5b6b7b; }
  `],
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
  readonly saludo = computed(() => SALUDO[this.auth.rol() ?? ''] ?? '');
  readonly accesos = computed(() => MENU.filter((m) => m.path !== '/dashboard' && this.auth.hasRole(m.roles)));
}
