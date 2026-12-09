import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CitaDetalle } from '../../core/models/api.models';
import { EstadoBadgeComponent } from '../estado-badge/estado-badge.component';

/** Componente presentacional: muestra una cita y emite eventos, sin llamar al API. */
@Component({
  selector: 'app-cita-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EstadoBadgeComponent, MatButtonModule, MatIconModule, DatePipe],
  template: `
    <article class="cita">
      <header>
        <strong>{{ cita().codigo }}</strong>
        <app-estado-badge [estado]="cita().estado" />
      </header>
      <p class="esp">{{ cita().especialidad }}</p>
      <ul>
        <li><mat-icon>event</mat-icon> {{ cita().fecha | date: 'dd/MM/yyyy' }} · {{ cita().horaInicio }} - {{ cita().horaFin }}</li>
        <li><mat-icon>person</mat-icon> {{ cita().medico }}</li>
        <li><mat-icon>meeting_room</mat-icon> {{ cita().consultorio }} · {{ cita().centro }}</li>
        <li><mat-icon>badge</mat-icon> {{ cita().paciente }} ({{ cita().numeroDocumento }})</li>
      </ul>
      <footer class="no-print">
        <button mat-button (click)="ver.emit(cita())"><mat-icon>visibility</mat-icon> Detalle</button>
        @if (activa()) {
          <button mat-button (click)="reprogramar.emit(cita())"><mat-icon>update</mat-icon> Reprogramar</button>
          <button mat-button class="danger" (click)="anular.emit(cita())"><mat-icon>cancel</mat-icon> Anular</button>
        }
      </footer>
    </article>
  `,
  styles: [`
    .cita { background: #fff; border-radius: 12px; padding: 16px; box-shadow: 0 1px 3px rgba(0,40,90,.12); border-left: 4px solid var(--essalud-blue); }
    header { display: flex; justify-content: space-between; align-items: center; }
    .esp { margin: 4px 0 8px; font-size: 1.1rem; color: var(--essalud-blue-dark); }
    ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 4px; color: #33414f; }
    li { display: flex; gap: 8px; align-items: center; }
    li mat-icon { font-size: 18px; width: 18px; height: 18px; color: #5b6b7b; }
    footer { display: flex; flex-wrap: wrap; margin-top: 8px; }
    .danger { color: #b3261e; }
  `],
})
export class CitaCardComponent {
  readonly cita = input.required<CitaDetalle>();
  readonly ver = output<CitaDetalle>();
  readonly reprogramar = output<CitaDetalle>();
  readonly anular = output<CitaDetalle>();
  readonly activa = computed(() => ['PROGRAMADA', 'REPROGRAMADA'].includes(this.cita().estado));
}
