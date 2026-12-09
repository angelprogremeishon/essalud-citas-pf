import { FormControl, FormGroup, Validators } from '@angular/forms';
import { documentoValido, fechaNoPasada } from '../../core/util/validators';

/** Paso 1: documento del asegurado. */
export function crearDocumentoForm() {
  return new FormGroup({
    documento: new FormControl('', { nonNullable: true, validators: [Validators.required, documentoValido()] }),
  });
}

/** Paso 2: criterios de búsqueda de disponibilidad. */
export function crearCriteriosForm() {
  return new FormGroup({
    idEspecialidad: new FormControl<number | null>(null, { validators: [Validators.required] }),
    fecha: new FormControl('', { nonNullable: true, validators: [fechaNoPasada()] }),
  });
}

/** Paso 4: confirmación. */
export function crearConfirmacionForm() {
  return new FormGroup({
    canal: new FormControl('PRESENCIAL', { nonNullable: true, validators: [Validators.required] }),
    observacion: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(255)] }),
  });
}
