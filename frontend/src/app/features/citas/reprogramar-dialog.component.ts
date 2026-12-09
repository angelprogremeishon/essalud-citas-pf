import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CuposApi } from '../../core/api/agendas.api';
import { EspecialidadesApi } from '../../core/api/catalogo.api';
import { CitaDetalle, CupoDisponible } from '../../core/models/api.models';
import { errorMessage } from '../../core/util/form-errors';
import { hoyIso } from '../../core/util/validators';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

export interface ReprogramarResultado { idCupoNuevo: number; motivo: string }

/** CUS-08: elige un nuevo cupo de la misma especialidad e indica el motivo. */
@Component({
  selector: 'app-reprogramar-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, DatePipe, StateViewComponent],
  template: `
    <h2 mat-dialog-title>Reprogramar cita {{ cita.codigo }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <p>Actual: {{ cita.fecha | date: 'dd/MM/yyyy' }} {{ cita.horaInicio }} · {{ cita.especialidad }}</p>
        <mat-form-field appearance="outline" class="full-width"><mat-label>Buscar desde fecha (opcional)</mat-label>
          <input matInput type="date" [min]="hoy" (change)="buscar($any($event.target).value)" /></mat-form-field>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && cupos().length === 0" message="No hay cupos disponibles para reprogramar." />
        @if (cupos().length) {
          <mat-form-field appearance="outline" class="full-width"><mat-label>Nuevo cupo</mat-label>
            <mat-select formControlName="idCupoNuevo">
              @for (c of cupos(); track c.idCupo) { <mat-option [value]="c.idCupo">{{ c.fecha | date: 'dd/MM/yyyy' }} {{ c.horaInicio }}-{{ c.horaFin }} · {{ c.medico }}</mat-option> }
            </mat-select>
            @if (form.controls.idCupoNuevo.invalid && form.controls.idCupoNuevo.touched) { <mat-error>Seleccione un cupo</mat-error> }
          </mat-form-field>
        }
        <mat-form-field appearance="outline" class="full-width"><mat-label>Motivo</mat-label>
          <textarea matInput rows="3" formControlName="motivo"></textarea>
          <mat-hint>Mínimo 10 caracteres</mat-hint>
          @if (form.controls.motivo.invalid && form.controls.motivo.touched) { <mat-error>{{ msg() }}</mat-error> }
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit">Reprogramar</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`.full-width { width: 100%; min-width: 320px; }`],
})
export class ReprogramarDialogComponent {
  readonly cita = inject<CitaDetalle>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<ReprogramarDialogComponent, ReprogramarResultado>);
  private readonly cuposApi = inject(CuposApi);
  private readonly espApi = inject(EspecialidadesApi);
  readonly hoy = hoyIso();
  readonly cupos = signal<CupoDisponible[]>([]);
  readonly cargando = signal(false);
  readonly form = inject(FormBuilder).group({
    idCupoNuevo: [null as number | null, Validators.required],
    motivo: ['', [Validators.required, Validators.minLength(10)]],
  });
  private idEspecialidad: number | null = null;

  constructor() {
    this.cargando.set(true);
    this.espApi.listar(false).subscribe({
      next: (l) => { this.idEspecialidad = l.find((e) => e.nombre === this.cita.especialidad)?.idEspecialidad ?? null; this.buscar(''); },
      error: () => this.cargando.set(false),
    });
  }

  msg(): string { return errorMessage(this.form.controls.motivo); }

  buscar(fecha: string): void {
    if (this.idEspecialidad == null) { this.cargando.set(false); return; }
    this.cargando.set(true);
    this.cuposApi.disponibles(this.idEspecialidad, fecha || null).subscribe({
      next: (r) => { this.cupos.set(r.filter((c) => c.idCupo !== this.cita.idCupo)); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.ref.close({ idCupoNuevo: v.idCupoNuevo!, motivo: v.motivo!.trim() });
  }
}
