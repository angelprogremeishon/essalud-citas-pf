import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { AgendasApi } from '../../core/api/agendas.api';
import { CentrosApi, MedicosApi } from '../../core/api/catalogo.api';
import { AuthService } from '../../core/auth/auth.service';
import { Agenda, AgendaRequest, Consultorio, Medico } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { applyFieldErrors, errorMessage } from '../../core/util/form-errors';
import { fechaNoPasada, horaFinMayor, hoyIso } from '../../core/util/validators';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';

/** Formulario de nueva agenda (CUS-03). Presentacional: recibe médicos y un callback de guardado. */
@Component({
  selector: 'app-agenda-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Nueva agenda médica</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid">
        <mat-form-field appearance="outline"><mat-label>Médico</mat-label>
          <mat-select formControlName="idMedico" (selectionChange)="cargarConsultorios($event.value)">
            @for (m of data.medicos; track m.idMedico) { <mat-option [value]="m.idMedico">{{ m.apellidos }}, {{ m.nombres }} · {{ m.especialidad }}</mat-option> }
          </mat-select>
          @if (form.controls.idMedico.invalid) { <mat-error>{{ msg('idMedico') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Consultorio</mat-label>
          <mat-select formControlName="idConsultorio">
            @for (c of consultorios(); track c.idConsultorio) { <mat-option [value]="c.idConsultorio">Consultorio {{ c.numero }} (piso {{ c.piso }})</mat-option> }
          </mat-select>
          <mat-hint>Seleccione primero el médico</mat-hint>
          @if (form.controls.idConsultorio.invalid) { <mat-error>{{ msg('idConsultorio') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Fecha</mat-label>
          <input matInput type="date" formControlName="fecha" [min]="hoy" />
          @if (form.controls.fecha.invalid) { <mat-error>{{ msg('fecha') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Turno</mat-label>
          <mat-select formControlName="turno"><mat-option value="MANANA">Mañana</mat-option><mat-option value="TARDE">Tarde</mat-option></mat-select>
          @if (form.controls.turno.invalid) { <mat-error>{{ msg('turno') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Hora inicio</mat-label><input matInput type="time" formControlName="horaInicio" />
          @if (form.controls.horaInicio.invalid) { <mat-error>{{ msg('horaInicio') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Hora fin</mat-label><input matInput type="time" formControlName="horaFin" />
          @if (form.controls.horaFin.invalid) { <mat-error>{{ msg('horaFin') }}</mat-error> }</mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Minutos por cupo</mat-label><input matInput type="number" formControlName="minutosPorCupo" />
          @if (form.controls.minutosPorCupo.invalid) { <mat-error>{{ msg('minutosPorCupo') }}</mat-error> }</mat-form-field>
      </mat-dialog-content>
      @if (form.errors?.['horaFinInvalida'] && (form.controls.horaFin.touched || form.controls.horaInicio.touched)) {
        <p class="error-text" style="padding: 0 24px">La hora fin debe ser mayor a la hora inicio.</p>
      }
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Crear agenda</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class AgendaDialogComponent {
  readonly data = inject<{ medicos: Medico[]; guardar: (b: AgendaRequest) => ReturnType<AgendasApi['crear']> }>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<AgendaDialogComponent, boolean>);
  private readonly centros = inject(CentrosApi);
  readonly consultorios = signal<Consultorio[]>([]);
  readonly guardando = signal(false);
  readonly hoy = hoyIso();
  readonly form = inject(FormBuilder).group({
    idMedico: [null as number | null, Validators.required],
    idConsultorio: [null as number | null, Validators.required],
    fecha: ['', [Validators.required, fechaNoPasada()]],
    turno: ['MANANA', Validators.required],
    horaInicio: ['', Validators.required],
    horaFin: ['', Validators.required],
    minutosPorCupo: [20 as number | null, [Validators.required, Validators.min(5), Validators.max(120)]],
  }, { validators: [horaFinMayor()] });

  msg(c: keyof typeof this.form.controls): string { return errorMessage(this.form.controls[c]); }

  cargarConsultorios(idMedico: number): void {
    const m = this.data.medicos.find((x) => x.idMedico === idMedico);
    this.form.controls.idConsultorio.reset(null);
    this.centros.consultorios(m?.idCentro).subscribe((r) => this.consultorios.set(r));
  }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.guardando.set(true);
    const v = this.form.getRawValue();
    this.data.guardar(v as AgendaRequest).subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); },
    });
  }
}

/** Formulario de cupo adicional (CUS-13). */
@Component({
  selector: 'app-cupo-adicional-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Cupo adicional</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid">
        <mat-form-field appearance="outline"><mat-label>Hora inicio</mat-label><input matInput type="time" formControlName="horaInicio" /></mat-form-field>
        <mat-form-field appearance="outline"><mat-label>Hora fin</mat-label><input matInput type="time" formControlName="horaFin" /></mat-form-field>
      </mat-dialog-content>
      @if (form.errors?.['horaFinInvalida']) { <p class="error-text" style="padding: 0 24px">La hora fin debe ser mayor a la hora inicio.</p> }
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Agregar cupo</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class CupoAdicionalDialogComponent {
  readonly data = inject<{ guardar: (b: { horaInicio: string; horaFin: string }) => ReturnType<AgendasApi['cupoAdicional']> }>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<CupoAdicionalDialogComponent, boolean>);
  readonly guardando = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group(
    { horaInicio: ['', Validators.required], horaFin: ['', Validators.required] },
    { validators: [horaFinMayor()] },
  );
  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.guardando.set(true);
    this.data.guardar(this.form.getRawValue()).subscribe({
      next: () => this.ref.close(true),
      error: (e) => { this.guardando.set(false); applyFieldErrors(this.form, e); },
    });
  }
}

/** CUS-03 Agendas / CUS-13 Cupos adicionales. */
@Component({
  selector: 'app-agendas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    DatePipe, EstadoBadgeComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div><h1>Agendas médicas</h1><p class="subtitle">CUS-03 · Programación · CUS-13 · Cupos adicionales</p></div>
        @if (puedeProgramar()) { <button mat-flat-button (click)="nueva()"><mat-icon>add</mat-icon> Nueva agenda</button> }
      </div>
      <div class="card">
        <form class="filters" [formGroup]="filtros" (ngSubmit)="cargar()">
          <mat-form-field appearance="outline"><mat-label>Desde</mat-label><input matInput type="date" formControlName="desde" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Hasta</mat-label><input matInput type="date" formControlName="hasta" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Médico</mat-label>
            <mat-select formControlName="idMedico"><mat-option [value]="null">Todos</mat-option>
              @for (m of medicos(); track m.idMedico) { <mat-option [value]="m.idMedico">{{ m.apellidos }}, {{ m.nombres }}</mat-option> }
            </mat-select></mat-form-field>
          <button mat-stroked-button type="submit"><mat-icon>search</mat-icon> Filtrar</button>
        </form>
        <app-state-view [loading]="cargando()" [empty]="!cargando() && items().length === 0" message="No hay agendas para los filtros indicados." />
        @if (items().length) {
          <div class="table-wrap">
            <table mat-table [dataSource]="items()">
              <ng-container matColumnDef="fecha"><th mat-header-cell *matHeaderCellDef>Fecha</th><td mat-cell *matCellDef="let a">{{ a.fecha | date: 'dd/MM/yyyy' }}</td></ng-container>
              <ng-container matColumnDef="turno"><th mat-header-cell *matHeaderCellDef>Turno</th><td mat-cell *matCellDef="let a">{{ a.turno }} {{ a.horaInicio }}-{{ a.horaFin }}</td></ng-container>
              <ng-container matColumnDef="medico"><th mat-header-cell *matHeaderCellDef>Médico</th><td mat-cell *matCellDef="let a">{{ a.medico }}<br /><small>{{ a.especialidad }}</small></td></ng-container>
              <ng-container matColumnDef="consultorio"><th mat-header-cell *matHeaderCellDef>Consultorio</th><td mat-cell *matCellDef="let a">{{ a.consultorio }}</td></ng-container>
              <ng-container matColumnDef="cupos"><th mat-header-cell *matHeaderCellDef>Cupos libres</th><td mat-cell *matCellDef="let a">{{ a.cuposLibres }} / {{ a.cuposTotales }}</td></ng-container>
              <ng-container matColumnDef="estado"><th mat-header-cell *matHeaderCellDef>Estado</th><td mat-cell *matCellDef="let a"><app-estado-badge [estado]="a.estado" /></td></ng-container>
              <ng-container matColumnDef="acciones"><th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let a"><div class="actions">
                  @if (puedeProgramar() && a.estado === 'PROGRAMADA') { <button mat-button (click)="publicar(a)">Publicar</button> }
                  @if (puedeProgramar() && a.estado !== 'CERRADA') { <button mat-button (click)="cerrar(a)">Cerrar</button> }
                  @if (puedeJefe() && a.estado !== 'CERRADA') { <button mat-button (click)="cupoAdicional(a)">+ Cupo adicional</button> }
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
export class AgendasComponent {
  private readonly api = inject(AgendasApi);
  private readonly medicosApi = inject(MedicosApi);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  private readonly auth = inject(AuthService);
  readonly cols = ['fecha', 'turno', 'medico', 'consultorio', 'cupos', 'estado', 'acciones'];
  readonly items = signal<Agenda[]>([]);
  readonly medicos = signal<Medico[]>([]);
  readonly cargando = signal(false);
  readonly filtros = inject(FormBuilder).group({ desde: [hoyIso()], hasta: [''], idMedico: [null as number | null] });
  readonly puedeProgramar = () => this.auth.hasRole(['PROGRAMADOR', 'ADMIN']);
  readonly puedeJefe = () => this.auth.hasRole(['JEFE_SERVICIO', 'ADMIN']);

  constructor() {
    this.medicosApi.listar().pipe(takeUntilDestroyed()).subscribe((r) => this.medicos.set(r.filter((m) => m.activo)));
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    const f = this.filtros.getRawValue();
    this.api.listar({ desde: f.desde ?? '', hasta: f.hasta ?? '', idMedico: f.idMedico }).subscribe({
      next: (r) => { this.items.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  nueva(): void {
    this.dialog.open(AgendaDialogComponent, {
      width: '680px', maxWidth: '95vw',
      data: { medicos: this.medicos(), guardar: (b: AgendaRequest) => this.api.crear(b) },
    }).afterClosed().subscribe((ok) => { if (ok) { this.notify.success('Agenda creada con sus cupos.'); this.cargar(); } });
  }

  publicar(a: Agenda): void {
    this.api.publicar(a.idAgenda).subscribe(() => { this.notify.success('Agenda publicada.'); this.cargar(); });
  }

  cerrar(a: Agenda): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { titulo: 'Cerrar agenda', mensaje: '¿Cerrar esta agenda? Ya no se podrán reservar cupos.', confirmar: 'Cerrar agenda' },
    }).afterClosed().subscribe((ok) => {
      if (ok) this.api.cerrar(a.idAgenda).subscribe(() => { this.notify.success('Agenda cerrada.'); this.cargar(); });
    });
  }

  cupoAdicional(a: Agenda): void {
    this.dialog.open(CupoAdicionalDialogComponent, {
      data: { guardar: (b: { horaInicio: string; horaFin: string }) => this.api.cupoAdicional(a.idAgenda, b) },
    }).afterClosed().subscribe((ok) => { if (ok) { this.notify.success('Cupo adicional creado.'); this.cargar(); } });
  }
}
