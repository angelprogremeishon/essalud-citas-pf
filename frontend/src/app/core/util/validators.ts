import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const CIE10_REGEX = /^[A-Z][0-9]{2}(\.[0-9])?$/;

/** yyyy-MM-dd de hoy en hora local. */
export function hoyIso(): string {
  const d = new Date();
  return toIso(d);
}

export function toIso(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** La fecha (Date o yyyy-MM-dd) no puede ser anterior a hoy. */
export function fechaNoPasada(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = c.value;
    if (!v) return null;
    const iso = v instanceof Date ? toIso(v) : String(v).slice(0, 10);
    return iso < hoyIso() ? { fechaPasada: true } : null;
  };
}

/** Validador de grupo: horaFin debe ser estrictamente mayor que horaInicio (HH:mm). */
export function horaFinMayor(inicio = 'horaInicio', fin = 'horaFin'): ValidatorFn {
  return (g: AbstractControl): ValidationErrors | null => {
    const a = g.get(inicio)?.value as string | null;
    const b = g.get(fin)?.value as string | null;
    if (!a || !b) return null;
    return b > a ? null : { horaFinInvalida: true };
  };
}

/** DNI (8 dígitos) o documento alfanumérico (carné de extranjería / pasaporte, 8-12). */
export function documentoValido(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = (c.value ?? '').toString().trim();
    if (!v) return null;
    return /^[0-9]{8}$/.test(v) || /^[A-Za-z0-9]{8,12}$/.test(v) ? null : { documento: true };
  };
}

export function cie10(): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => {
    const v = (c.value ?? '').toString().trim();
    if (!v) return null;
    return CIE10_REGEX.test(v) ? null : { cie10: true };
  };
}
