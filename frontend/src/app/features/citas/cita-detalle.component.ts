import { ChangeDetectionStrategy, Component, inject, input, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CitasApi } from '../../core/api/citas.api';
import { CitaDetalle, Constancia, Notificacion } from '../../core/models/api.models';
import { CitaCardComponent } from '../../shared/cita-card/cita-card.component';
import { ConstanciaComponent } from '../../shared/constancia/constancia.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';
import { CitaAccionesService } from './cita-acciones.service';
import { DatePipe } from '@angular/common';

/** Detalle de cita + constancia (CUS-07) + notificaciones de la cita (CUS-11). */
@Component({
  selector: 'app-cita-detalle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule, CitaCardComponent, ConstanciaComponent, StateViewComponent, DatePipe],
  template: `
    <div class="page">
      <div class="page-header no-print"><h1>Detalle de cita</h1><a mat-button routerLink="/citas"><mat-icon>arrow_back</mat-icon> Volver</a></div>
      <app-state-view [loading]="cargando()" />
      @if (cita(); as c) {
        <div class="no-print"><app-cita-card [cita]="c" (ver)="noop()" (reprogramar)="reprogramar()" (anular)="anular()" /></div>
        @if (constancia(); as k) { <div style="margin-top: 16px"><app-constancia [c]="k" /></div> }
        <div class="card no-print" style="margin-top: 16px">
          <h3>Notificaciones</h3>
          @for (n of notificaciones(); track n.idNotificacion) {
            <p><strong>{{ n.tipo }}</strong> ({{ n.canal }}) · {{ n.fechaEnvio | date: 'dd/MM/yyyy HH:mm' }}<br />{{ n.mensaje }}</p>
          } @empty { <p>Sin notificaciones.</p> }
        </div>
      }
    </div>
  `,
})
export class CitaDetalleComponent {
  readonly id = input.required<string>();
  private readonly api = inject(CitasApi);
  private readonly acciones = inject(CitaAccionesService);
  readonly cita = signal<CitaDetalle | null>(null);
  readonly constancia = signal<Constancia | null>(null);
  readonly notificaciones = signal<Notificacion[]>([]);
  readonly cargando = signal(true);

  constructor() { effect(() => this.cargar(Number(this.id()))); }

  private cargar(id: number): void {
    this.cargando.set(true);
    this.api.obtener(id).subscribe({
      next: (c) => { this.cita.set(c); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
    this.api.constancia(id).subscribe({ next: (k) => this.constancia.set(k), error: () => this.constancia.set(null) });
    this.api.notificaciones(id).subscribe({ next: (n) => this.notificaciones.set(n), error: () => this.notificaciones.set([]) });
  }

  noop(): void { /* ya estamos en el detalle */ }
  reprogramar(): void { const c = this.cita(); if (c) this.acciones.reprogramar(c).subscribe(() => this.cargar(c.idCita)); }
  anular(): void { const c = this.cita(); if (c) this.acciones.anular(c).subscribe(() => this.cargar(c.idCita)); }
}
