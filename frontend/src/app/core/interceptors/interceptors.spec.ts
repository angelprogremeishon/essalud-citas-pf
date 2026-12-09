import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { NotifyService } from '../notify/notify.service';
import { errorInterceptor, mensajeDeError } from './error.interceptor';
import { jwtInterceptor } from './jwt.interceptor';
import { HttpErrorResponse } from '@angular/common/http';

describe('Interceptores HTTP', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let token: ReturnType<typeof signal<string | null>>;
  let auth: jasmine.SpyObj<AuthService> & { token: unknown };
  let notify: jasmine.SpyObj<NotifyService>;

  beforeEach(() => {
    token = signal<string | null>(null);
    auth = Object.assign(jasmine.createSpyObj('AuthService', ['logout']), { token });
    notify = jasmine.createSpyObj('NotifyService', ['error', 'success']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([jwtInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: NotifyService, useValue: notify },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
  });

  afterEach(() => ctrl.verify());

  describe('jwtInterceptor', () => {
    it('agrega Authorization Bearer cuando hay token', () => {
      token.set('abc');
      http.get(`${environment.apiUrl}/citas`).subscribe();
      const req = ctrl.expectOne(`${environment.apiUrl}/citas`);
      expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
      req.flush([]);
    });

    it('no agrega el header sin token', () => {
      http.get(`${environment.apiUrl}/citas`).subscribe();
      const req = ctrl.expectOne(`${environment.apiUrl}/citas`);
      expect(req.request.headers.has('Authorization')).toBeFalse();
      req.flush([]);
    });

    it('no envía el token a /auth/login ni a otros dominios', () => {
      token.set('abc');
      http.post(`${environment.apiUrl}/auth/login`, {}).subscribe();
      expect(ctrl.expectOne(`${environment.apiUrl}/auth/login`).request.headers.has('Authorization')).toBeFalse();
      http.get('https://otro.dominio/api').subscribe();
      const ext = ctrl.expectOne('https://otro.dominio/api');
      expect(ext.request.headers.has('Authorization')).toBeFalse();
      ext.flush({});
    });
  });

  describe('errorInterceptor', () => {
    it('401 cierra sesión y notifica', () => {
      http.get(`${environment.apiUrl}/citas`).subscribe({ error: () => undefined });
      ctrl.expectOne(`${environment.apiUrl}/citas`).flush({ status: 401, message: 'No autorizado' }, { status: 401, statusText: 'Unauthorized' });
      expect(auth.logout).toHaveBeenCalled();
      expect(notify.error).toHaveBeenCalled();
    });

    it('401 en login NO cierra sesión (credenciales inválidas)', () => {
      http.post(`${environment.apiUrl}/auth/login`, {}).subscribe({ error: () => undefined });
      ctrl.expectOne(`${environment.apiUrl}/auth/login`).flush({ status: 401, message: 'x' }, { status: 401, statusText: 'Unauthorized' });
      expect(auth.logout).not.toHaveBeenCalled();
    });

    it('409 muestra el message del envelope y reemite el error', () => {
      let status = 0;
      http.post(`${environment.apiUrl}/citas`, {}).subscribe({ error: (e: HttpErrorResponse) => (status = e.status) });
      ctrl.expectOne(`${environment.apiUrl}/citas`).flush(
        { status: 409, message: 'El cupo seleccionado ya no está disponible' }, { status: 409, statusText: 'Conflict' });
      expect(notify.error).toHaveBeenCalledWith('El cupo seleccionado ya no está disponible');
      expect(status).toBe(409);
    });

    it('400 con fieldErrors conserva fieldErrors en el error para el formulario', () => {
      let fe: unknown;
      http.post(`${environment.apiUrl}/citas`, {}).subscribe({ error: (e: HttpErrorResponse) => (fe = e.error.fieldErrors) });
      ctrl.expectOne(`${environment.apiUrl}/citas`).flush(
        { status: 400, message: 'Validación', fieldErrors: { idCupo: 'es obligatorio' } }, { status: 400, statusText: 'Bad Request' });
      expect(fe).toEqual({ idCupo: 'es obligatorio' });
      expect(notify.error).toHaveBeenCalled();
    });

    it('error de red (status 0) usa mensaje de conexión', () => {
      http.get(`${environment.apiUrl}/citas`).subscribe({ error: () => undefined });
      ctrl.expectOne(`${environment.apiUrl}/citas`).error(new ProgressEvent('error'));
      expect(notify.error).toHaveBeenCalledWith(jasmine.stringContaining('conectar'));
    });
  });

  it('mensajeDeError devuelve textos por defecto según el status', () => {
    expect(mensajeDeError(new HttpErrorResponse({ status: 403 }))).toContain('permisos');
    expect(mensajeDeError(new HttpErrorResponse({ status: 404 }))).toContain('no existe');
    expect(mensajeDeError(new HttpErrorResponse({ status: 500 }))).toContain('inesperado');
  });
});
