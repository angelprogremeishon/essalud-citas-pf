import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Rol } from '../models/api.models';

/** Exige sesión iniciada y, si la ruta define data.roles, que el rol esté permitido. */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }
  const roles = route.data?.['roles'] as Rol[] | undefined;
  if (roles && !auth.hasRole(roles)) {
    return router.createUrlTree(['/dashboard']);
  }
  return true;
};
