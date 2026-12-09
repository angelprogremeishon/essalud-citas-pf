import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Constancia } from '../../core/models/api.models';

/** CUS-07 Constancia de cita imprimible (window.print + CSS @media print). */
@Component({
  selector: 'app-constancia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    <section class="constancia card">
      <header><mat-icon>local_hospital</mat-icon><div><h2>EsSalud</h2><small>Constancia de cita médica</small></div></header>
      <p class="codigo">N.° {{ c().codigo }}</p>
      <dl>
        <dt>Paciente</dt><dd>{{ c().paciente }} ({{ c().numeroDocumento }})</dd>
        <dt>Especialidad</dt><dd>{{ c().especialidad }}</dd>
        <dt>Médico</dt><dd>{{ c().medico }}</dd>
        <dt>Fecha y hora</dt><dd>{{ c().fecha | date: 'dd/MM/yyyy' }} · {{ c().horaInicio }}</dd>
        <dt>Lugar</dt><dd>{{ c().consultorio }} · {{ c().centro }}</dd>
        <dt>Estado</dt><dd>{{ c().estado }}</dd>
        <dt>Registrada</dt><dd>{{ c().fechaRegistro | date: 'dd/MM/yyyy HH:mm' }}</dd>
      </dl>
      <p class="indicaciones"><strong>Indicaciones:</strong> {{ c().indicaciones }}</p>
      <button mat-flat-button class="no-print" (click)="imprimir()"><mat-icon>print</mat-icon> Imprimir constancia</button>
    </section>
  `,
  styles: [`
    .constancia { max-width: 640px; margin: 0 auto; }
    header { display: flex; gap: 12px; align-items: center; color: var(--essalud-blue-dark); border-bottom: 2px solid var(--essalud-blue); padding-bottom: 8px; }
    header mat-icon { font-size: 40px; width: 40px; height: 40px; } h2 { margin: 0; }
    .codigo { font-size: 1.3rem; font-weight: 500; }
    dl { display: grid; grid-template-columns: 140px 1fr; gap: 6px 12px; } dt { color: #5b6b7b; } dd { margin: 0; }
    .indicaciones { background: #f3f6fa; padding: 12px; border-radius: 8px; }
  `],
})
export class ConstanciaComponent {
  readonly c = input.required<Constancia>();
  imprimir(): void { window.print(); }
}
