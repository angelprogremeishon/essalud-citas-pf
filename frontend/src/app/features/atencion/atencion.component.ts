import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Observable } from 'rxjs';
import { CitasApi } from '../../core/api/citas.api';
import { AtencionRequest, CitaDetalle } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { cie10, hoyIso } from '../../core/util/validators';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-atencion-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Registrar atención · {{ data.cita.codigo }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <p>{{ data.cita.paciente }} · {{ data.cita.horaInicio }}</p>
        <mat-slide-toggle formControlName="asistio">El paciente asistió</mat-slide-toggle>
        <mat-form-field appearance="outline" class="full-width" style="margin-top: 12px"><mat-label>Diagnóstico CIE-10 (opcional)</mat-label>
          <input matInput formControlName="diagnosticoCie10" placeholder="J00 o J00.1" maxlength="5" />
          @if (form.controls.diagnosticoCie10.invalid) { <mat-error>{{ msg() }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline" class="full-width"><mat-label>Observación (opcional)</mat-label>
          <textarea matInput rows="3" formControlName="observacion" maxlength="255"></textarea></mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Registrar</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`.full-width { width: 100%; min-width: 300px; }`],
})
export class AtencionDialogComponent {
  readonly data = inject<{ cita: CitaDetalle; guardar: (b: AtencionRequest) => Observable<unknown> }>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<AtencionDialogComponent, boolean>);
  readonly guardando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    asistio: [true],
    diagnosticoCie10: ['', [cie10()]],
    observacion: [''],
  });
  msg(): string { return errorMessage(this.form.controls.diagnosticoCie10); }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const v = this.form.getRawValue();
    this.data.guardar({ idCita: this.data.cita.idCita, asistio: v.asistio, diagnosticoCie10: v.diagnosticoCie10.trim() || null, observacion: v.observacion.trim() || null })
      .subscribe({ next: () => this.ref.close(true), error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); } });
  }
}

/** CUS-12 Atención médica: citas pendientes del día y registro de asistencia. */
@Component({
  selector: 'app-atencion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Atención médica</h1><p class="subtitle">CUS-12 · Citas pendientes de atención</p></div></div>
      <div class="card">
        <div class="filters">
          <mat-form-field appearance="outline"><mat-label>Fecha</mat-label>
            <input matInput type="date" [value]="fecha()" (change)="fecha.set($any($event.target).value); cargar()" /></mat-form-field>
        </div>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" message="No hay citas pendientes para la fecha." />
        @for (c of items(); track c.idCita) {
          <article class="fila">
            <div><strong>{{ c.horaInicio }}</strong> · {{ c.paciente }} ({{ c.numeroDocumento }})<br /><small>{{ c.codigo }} · {{ c.consultorio }}</small></div>
            <app-estado-badge [estado]="c.estado" />
            <button mat-flat-button (click)="registrar(c)"><mat-icon>medical_services</mat-icon> Registrar atención</button>
          </article>
        }
      </div>
    </div>
  `,
  styles: [`.fila { display: flex; gap: 16px; align-items: center; justify-content: space-between; flex-wrap: wrap; padding: 12px 0; border-top: 1px solid #e3e9ef; }`],
})
export class AtencionComponent {
  private readonly api = inject(CitasApi);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  readonly fecha = signal(hoyIso());
  readonly items = signal<CitaDetalle[]>([]);
  readonly cargando = signal(false);

  constructor() { this.cargar(); }

  cargar(): void {
    this.cargando.set(true);
    this.api.pendientes(this.fecha()).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  registrar(cita: CitaDetalle): void {
    this.dialog.open(AtencionDialogComponent, { data: { cita, guardar: (b: AtencionRequest) => this.api.registrarAtencion(b) } })
      .afterClosed().subscribe((ok) => { if (ok) { this.notify.success('Atención registrada.'); this.cargar(); } });
  }
}
