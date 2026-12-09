import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { errorMessage } from '../../core/util/form-errors';

/** CUS-01 Iniciar sesión. */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="wrap">
      <form class="card login" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="logo"><mat-icon>local_hospital</mat-icon></div>
        <h1>EsSalud</h1>
        <p class="subtitle">Sistema de Gestión de Citas Médicas</p>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Usuario</mat-label>
          <input matInput formControlName="username" autocomplete="username" />
          @if (form.controls.username.touched && form.controls.username.invalid) {
            <mat-error>{{ msg('username') }}</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Contraseña</mat-label>
          <input matInput [type]="ver() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" />
          <button mat-icon-button matSuffix type="button" (click)="ver.set(!ver())" aria-label="Mostrar contraseña">
            <mat-icon>{{ ver() ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <mat-error>{{ msg('password') }}</mat-error>
          }
        </mat-form-field>

        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }

        <button mat-flat-button class="full-width" type="submit" [disabled]="cargando()">
          @if (cargando()) { <mat-spinner diameter="20" /> } @else { Ingresar }
        </button>
      </form>
    </div>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 16px; background: linear-gradient(135deg, #003a82, #0a80d3); }
    .login { width: 100%; max-width: 380px; text-align: center; padding: 32px 24px; }
    .logo mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--essalud-blue); }
    h1 { margin: 0; color: var(--essalud-blue-dark); }
    .subtitle { color: #5b6b7b; margin: 4px 0 24px; }
    button[type=submit] { height: 44px; }
  `],
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly ver = signal(false);
  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  msg(c: 'username' | 'password'): string { return errorMessage(this.form.controls[c]); }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.cargando.set(true);
    this.error.set('');
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => { this.cargando.set(false); this.router.navigate(['/dashboard']); },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(e.status === 401 ? 'Usuario o contraseña incorrectos.' : (e.error?.message ?? 'No se pudo iniciar sesión.'));
      },
    });
  }
}
