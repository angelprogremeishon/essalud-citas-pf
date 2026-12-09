import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { HttpErrorResponse } from '@angular/common/http';
import { CuposApi } from '../../core/api/agendas.api';
import { EspecialidadesApi } from '../../core/api/catalogo.api';
import { CitasApi } from '../../core/api/citas.api';
import { AuthService } from '../../core/auth/auth.service';
import { Acreditacion, CitaDetalle, Constancia, CupoDisponible, Especialidad } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { errorMessage } from '../../core/util/form-errors';
import { hoyIso } from '../../core/util/validators';
import { ConstanciaComponent } from '../../shared/constancia/constancia.component';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';
import { crearConfirmacionForm, crearCriteriosForm, crearDocumentoForm } from './registrar-cita.forms';

/** CUS-06 Registrar cita (+ CUS-04 acreditación, CUS-05 disponibilidad, CUS-07 constancia). */
@Component({
  selector: 'app-registrar-cita',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, DatePipe, MatStepperModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatIconModule, EstadoBadgeComponent, StateViewComponent, ConstanciaComponent],
  template: `
    <div class="page">
      <div class="page-header no-print"><div><h1>Registrar cita</h1><p class="subtitle">CUS-06 · Siga los pasos para reservar un cupo</p></div></div>
      <div class="card">
        <mat-stepper linear #stepper orientation="horizontal">
          <mat-step [stepControl]="docForm" [completed]="!!acreditacion()?.vigente" label="Asegurado">
            <form class="filters" [formGroup]="docForm" (ngSubmit)="verificar()">
              <mat-form-field appearance="outline"><mat-label>N.° de documento</mat-label>
                <input matInput formControlName="documento" maxlength="12" />
                @if (docForm.controls.documento.invalid && docForm.controls.documento.touched) { <mat-error>{{ msg(docForm.controls.documento) }}</mat-error> }</mat-form-field>
              <button mat-flat-button type="submit" [disabled]="cargando()"><mat-icon>verified_user</mat-icon> Verificar acreditación</button>
            </form>
            @if (acreditacion(); as a) {
              <div class="aviso" [class.ok]="a.vigente" [class.no]="!a.vigente">
                <strong>{{ a.nombreCompleto }}</strong> · {{ a.tipoAsegurado }} · <app-estado-badge [estado]="a.estadoAcreditacion" />
                @if (!a.vigente) { <p>La acreditación no está vigente: no es posible registrar la cita.</p> }
              </div>
            }
            <div class="actions"><button mat-button matStepperNext [disabled]="!acreditacion()?.vigente">Siguiente</button></div>
          </mat-step>

          <mat-step [stepControl]="criteriosForm" label="Especialidad y fecha">
            <form class="filters" [formGroup]="criteriosForm" (ngSubmit)="buscarCupos()">
              <mat-form-field appearance="outline"><mat-label>Especialidad</mat-label>
                <mat-select formControlName="idEspecialidad">
                  @for (e of especialidades(); track e.idEspecialidad) { <mat-option [value]="e.idEspecialidad">{{ e.nombre }}</mat-option> }
                </mat-select>
                @if (criteriosForm.controls.idEspecialidad.invalid && criteriosForm.controls.idEspecialidad.touched) { <mat-error>Seleccione una especialidad</mat-error> }</mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Fecha (opcional)</mat-label>
                <input matInput type="date" formControlName="fecha" [min]="hoy" />
                <mat-hint>Si no indica fecha, se muestran los próximos 14 días</mat-hint>
                @if (criteriosForm.controls.fecha.invalid) { <mat-error>{{ msg(criteriosForm.controls.fecha) }}</mat-error> }</mat-form-field>
              <button mat-flat-button type="submit" [disabled]="cargando()"><mat-icon>search</mat-icon> Buscar disponibilidad</button>
            </form>
            <div class="actions"><button mat-button matStepperPrevious>Atrás</button></div>
          </mat-step>

          <mat-step [completed]="!!cupo()" label="Cupo">
            <app-state-view [loading]="cargando()" [empty]="buscado() && !cargando() && cupos().length === 0" message="No hay cupos disponibles. Puede registrarse en la lista de espera." />
            <div class="cupos">
              @for (c of cupos(); track c.idCupo) {
                <button type="button" class="cupo" [class.sel]="cupo()?.idCupo === c.idCupo" (click)="cupo.set(c)">
                  <strong>{{ c.fecha | date: 'dd/MM/yyyy' }} · {{ c.horaInicio }}-{{ c.horaFin }}</strong>
                  <span>{{ c.medico }}</span><small>{{ c.consultorio }} · {{ c.centro }}</small>
                  @if (c.esAdicional) { <em>Cupo adicional</em> }
                </button>
              }
            </div>
            <div class="actions"><button mat-button matStepperPrevious>Atrás</button>
              <button mat-button matStepperNext [disabled]="!cupo()">Siguiente</button></div>
          </mat-step>

          <mat-step [stepControl]="confForm" label="Confirmar">
            @if (cupo(); as c) {
              <p><strong>{{ acreditacion()?.nombreCompleto }}</strong> — {{ c.especialidad }} con {{ c.medico }}<br />
                {{ c.fecha | date: 'dd/MM/yyyy' }} de {{ c.horaInicio }} a {{ c.horaFin }} · {{ c.consultorio }}, {{ c.centro }}</p>
            }
            <form [formGroup]="confForm" (ngSubmit)="confirmar()">
              <div class="form-grid">
                <mat-form-field appearance="outline"><mat-label>Canal</mat-label>
                  <mat-select formControlName="canal">
                    <mat-option value="PRESENCIAL">Presencial</mat-option><mat-option value="TELEFONICO">Telefónico</mat-option><mat-option value="WEB">Web</mat-option>
                  </mat-select></mat-form-field>
                <mat-form-field appearance="outline"><mat-label>Observación (opcional)</mat-label>
                  <input matInput formControlName="observacion" maxlength="255" /></mat-form-field>
              </div>
              <div class="actions"><button mat-button type="button" matStepperPrevious>Atrás</button>
                <button mat-flat-button type="submit" [disabled]="cargando() || !cupo()"><mat-icon>check</mat-icon> Confirmar cita</button></div>
            </form>
          </mat-step>

          <mat-step label="Constancia">
            @if (constancia(); as k) {
              <app-constancia [c]="k" />
              <div class="actions no-print" style="margin-top: 16px; justify-content: center">
                <button mat-button (click)="nueva()">Registrar otra cita</button>
                <button mat-button (click)="verCitas()">Ir a citas</button>
              </div>
            }
          </mat-step>
        </mat-stepper>
      </div>
    </div>
  `,
  styles: [`
    .aviso { margin: 12px 0; padding: 12px; border-radius: 8px; border-left: 4px solid; }
    .ok { background: #f0f9e6; border-color: #78be20; } .no { background: #fdeceb; border-color: #b3261e; }
    .cupos { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; margin: 12px 0; }
    .cupo { text-align: left; display: flex; flex-direction: column; gap: 2px; padding: 12px; border: 1px solid #c5d3e0; border-radius: 8px; background: #fff; cursor: pointer; font: inherit; }
    .cupo:hover { border-color: var(--essalud-blue); } .cupo.sel { border: 2px solid var(--essalud-blue); background: #e3f0fa; }
    em { color: #7a4b00; font-size: .8rem; }
    .actions { margin-top: 12px; }
  `],
})
export class RegistrarCitaComponent {
  private readonly citasApi = inject(CitasApi);
  private readonly cuposApi = inject(CuposApi);
  private readonly espApi = inject(EspecialidadesApi);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly stepper = viewChild.required<MatStepper>('stepper');

  readonly hoy = hoyIso();
  readonly docForm = crearDocumentoForm();
  readonly criteriosForm = crearCriteriosForm();
  readonly confForm = crearConfirmacionForm();

  readonly especialidades = signal<Especialidad[]>([]);
  readonly acreditacion = signal<Acreditacion | null>(null);
  readonly cupos = signal<CupoDisponible[]>([]);
  readonly cupo = signal<CupoDisponible | null>(null);
  readonly constancia = signal<Constancia | null>(null);
  readonly cargando = signal(false);
  readonly buscado = signal(false);
  readonly esAsegurado = computed(() => this.auth.rol() === 'ASEGURADO');

  constructor() {
    this.espApi.listar(true).subscribe((r) => this.especialidades.set(r));
    if (this.esAsegurado()) this.confForm.controls.canal.setValue('WEB');
  }

  msg = errorMessage;

  verificar(): void {
    if (this.docForm.invalid) { this.docForm.markAllAsTouched(); return; }
    this.cargando.set(true);
    this.acreditacion.set(null);
    this.citasApi.acreditacion(this.docForm.controls.documento.value.trim()).subscribe({
      next: (a) => { this.acreditacion.set(a); this.cargando.set(false); if (a.vigente) setTimeout(() => this.stepper().next()); },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        if (e.status === 404) this.docForm.controls.documento.setErrors({ server: 'No se encontró un asegurado con ese documento' });
      },
    });
  }

  buscarCupos(): void {
    if (this.criteriosForm.invalid) { this.criteriosForm.markAllAsTouched(); return; }
    this.cargando.set(true);
    this.cupo.set(null);
    const v = this.criteriosForm.getRawValue();
    this.cuposApi.disponibles(v.idEspecialidad!, v.fecha || null).subscribe({
      next: (r) => { this.cupos.set(r); this.buscado.set(true); this.cargando.set(false); setTimeout(() => this.stepper().next()); },
      error: () => this.cargando.set(false),
    });
  }

  confirmar(): void {
    const c = this.cupo();
    if (!c || this.confForm.invalid) return;
    this.cargando.set(true);
    const v = this.confForm.getRawValue();
    this.citasApi.registrar({
      numeroDocumento: this.docForm.controls.documento.value.trim(),
      idCupo: c.idCupo,
      canal: this.esAsegurado() ? 'WEB' : v.canal,
      observacion: v.observacion || null,
    }).subscribe({
      next: (cita: CitaDetalle) => {
        this.citasApi.constancia(cita.idCita).subscribe({
          next: (k) => { this.constancia.set(k); this.cargando.set(false); this.notify.success('Cita registrada correctamente.'); setTimeout(() => this.stepper().next()); },
          error: () => this.cargando.set(false),
        });
      },
      error: () => { this.cargando.set(false); },
    });
  }

  nueva(): void {
    this.docForm.reset(); this.criteriosForm.reset({ idEspecialidad: null, fecha: '' });
    this.acreditacion.set(null); this.cupos.set([]); this.cupo.set(null); this.constancia.set(null); this.buscado.set(false);
    this.stepper().reset();
  }

  verCitas(): void { this.router.navigate(['/citas']); }
}
