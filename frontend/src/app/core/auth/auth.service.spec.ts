import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService, TOKEN_KEY, USER_KEY } from './auth.service';

describe('AuthService', () => {
  let http: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  function setup() {
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: Router, useValue: router }],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => { http.verify(); localStorage.clear(); });

  it('login guarda token y usuario y actualiza las señales', () => {
    const auth = setup();
    expect(auth.isLoggedIn()).toBeFalse();
    auth.login({ username: 'admin', password: 'Essalud2026' }).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'admin', password: 'Essalud2026' });
    req.flush({ token: 'jwt-123', username: 'admin', rol: 'ADMIN', idAsegurado: null, idMedico: null, expiraEn: 3600 });

    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-123');
    expect(JSON.parse(localStorage.getItem(USER_KEY)!).rol).toBe('ADMIN');
    expect(auth.isLoggedIn()).toBeTrue();
    expect(auth.rol()).toBe('ADMIN');
    expect(auth.token()).toBe('jwt-123');
  });

  it('login fallido no guarda sesión', () => {
    const auth = setup();
    auth.login({ username: 'x', password: 'y' }).subscribe({ error: () => undefined });
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({ status: 401, message: 'Credenciales inválidas' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('restaura la sesión desde localStorage', () => {
    localStorage.setItem(TOKEN_KEY, 't');
    localStorage.setItem(USER_KEY, JSON.stringify({ username: 'medico01', rol: 'MEDICO', idAsegurado: null, idMedico: 1 }));
    const auth = setup();
    expect(auth.isLoggedIn()).toBeTrue();
    expect(auth.usuario()?.idMedico).toBe(1);
  });

  it('logout limpia el estado y redirige a /login', () => {
    localStorage.setItem(TOKEN_KEY, 't');
    localStorage.setItem(USER_KEY, JSON.stringify({ username: 'a', rol: 'ADMIN', idAsegurado: null, idMedico: null }));
    const auth = setup();
    auth.logout();
    expect(auth.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('hasRole evalúa el rol actual', () => {
    localStorage.setItem(TOKEN_KEY, 't');
    localStorage.setItem(USER_KEY, JSON.stringify({ username: 'a', rol: 'MEDICO', idAsegurado: null, idMedico: 1 }));
    const auth = setup();
    expect(auth.hasRole(['MEDICO', 'ADMIN'])).toBeTrue();
    expect(auth.hasRole(['PROGRAMADOR'])).toBeFalse();
    expect(auth.hasRole(undefined)).toBeTrue();
  });

  it('ignora JSON corrupto en localStorage', () => {
    localStorage.setItem(TOKEN_KEY, 't');
    localStorage.setItem(USER_KEY, '{no-json');
    const auth = setup();
    expect(auth.isLoggedIn()).toBeFalse();
  });
});
