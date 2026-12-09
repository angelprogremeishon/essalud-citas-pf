import { FormControl, FormGroup } from '@angular/forms';
import { cie10, documentoValido, fechaNoPasada, horaFinMayor, hoyIso, toIso } from '../../core/util/validators';
import { crearConfirmacionForm, crearCriteriosForm, crearDocumentoForm } from './registrar-cita.forms';

describe('Formularios de registrar cita', () => {
  describe('documento', () => {
    it('es obligatorio', () => {
      const f = crearDocumentoForm();
      expect(f.valid).toBeFalse();
      expect(f.controls.documento.errors?.['required']).toBeTrue();
    });
    it('acepta DNI de 8 dígitos', () => {
      const f = crearDocumentoForm();
      f.controls.documento.setValue('12345678');
      expect(f.valid).toBeTrue();
    });
    it('acepta carné/pasaporte alfanumérico de 8 a 12', () => {
      const f = crearDocumentoForm();
      f.controls.documento.setValue('AB1234567');
      expect(f.valid).toBeTrue();
    });
    it('rechaza documentos cortos o con símbolos', () => {
      const f = crearDocumentoForm();
      for (const v of ['1234', '1234567', '12-345-678', 'ABC 12345']) {
        f.controls.documento.setValue(v);
        expect(f.controls.documento.errors?.['documento']).withContext(v).toBeTrue();
      }
    });
  });

  describe('criterios (especialidad + fecha)', () => {
    it('requiere especialidad; la fecha es opcional', () => {
      const f = crearCriteriosForm();
      expect(f.valid).toBeFalse();
      f.controls.idEspecialidad.setValue(3);
      expect(f.valid).toBeTrue();
    });
    it('rechaza fecha pasada y acepta hoy', () => {
      const f = crearCriteriosForm();
      f.controls.idEspecialidad.setValue(1);
      f.controls.fecha.setValue('2000-01-01');
      expect(f.controls.fecha.errors?.['fechaPasada']).toBeTrue();
      f.controls.fecha.setValue(hoyIso());
      expect(f.valid).toBeTrue();
    });
  });

  describe('confirmación', () => {
    it('canal por defecto PRESENCIAL y observación máx. 255', () => {
      const f = crearConfirmacionForm();
      expect(f.controls.canal.value).toBe('PRESENCIAL');
      expect(f.valid).toBeTrue();
      f.controls.observacion.setValue('x'.repeat(256));
      expect(f.controls.observacion.errors?.['maxlength']).toBeDefined();
    });
  });
});

describe('Validadores compartidos', () => {
  it('fechaNoPasada acepta mañana y rechaza ayer', () => {
    const d = new Date();
    const ayer = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1);
    const manana = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const c = new FormControl(toIso(ayer), fechaNoPasada());
    expect(c.errors?.['fechaPasada']).toBeTrue();
    c.setValue(toIso(manana));
    expect(c.errors).toBeNull();
  });

  it('horaFinMayor exige horaFin > horaInicio', () => {
    const g = new FormGroup({ horaInicio: new FormControl('08:00'), horaFin: new FormControl('08:00') }, { validators: horaFinMayor() });
    expect(g.errors?.['horaFinInvalida']).toBeTrue();
    g.controls.horaFin.setValue('07:30');
    expect(g.errors?.['horaFinInvalida']).toBeTrue();
    g.controls.horaFin.setValue('12:00');
    expect(g.errors).toBeNull();
  });

  it('documentoValido ignora vacío (lo cubre required)', () => {
    expect(new FormControl('', documentoValido()).errors).toBeNull();
  });

  it('cie10 valida el patrón ^[A-Z][0-9]{2}(\\.[0-9])?$', () => {
    const c = new FormControl('', cie10());
    for (const ok of ['J00', 'A09', 'J00.1']) { c.setValue(ok); expect(c.errors).withContext(ok).toBeNull(); }
    for (const bad of ['j00', 'J0', 'J000', 'J00.', 'J00.12', '123']) { c.setValue(bad); expect(c.errors?.['cie10']).withContext(bad).toBeTrue(); }
    c.setValue('');
    expect(c.errors).toBeNull();
  });
});
