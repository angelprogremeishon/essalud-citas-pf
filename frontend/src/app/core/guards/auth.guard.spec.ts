import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Rol } from '../models/api.models';
import { roleGuard } from './auth.guard';

describe('roleGuard', () => {
  let router: Router;

  function run(loggedIn: boolean, rol: Rol | null, roles?: Rol[]) {
    const fake = {
      isLoggedIn: () => loggedIn,
      hasRole: (r?: Rol[]) => !r || r.length === 0 ? loggedIn : !!rol && r.includes(rol),
    };
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: AuthService, useValue: fake }] });
    router = TestBed.inject(Router);
    const route = { data: { roles } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as RouterStateSnapshot));
  }

  it('redirige a /login si no hay sesión', () => {
    const r = run(false, null) as UrlTree;
    expect(router.serializeUrl(r)).toBe('/login');
  });

  it('permite el acceso si el rol está en data.roles', () => {
    expect(run(true, 'ADMIN', ['ADMIN', 'PROGRAMADOR'])).toBeTrue();
  });

  it('redirige a /dashboard si el rol no está permitido', () => {
    const r = run(true, 'ASEGURADO', ['ADMIN']) as UrlTree;
    expect(router.serializeUrl(r)).toBe('/dashboard');
  });

  it('permite cualquier usuario autenticado si la ruta no define roles', () => {
    expect(run(true, 'MEDICO')).toBeTrue();
  });
});
