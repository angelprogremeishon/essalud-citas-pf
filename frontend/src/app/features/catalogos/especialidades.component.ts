import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Observable } from 'rxjs';
import { EspecialidadesApi } from '../../core/api/catalogo.api';
import { Especialidad, EspecialidadRequest } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

interface EspDialogData { item: Especialidad | null; guardar: (b: EspecialidadRequest) => Observable<unknown> }

@Component({
  selector: 'app-especialidad-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.item ? 'Editar' : 'Nueva' }} especialidad</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="nombre" maxlength="80" />
          @if (form.controls.nombre.invalid) { <mat-error>{{ msg('nombre') }}</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descripción</mat-label>
          <textarea matInput rows="3" formControlName="descripcion" maxlength="255"></textarea>
          @if (form.controls.descripcion.invalid) { <mat-error>{{ msg('descripcion') }}</mat-error> }
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`.full-width { width: 100%; min-width: 300px; }`],
})
export class EspecialidadDialogComponent {
  readonly data = inject<EspDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<EspecialidadDialogComponent, boolean>);
  readonly guardando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    nombre: [this.data.item?.nombre ?? '', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    descripcion: [this.data.item?.descripcion ?? '', [Validators.maxLength(255)]],
  });
  msg(c: 'nombre' | 'descripcion'): string { return errorMessage(this.form.controls[c]); }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    this.data.guardar(this.form.getRawValue()).subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); },
    });
  }
}

/** CUS-02 Especialidades (ADMIN). */
@Component({
  selector: 'app-especialidades',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatSlideToggleModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div><h1>Especialidades</h1><p class="subtitle">CUS-02 · Catálogo de especialidades médicas</p></div>
        <button mat-flat-button (click)="abrir(null)"><mat-icon>add</mat-icon> Nueva especialidad</button>
      </div>
      <div class="card">
        <mat-slide-toggle [checked]="soloActivas()" (change)="soloActivas.set($event.checked); cargar()">Solo activas</mat-slide-toggle>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" />
        @if (items().length) {
          <div class="table-wrap">
            <table mat-table [dataSource]="items()">
              <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let e">{{ e.nombre }}</td></ng-container>
              <ng-container matColumnDef="descripcion"><th mat-header-cell *matHeaderCellDef>Descripción</th><td mat-cell *matCellDef="let e">{{ e.descripcion }}</td></ng-container>
              <ng-container matColumnDef="activo"><th mat-header-cell *matHeaderCellDef>Estado</th>
                <td mat-cell *matCellDef="let e"><app-estado-badge [estado]="e.activo ? 'VIGENTE' : 'CERRADA'" /></td></ng-container>
              <ng-container matColumnDef="acciones"><th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let e"><div class="actions">
                  <button mat-icon-button (click)="abrir(e)" aria-label="Editar"><mat-icon>edit</mat-icon></button>
                  @if (e.activo) { <button mat-icon-button (click)="eliminar(e)" aria-label="Desactivar"><mat-icon>delete</mat-icon></button> }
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
export class EspecialidadesComponent {
  private readonly api = inject(EspecialidadesApi);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  readonly cols = ['nombre', 'descripcion', 'activo', 'acciones'];
  readonly items = signal<Especialidad[]>([]);
  readonly cargando = signal(false);
  readonly soloActivas = signal(false);

  constructor() { this.cargar(); }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar(this.soloActivas()).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  abrir(item: Especialidad | null): void {
    const guardar = (b: EspecialidadRequest) => (item ? this.api.actualizar(item.idEspecialidad, b) : this.api.crear(b));
    this.dialog.open(EspecialidadDialogComponent, { data: { item, guardar } satisfies EspDialogData }).afterClosed().subscribe((ok) => {
      if (ok) { this.notify.success('Especialidad guardada.'); this.cargar(); }
    });
  }

  eliminar(e: Especialidad): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { titulo: 'Desactivar especialidad', mensaje: `¿Desactivar "${e.nombre}"? (eliminación lógica)`, confirmar: 'Desactivar' },
    }).afterClosed().subscribe((ok) => {
      if (ok) this.api.eliminar(e.idEspecialidad).subscribe(() => { this.notify.success('Especialidad desactivada.'); this.cargar(); });
    });
  }
}
