import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';

/** Mapea `fieldErrors` del backend sobre los controles del formulario. Devuelve true si mapeó alguno. */
export function applyFieldErrors(form: FormGroup, err: unknown): boolean {
  const fe = (err as HttpErrorResponse)?.error?.fieldErrors as Record<string, string> | undefined;
  if (!fe) return false;
  let applied = false;
  for (const [field, msg] of Object.entries(fe)) {
    const control: AbstractControl | null = form.get(field);
    if (control) {
      control.setErrors({ server: msg });
      control.markAsTouched();
      applied = true;
    }
  }
  return applied;
}

/** Mensaje de validación en español para un control. */
export function errorMessage(control: AbstractControl | null): string {
  if (!control || !control.errors) return '';
  const e = control.errors;
  if (e['server']) return String(e['server']);
  if (e['required']) return 'Este campo es obligatorio';
  if (e['minlength']) return `Mínimo ${e['minlength'].requiredLength} caracteres`;
  if (e['maxlength']) return `Máximo ${e['maxlength'].requiredLength} caracteres`;
  if (e['pattern']) return 'Formato no válido';
  if (e['min']) return `El valor mínimo es ${e['min'].min}`;
  if (e['max']) return `El valor máximo es ${e['max'].max}`;
  if (e['fechaPasada']) return 'La fecha no puede ser anterior a hoy';
  if (e['horaFinInvalida']) return 'La hora fin debe ser mayor a la hora inicio';
  if (e['documento']) return 'Ingrese un DNI de 8 dígitos o un documento de 8 a 12 caracteres';
  if (e['cie10']) return 'Formato CIE-10 no válido (ej. J00 o J00.1)';
  return 'Valor no válido';
}
