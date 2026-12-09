import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { errorMessage } from '../../core/util/form-errors';

export interface ConfirmDialogData {
  titulo: string;
  mensaje: string;
  confirmar?: string;
  /** Si se define, pide un motivo obligatorio con esa longitud mínima. */
  motivo?: { etiqueta: string; minLength: number };
}

/** Devuelve `true` (sin motivo) o el texto del motivo; `undefined` si se cancela. */
@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  template: `
    <h2 mat-dialog-title>{{ data.titulo }}</h2>
    <mat-dialog-content>
      <p>{{ data.mensaje }}</p>
      @if (data.motivo) {
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>{{ data.motivo.etiqueta }}</mat-label>
          <textarea matInput rows="3" [formControl]="motivo"></textarea>
          <mat-hint>Mínimo {{ data.motivo.minLength }} caracteres</mat-hint>
          @if (motivo.invalid && motivo.touched) { <mat-error>{{ msg() }}</mat-error> }
        </mat-form-field>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button (click)="aceptar()">{{ data.confirmar ?? 'Confirmar' }}</button>
    </mat-dialog-actions>
  `,
  styles: [`.full-width { width: 100%; min-width: 320px; }`],
})
export class ConfirmDialogComponent {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<ConfirmDialogComponent, true | string>);
  readonly motivo = new FormControl('', {
    nonNullable: true,
    validators: this.data.motivo
      ? [Validators.required, Validators.minLength(this.data.motivo.minLength)]
      : [],
  });

  msg(): string { return errorMessage(this.motivo); }

  aceptar(): void {
    if (this.data.motivo) {
      this.motivo.markAsTouched();
      if (this.motivo.invalid) return;
      this.ref.close(this.motivo.value.trim());
    } else {
      this.ref.close(true);
    }
  }
}
