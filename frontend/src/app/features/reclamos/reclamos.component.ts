import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ReclamosApi } from '../../core/api/otros.api';
import { AuthService } from '../../core/auth/auth.service';
import { Reclamo, ReclamoRespuestaRequest } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { documentoValido } from '../../core/util/validators';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

@Component({
  selector: 'app-responder-reclamo-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Responder reclamo</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width"><mat-label>Estado</mat-label>
          <mat-select formControlName="estado"><mat-option value="EN_TRAMITE">En trámite</mat-option><mat-option value="RESUELTO">Resuelto</mat-option></mat-select></mat-form-field>
        <mat-form-field appearance="outline" class="full-width"><mat-label>Respuesta</mat-label>
          <textarea matInput rows="4" formControlName="respuesta"></textarea>
          @if (form.controls.respuesta.invalid) { <mat-error>{{ msg() }}</mat-error> }</mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Enviar</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`.full-width { width: 100%; min-width: 320px; }`],
})
export class ResponderReclamoDialogComponent {
  readonly data = inject<{ guardar: (b: ReclamoRespuestaRequest) => ReturnType<ReclamosApi['responder']> }>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<ResponderReclamoDialogComponent, boolean>);
  readonly guardando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({
    estado: ['RESUELTO', Validators.required],
    respuesta: ['', [Validators.required, Validators.minLength(10)]],
  });
  msg(): string { return errorMessage(this.form.controls.respuesta); }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    this.data.guardar(this.form.getRawValue()).subscribe({ next: () => this.ref.close(true), error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); } });
  }
}

/** CUS-15 Reclamos. */
@Component({
  selector: 'app-reclamos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Reclamos</h1><p class="subtitle">CUS-15 · Registro y atención de reclamos</p></div></div>
      <div class="card">
        <h3>Nuevo reclamo</h3>
        <form [formGroup]="form" (ngSubmit)="crear()">
          <div class="form-grid">
            <mat-form-field appearance="outline"><mat-label>N.° documento</mat-label><input matInput formControlName="numeroDocumento" maxlength="12" />
              @if (form.controls.numeroDocumento.invalid) { <mat-error>{{ msg('numeroDocumento') }}</mat-error> }</mat-form-field>
            <mat-form-field appearance="outline"><mat-label>ID de cita (opcional)</mat-label><input matInput type="number" formControlName="idCita" />
              @if (form.controls.idCita.invalid) { <mat-error>{{ msg('idCita') }}</mat-error> }</mat-form-field>
          </div>
          <mat-form-field appearance="outline" class="full-width"><mat-label>Descripción</mat-label>
            <textarea matInput rows="3" formControlName="descripcion"></textarea>
            <mat-hint>Mínimo 10 caracteres</mat-hint>
            @if (form.controls.descripcion.invalid) { <mat-error>{{ msg('descripcion') }}</mat-error> }</mat-form-field>
          <button mat-flat-button type="submit" [disabled]="guardando()" style="margin-top: 16px">Registrar reclamo</button>
        </form>
      </div>
      <div class="card" style="margin-top: 16px">
        <h3>Reclamos registrados</h3>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" message="No hay reclamos registrados." />
        @for (r of items(); track $index) {
          <article class="rec">
            <div><strong>{{ r['codigo'] ?? ('#' + (r.idReclamo ?? r.id)) }}</strong> @if (r.estado) { <app-estado-badge [estado]="r.estado" /> }
              <p>{{ r.descripcion }}</p>
              @if (r.respuesta) { <p class="resp"><strong>Respuesta:</strong> {{ r.respuesta }}</p> }</div>
            @if (puedeResponder() && r.estado !== 'RESUELTO') { <button mat-button (click)="responder(r)">Responder</button> }
          </article>
        }
      </div>
    </div>
  `,
  styles: [`.rec { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1px solid #e3e9ef; } .rec p { margin: 4px 0; }
    .resp { background: #f3f6fa; padding: 8px; border-radius: 6px; } .full-width { width: 100%; }`],
})
export class ReclamosComponent {
  private readonly api = inject(ReclamosApi);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  readonly items = signal<Reclamo[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly puedeResponder = () => this.auth.hasRole(['ADMISION', 'ADMIN']);
  readonly form = inject(FormBuilder).group({
    numeroDocumento: ['', [Validators.required, documentoValido()]],
    idCita: [null as number | null, [Validators.min(1)]],
    descripcion: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
  });

  constructor() { this.cargar(); }

  msg(c: keyof typeof this.form.controls): string { return errorMessage(this.form.controls[c]); }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar().subscribe({ next: (r) => { this.items.set(r); this.cargando.set(false); }, error: () => this.cargando.set(false) });
  }

  crear(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const v = this.form.getRawValue();
    this.api.crear({ numeroDocumento: v.numeroDocumento!.trim(), descripcion: v.descripcion!.trim(), idCita: v.idCita || null }).subscribe({
      next: () => { this.guardando.set(false); this.notify.success('Reclamo registrado.'); this.form.reset(); this.cargar(); },
      error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); },
    });
  }

  responder(r: Reclamo): void {
    const id = (r.idReclamo ?? r.id) as number;
    this.dialog.open(ResponderReclamoDialogComponent, { data: { guardar: (b: ReclamoRespuestaRequest) => this.api.responder(id, b) } })
      .afterClosed().subscribe((ok) => { if (ok) { this.notify.success('Respuesta enviada.'); this.cargar(); } });
  }
}
