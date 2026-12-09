import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { CitasApi } from '../../core/api/citas.api';
import { CitaDetalle, Notificacion } from '../../core/models/api.models';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

/** CUS-11 Notificaciones (simuladas) por cita. */
@Component({
  selector: 'app-notificaciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatFormFieldModule, MatSelectModule, MatIconModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Notificaciones</h1><p class="subtitle">CUS-11 · Mensajes enviados por cita (simulados)</p></div></div>
      <div class="card">
        <mat-form-field appearance="outline"><mat-label>Cita</mat-label>
          <mat-select (selectionChange)="cargar($event.value)">
            <mat-option [value]="null">Todas</mat-option>
            @for (c of citas(); track c.idCita) { <mat-option [value]="c.idCita">{{ c.codigo }} · {{ c.especialidad }}</mat-option> }
          </mat-select></mat-form-field>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" message="No hay notificaciones." />
        @for (n of items(); track n.idNotificacion) {
          <article class="notif">
            <mat-icon>{{ n.canal === 'SMS' ? 'sms' : 'mail' }}</mat-icon>
            <div>
              <strong>{{ n.tipo }}</strong> · {{ n.codigoCita }} <app-estado-badge [estado]="n.estado" />
              <p>{{ n.mensaje }}</p><small>{{ n.fechaEnvio | date: 'dd/MM/yyyy HH:mm' }} · {{ n.canal }}</small>
            </div>
          </article>
        }
      </div>
    </div>
  `,
  styles: [`.notif { display: flex; gap: 12px; padding: 12px 0; border-top: 1px solid #e3e9ef; } .notif p { margin: 4px 0; }
    .notif mat-icon { color: var(--essalud-blue); }`],
})
export class NotificacionesComponent {
  private readonly api = inject(CitasApi);
  readonly citas = signal<CitaDetalle[]>([]);
  readonly items = signal<Notificacion[]>([]);
  readonly cargando = signal(false);

  constructor() { this.api.listar().subscribe((r) => this.citas.set(r)); this.cargar(null); }

  cargar(idCita: number | null): void {
    this.cargando.set(true);
    this.api.notificaciones(idCita).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }
}
