import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { HttpErrorResponse } from '@angular/common/http';
import { CitasApi } from '../../core/api/citas.api';
import { AuthService } from '../../core/auth/auth.service';
import { Acreditacion } from '../../core/models/api.models';
import { errorMessage } from '../../core/util/form-errors';
import { documentoValido } from '../../core/util/validators';
import { EstadoBadgeComponent } from '../../shared/estado-badge/estado-badge.component';

/** CUS-04 Verificar acreditación por documento. */
@Component({
  selector: 'app-acreditacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, EstadoBadgeComponent],
  template: `
    <div class="page">
      <div class="page-header"><div><h1>Verificar acreditación</h1><p class="subtitle">CUS-04 · Consulte la vigencia del asegurado por documento</p></div></div>
      <div class="card">
        <form class="filters" [formGroup]="form" (ngSubmit)="buscar()">
          <mat-form-field appearance="outline"><mat-label>N.° de documento</mat-label>
            <input matInput formControlName="documento" maxlength="12" />
            @if (form.controls.documento.invalid && form.controls.documento.touched) { <mat-error>{{ msg() }}</mat-error> }</mat-form-field>
          <button mat-flat-button type="submit" [disabled]="cargando()"><mat-icon>search</mat-icon> Verificar</button>
        </form>
        @if (noEncontrado()) { <p class="error-text" role="alert">No se encontró un asegurado con ese documento.</p> }
        @if (resultado(); as r) {
          <div class="resultado" [class.ok]="r.vigente" [class.no]="!r.vigente">
            <h2>{{ r.nombreCompleto }}</h2>
            <p>Documento: <strong>{{ r.numeroDocumento }}</strong> · Tipo: {{ r.tipoAsegurado }} · Centro: {{ r.centro }}</p>
            <p>Acreditación: <app-estado-badge [estado]="r.estadoAcreditacion" />
              {{ r.vigente ? 'El asegurado puede registrar citas.' : 'El asegurado NO puede registrar citas.' }}</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`.resultado { margin-top: 16px; padding: 16px; border-radius: 8px; border-left: 4px solid; } h2 { margin: 0 0 8px; }
    .ok { background: #f0f9e6; border-color: #78be20; } .no { background: #fdeceb; border-color: #b3261e; }`],
})
export class AcreditacionComponent {
  private readonly api = inject(CitasApi);
  private readonly auth = inject(AuthService);
  readonly cargando = signal(false);
  readonly resultado = signal<Acreditacion | null>(null);
  readonly noEncontrado = signal(false);
  readonly form = inject(FormBuilder).nonNullable.group({ documento: ['', [Validators.required, documentoValido()]] });
  msg(): string { return errorMessage(this.form.controls.documento); }

  buscar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.cargando.set(true); this.noEncontrado.set(false); this.resultado.set(null);
    this.api.acreditacion(this.form.controls.documento.value.trim()).subscribe({
      next: (r) => { this.resultado.set(r); this.cargando.set(false); },
      error: (e: HttpErrorResponse) => { this.cargando.set(false); this.noEncontrado.set(e.status === 404); },
    });
  }
}
