import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CitasApi } from '../../core/api/citas.api';
import { AuthService } from '../../core/auth/auth.service';
import { CitaDetalle } from '../../core/models/api.models';
import { CitaCardComponent } from '../../shared/cita-card/cita-card.component';
import { StateViewComponent } from '../../shared/empty-state/empty-state.component';
import { CitaAccionesService } from './cita-acciones.service';

/** Contenedor: lista de citas con filtros; delega la presentación en app-cita-card. */
@Component({
  selector: 'app-citas-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule, CitaCardComponent, StateViewComponent],
  template: `
    <div class="page">
      <div class="page-header">
        <div><h1>{{ esAsegurado() ? 'Mis citas' : 'Citas' }}</h1><p class="subtitle">CUS-07 · CUS-08 · CUS-09 · Consulta, reprogramación y anulación</p></div>
        @if (puedeRegistrar()) { <a mat-flat-button routerLink="/citas/nueva"><mat-icon>add</mat-icon> Nueva cita</a> }
      </div>
      <div class="card">
        <form class="filters" [formGroup]="filtros" (ngSubmit)="cargar()">
          <mat-form-field appearance="outline"><mat-label>Estado</mat-label>
            <mat-select formControlName="estado"><mat-option value="">Todos</mat-option>
              @for (e of estados; track e) { <mat-option [value]="e">{{ e }}</mat-option> }
            </mat-select></mat-form-field>
          @if (!esAsegurado() && !esMedico()) {
            <mat-form-field appearance="outline"><mat-label>N.° documento</mat-label><input matInput formControlName="numeroDocumento" /></mat-form-field>
          }
          <mat-form-field appearance="outline"><mat-label>Fecha</mat-label><input matInput type="date" formControlName="fecha" /></mat-form-field>
          <button mat-stroked-button type="submit"><mat-icon>search</mat-icon> Filtrar</button>
        </form>
      </div>
      <app-state-view [loading]="cargando()" [empty]="!cargando() && citas().length === 0" message="No se encontraron citas." />
      <div class="lista">
        @for (c of citas(); track c.idCita) {
          <app-cita-card [cita]="c" (ver)="ver($event)" (reprogramar)="reprogramar($event)" (anular)="anular($event)" />
        }
      </div>
    </div>
  `,
  styles: [`.lista { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; margin-top: 16px; }`],
})
export class CitasListComponent {
  private readonly api = inject(CitasApi);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly acciones = inject(CitaAccionesService);
  readonly estados = ['PROGRAMADA', 'REPROGRAMADA', 'ANULADA', 'ATENDIDA', 'NO_ASISTIO'];
  readonly citas = signal<CitaDetalle[]>([]);
  readonly cargando = signal(false);
  readonly filtros = inject(FormBuilder).nonNullable.group({ estado: [''], numeroDocumento: [''], fecha: [''] });
  readonly esAsegurado = () => this.auth.rol() === 'ASEGURADO';
  readonly esMedico = () => this.auth.rol() === 'MEDICO';
  readonly puedeRegistrar = () => this.auth.hasRole(['ADMIN', 'ADMISION', 'ASEGURADO']);

  constructor() { this.cargar(); }

  cargar(): void {
    this.cargando.set(true);
    this.api.listar(this.filtros.getRawValue()).subscribe({
      next: (r) => { this.citas.set(r); this.cargando.set(false); },
      error: () => this.cargando.set(false),
    });
  }

  ver(c: CitaDetalle): void { this.router.navigate(['/citas', c.idCita]); }
  reprogramar(c: CitaDetalle): void { this.acciones.reprogramar(c).subscribe(() => this.cargar()); }
  anular(c: CitaDetalle): void { this.acciones.anular(c).subscribe(() => this.cargar()); }
}
