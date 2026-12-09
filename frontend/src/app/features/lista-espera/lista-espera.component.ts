import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { EspecialidadesApi } from '../../core/api/catalogo.api';
import { ListaEsperaApi } from '../../core/api/otros.api';
import { Especialidad, SolicitudEspera } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { documentoValido } from '../../core/util/validators';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

/** CUS-10 Lista de espera. */
@Component({
  selector: 'app-lista-espera',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DatePipe, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Lista de espera</h1><p class="subtitle">CUS-10 · Solicitudes cuando no hay cupos disponibles</p></div></div>
      <div class="card">
        <h3>Registrar solicitud</h3>
        <form [formGroup]="form" (ngSubmit)="registrar()" class="filters">
          <mat-form-field appearance="outline"><mat-label>N.° documento</mat-label><input matInput formControlName="numeroDocumento" maxlength="12" />
            @if (form.controls.numeroDocumento.invalid) { <mat-error>{{ msg('numeroDocumento') }}</mat-error> }</mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Especialidad</mat-label>
            <mat-select formControlName="idEspecialidad">
              @for (e of especialidades(); track e.idEspecialidad) { <mat-option [value]="e.idEspecialidad">{{ e.nombre }}</mat-option> }
            </mat-select>
            @if (form.controls.idEspecialidad.invalid) { <mat-error>{{ msg('idEspecialidad') }}</mat-error> }</mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Prioridad</mat-label>
            <mat-select formControlName="prioridad"><mat-option [value]="1">1 · Normal</mat-option><mat-option [value]="2">2 · Alta</mat-option><mat-option [value]="3">3 · Urgente</mat-option></mat-select>
            @if (form.controls.prioridad.invalid) { <mat-error>{{ msg('prioridad') }}</mat-error> }</mat-form-field>
          <button mat-flat-button type="submit"><mat-icon>add</mat-icon> Registrar</button>
        </form>
      </div>
      <div class="card" style="margin-top: 16px">
        <div class="filters">
          <mat-form-field appearance="outline"><mat-label>Estado</mat-label>
            <mat-select [value]="estado()" (selectionChange)="estado.set($event.value); cargar()">
              <mat-option value="">Todos</mat-option><mat-option value="PENDIENTE">Pendiente</mat-option><mat-option value="ASIGNADA">Asignada</mat-option><mat-option value="CANCELADA">Cancelada</mat-option>
            </mat-select></mat-form-field>
        </div>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" message="No hay solicitudes en lista de espera." />
        @if (items().length) {
          <div class="table-wrap">
            <table mat-table [dataSource]="items()">
              <ng-container matColumnDef="fecha"><th mat-header-cell *matHeaderCellDef>Fecha</th><td mat-cell *matCellDef="let s">{{ s.fechaSolicitud | date: 'dd/MM/yyyy' }}</td></ng-container>
              <ng-container matColumnDef="paciente"><th mat-header-cell *matHeaderCellDef>Paciente</th><td mat-cell *matCellDef="let s">{{ s.paciente }}<br /><small>{{ s.numeroDocumento }}</small></td></ng-container>
              <ng-container matColumnDef="especialidad"><th mat-header-cell *matHeaderCellDef>Especialidad</th><td mat-cell *matCellDef="let s">{{ s.especialidad }}</td></ng-container>
              <ng-container matColumnDef="prioridad"><th mat-header-cell *matHeaderCellDef>Prioridad</th><td mat-cell *matCellDef="let s">{{ s.prioridad }}</td></ng-container>
              <ng-container matColumnDef="estado"><th mat-header-cell *matHeaderCellDef>Estado</th><td mat-cell *matCellDef="let s"><app-estado-badge [estado]="s.estado" /></td></ng-container>
              <ng-container matColumnDef="acciones"><th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let s">@if (s.estado === 'PENDIENTE') { <button mat-button (click)="cancelar(s)">Cancelar</button> }</td></ng-container>
              <tr mat-header-row *matHeaderRowDef="cols"></tr><tr mat-row *matRowDef="let r; columns: cols"></tr>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class ListaEsperaComponent {
  private readonly api = inject(ListaEsperaApi);
  private readonly espApi = inject(EspecialidadesApi);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  readonly cols = ['fecha', 'paciente', 'especialidad', 'prioridad', 'estado', 'acciones'];
  readonly items = signal<SolicitudEspera[]>([]);
  readonly especialidades = signal<Especialidad[]>([]);
  readonly cargando = signal(false);
  readonly estado = signal('');
  readonly form = inject(FormBuilder).group({
    numeroDocumento: ['', [Validators.required, documentoValido()]],
    idEspecialidad: [null as number | null, Validators.required],
    prioridad: [1, [Validators.required, Validators.min(1), Validators.max(3)]],
  });

  constructor() { this.espApi.listar(true).subscribe((r) => this.especialidades.set(r)); this.cargar(); }

  msg(c: keyof typeof this.form.controls): string { return errorMessage(this.form.controls[c]); }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar({ estado: this.estado() }).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  registrar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.api.registrar({ numeroDocumento: v.numeroDocumento!.trim(), idEspecialidad: v.idEspecialidad!, prioridad: v.prioridad! }).subscribe({
      next: () => { this.notify.success('Solicitud registrada en lista de espera.'); this.form.reset({ prioridad: 1 }); this.cargar(); },
      error: (e) => applyFieldErrors(this.form, e),
    });
  }

  cancelar(s: SolicitudEspera): void {
    this.dialog.open(ConfirmDialogComponent, { data: { titulo: 'Cancelar solicitud', mensaje: `¿Cancelar la solicitud de ${s.paciente} en ${s.especialidad}?`, confirmar: 'Cancelar solicitud' } })
      .afterClosed().subscribe((ok) => { if (ok) this.api.cancelar(s.idSolicitud).subscribe(() => { this.notify.success('Solicitud cancelada.'); this.cargar(); }); });
  }
}
