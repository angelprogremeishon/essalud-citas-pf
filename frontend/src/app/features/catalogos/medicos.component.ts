import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Observable } from 'rxjs';
import { CentrosApi, EspecialidadesApi, MedicosApi } from '../../core/api/catalogo.api';
import { Centro, Especialidad, Medico, MedicoRequest } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

interface MedDialogData {
  item: Medico | null; especialidades: Especialidad[]; centros: Centro[];
  guardar: (b: MedicoRequest) => Observable<unknown>;
}

@Component({
  selector: 'app-medico-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.item ? 'Editar' : 'Nuevo' }} médico</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid">
        <mat-form-field appearance="outline"><mat-label>CMP</mat-label><input matInput formControlName="cmp" maxlength="10" />
          @if (form.controls.cmp.invalid) { <mat-error>{{ msg('cmp') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>RNE (opcional)</mat-label><input matInput formControlName="rne" maxlength="10" />
          @if (form.controls.rne.invalid) { <mat-error>{{ msg('rne') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Nombres</mat-label><input matInput formControlName="nombres" />
          @if (form.controls.nombres.invalid) { <mat-error>{{ msg('nombres') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Apellidos</mat-label><input matInput formControlName="apellidos" />
          @if (form.controls.apellidos.invalid) { <mat-error>{{ msg('apellidos') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Especialidad</mat-label>
          <mat-select formControlName="idEspecialidad">
            @for (e of data.especialidades; track e.idEspecialidad) { <mat-option [value]="e.idEspecialidad">{{ e.nombre }}</mat-option> }
          </mat-select>
          @if (form.controls.idEspecialidad.invalid) { <mat-error>{{ msg('idEspecialidad') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Centro</mat-label>
          <mat-select formControlName="idCentro">
            @for (c of data.centros; track c.idCentro) { <mat-option [value]="c.idCentro">{{ c.nombre }}</mat-option> }
          </mat-select>
          @if (form.controls.idCentro.invalid) { <mat-error>{{ msg('idCentro') }}</mat-error> }</mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class MedicoDialogComponent {
  readonly data = inject<MedDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<MedicoDialogComponent, boolean>);
  readonly guardando = signal(false);
  readonly form = inject(FormBuilder).group({
    cmp: [this.data.item?.cmp ?? '', [Validators.required, Validators.pattern(/^[0-9]{4,10}$/)]],
    rne: [this.data.item?.rne ?? '', [Validators.maxLength(10)]],
    nombres: [this.data.item?.nombres ?? '', [Validators.required, Validators.minLength(2)]],
    apellidos: [this.data.item?.apellidos ?? '', [Validators.required, Validators.minLength(2)]],
    idEspecialidad: [this.data.item?.idEspecialidad ?? (null as number | null), [Validators.required]],
    idCentro: [this.data.item?.idCentro ?? (null as number | null), [Validators.required]],
  });
  msg(c: keyof typeof this.form.controls): string { return errorMessage(this.form.controls[c]); }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const v = this.form.getRawValue();
    const body: MedicoRequest = { ...v, rne: v.rne || null, idEspecialidad: v.idEspecialidad!, idCentro: v.idCentro!, cmp: v.cmp!, nombres: v.nombres!, apellidos: v.apellidos! };
    this.data.guardar(body).subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); },
    });
  }
}

/** CUS-02 Médicos (ADMIN). */
@Component({
  selector: 'app-medicos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatSelectModule, MatFormFieldModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div><h1>Médicos</h1><p class="subtitle">CUS-02 · Registro de médicos</p></div>
        <button mat-flat-button (click)="abrir(null)"><mat-icon>add</mat-icon> Nuevo médico</button>
      </div>
      <div class="card">
        <div class="filters">
          <mat-form-field appearance="outline"><mat-label>Especialidad</mat-label>
            <mat-select (selectionChange)="filtro.set($event.value); cargar()">
              <mat-option [value]="null">Todas</mat-option>
              @for (e of especialidades(); track e.idEspecialidad) { <mat-option [value]="e.idEspecialidad">{{ e.nombre }}</mat-option> }
            </mat-select></mat-form-field>
        </div>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" />
        @if (items().length) {
          <div class="table-wrap">
            <table mat-table [dataSource]="items()">
              <ng-container matColumnDef="cmp"><th mat-header-cell *matHeaderCellDef>CMP</th><td mat-cell *matCellDef="let m">{{ m.cmp }}</td></ng-container>
              <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Médico</th><td mat-cell *matCellDef="let m">{{ m.apellidos }}, {{ m.nombres }}</td></ng-container>
              <ng-container matColumnDef="especialidad"><th mat-header-cell *matHeaderCellDef>Especialidad</th><td mat-cell *matCellDef="let m">{{ m.especialidad }}</td></ng-container>
              <ng-container matColumnDef="centro"><th mat-header-cell *matHeaderCellDef>Centro</th><td mat-cell *matCellDef="let m">{{ m.centro }}</td></ng-container>
              <ng-container matColumnDef="activo"><th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let m"><app-estado-badge [estado]="m.activo ? 'VIGENTE' : 'CERRADA'" /></td></ng-container>
              <ng-container matColumnDef="acciones"><th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let m"><div class="actions">
                  <button mat-icon-button (click)="abrir(m)" aria-label="Editar"><mat-icon>edit</mat-icon></button>
                  @if (m.activo) { <button mat-icon-button (click)="eliminar(m)" aria-label="Desactivar"><mat-icon>delete</mat-icon></button> }
                </div></td></ng-container>
              <tr mat-header-row *matHeaderRowDef="cols"></tr>
              <tr mat-row *matRowDef="let r; columns: cols"></tr>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class MedicosComponent {
  private readonly api = inject(MedicosApi);
  private readonly espApi = inject(EspecialidadesApi);
  private readonly centrosApi = inject(CentrosApi);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  readonly cols = ['cmp', 'nombre', 'especialidad', 'centro', 'activo', 'acciones'];
  readonly items = signal<Medico[]>([]);
  readonly especialidades = signal<Especialidad[]>([]);
  readonly centros = signal<Centro[]>([]);
  readonly cargando = signal(false);
  readonly filtro = signal<number | null>(null);

  constructor() {
    this.espApi.listar(true).subscribe((r) => this.especialidades.set(r));
    this.centrosApi.centros().subscribe((r) => this.centros.set(r));
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar(this.filtro()).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  abrir(item: Medico | null): void {
    const guardar = (b: MedicoRequest) => (item ? this.api.actualizar(item.idMedico, b) : this.api.crear(b));
    this.dialog.open(MedicoDialogComponent, {
      width: '640px', maxWidth: '95vw',
      data: { item, especialidades: this.especialidades(), centros: this.centros(), guardar } satisfies MedDialogData,
    }).afterClosed().subscribe((ok) => { if (ok) { this.notify.success('Médico guardado.'); this.cargar(); } });
  }

  eliminar(m: Medico): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { titulo: 'Desactivar médico', mensaje: `¿Desactivar a ${m.nombres} ${m.apellidos}? (eliminación lógica)`, confirmar: 'Desactivar' },
    }).afterClosed().subscribe((ok) => {
      if (ok) this.api.eliminar(m.idMedico).subscribe(() => { this.notify.success('Médico desactivado.'); this.cargar(); });
    });
  }
}
