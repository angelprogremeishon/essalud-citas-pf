import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DecimalPipe, KeyValuePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReportesApi } from '../../core/api/otros.api';
import { ReporteResumen } from '../../core/models/api.models';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

/** CUS-14 Reportes: tarjetas resumen + barras CSS (sin librerías). */
@Component({
  selector: 'app-reportes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DecimalPipe, KeyValuePipe, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Reportes</h1><p class="subtitle">CUS-14 · Indicadores de citas</p></div></div>
      <div class="card">
        <form class="filters" [formGroup]="form" (ngSubmit)="cargar()">
          <mat-form-field appearance="outline"><mat-label>Desde</mat-label><input matInput type="date" formControlName="desde" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Hasta</mat-label><input matInput type="date" formControlName="hasta" /></mat-form-field>
          <button mat-flat-button type="submit"><mat-icon>refresh</mat-icon> Generar</button>
        </form>
      </div>
      <app-state-view [loading]="cargando()" [empty]="!cargando() && !data()" message="Sin datos para el rango." />
      @if (data(); as d) {
        <div class="kpis">
          <div class="card kpi"><small>Total de citas</small><strong>{{ d.totalCitas }}</strong></div>
          <div class="card kpi"><small>Tasa de inasistencia</small><strong>{{ pct(d.tasaInasistencia) | number: '1.0-1' }}%</strong></div>
          <div class="card kpi"><small>Diferimiento promedio</small><strong>{{ d.diferimientoPromedioDias | number: '1.0-1' }} días</strong></div>
          <div class="card kpi"><small>Lista de espera pendiente</small><strong>{{ d.listaEsperaPendiente }}</strong></div>
        </div>
        <div class="charts">
          <section class="card"><h3>Citas por estado</h3>
            @for (e of d.porEstado | keyvalue; track e.key) {
              <div class="bar-row"><span>{{ e.key }}</span><div class="bar"><i [style.width.%]="ancho(e.value, maxEstado())"></i></div><b>{{ e.value }}</b></div>
            }
          </section>
          <section class="card"><h3>Citas por canal</h3>
            @for (e of d.porCanal | keyvalue; track e.key) {
              <div class="bar-row"><span>{{ e.key }}</span><div class="bar alt"><i [style.width.%]="ancho(e.value, maxCanal())"></i></div><b>{{ e.value }}</b></div>
            }
          </section>
          <section class="card wide"><h3>Por especialidad</h3>
            @for (e of d.porEspecialidad; track e.especialidad) {
              <div class="bar-row"><span>{{ e.especialidad }}</span>
                <div class="bar"><i [style.width.%]="ancho(e.total, maxEsp())"></i></div>
                <b>{{ e.total }}</b><small>({{ e.atendidas }} atendidas · {{ e.noAsistio }} no asistió)</small></div>
            } @empty { <p>Sin registros.</p> }
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin: 16px 0; }
    .kpi { display: flex; flex-direction: column; } .kpi small { color: #5b6b7b; } .kpi strong { font-size: 2rem; color: var(--essalud-blue-dark); }
    .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; } .wide { grid-column: 1 / -1; }
    h3 { margin-top: 0; color: var(--essalud-blue-dark); }
    .bar-row { display: grid; grid-template-columns: 150px 1fr auto auto; gap: 8px; align-items: center; margin: 8px 0; }
    .bar { background: #e8eef4; border-radius: 6px; height: 16px; overflow: hidden; } .bar i { display: block; height: 100%; background: var(--essalud-blue); min-width: 2px; }
    .bar.alt i { background: var(--essalud-green); } small { color: #5b6b7b; }
    @media (max-width: 600px) { .bar-row { grid-template-columns: 100px 1fr auto; } .bar-row small { display: none; } }
  `],
})
export class ReportesComponent {
  private readonly api = inject(ReportesApi);
  readonly data = signal<ReporteResumen | null>(null);
  readonly cargando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({ desde: [''], hasta: [''] });
  readonly maxEstado = computed(() => Math.max(1, ...Object.values(this.data()?.porEstado ?? {})));
  readonly maxCanal = computed(() => Math.max(1, ...Object.values(this.data()?.porCanal ?? {})));
  readonly maxEsp = computed(() => Math.max(1, ...(this.data()?.porEspecialidad ?? []).map((e) => e.total)));

  constructor() { this.cargar(); }

  /** La tasa puede llegar como fracción (0.12) o porcentaje (12). */
  pct(t: number): number { return t <= 1 ? t * 100 : t; }
  ancho(v: number, max: number): number { return (v / max) * 100; }

  cargar(): void {
    this.cargando.set(true);
    const { desde, hasta } = this.form.getRawValue();
    this.api.resumen(desde, hasta).subscribe({
      next: (r) => { this.data.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }
}
