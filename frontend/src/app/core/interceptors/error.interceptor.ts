import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { ApiError } from '../models/api.models';
import { NotifyService } from '../notify/notify.service';

/** Convierte cualquier HttpErrorResponse en un mensaje legible en espanol. */
export function mensajeDeError(err: HttpErrorResponse): string {
  const body = err.error as Partial<ApiError> | null;
  if (err.status === 0) return 'No se pudo conectar con el servidor. Verifique su conexión.';
  if (body && typeof body === 'object' && body.message) return body.message;
  switch (err.status) {
    case 401: return 'Sesión no válida o credenciales incorrectas.';
    case 403: return 'No tiene permisos para realizar esta acción.';
    case 404: return 'El recurso solicitado no existe.';
    default: return 'Ocurrió un error inesperado. Intente nuevamente.';
  }
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotifyService);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isLogin = req.url.endsWith('/auth/login');
      if (err.status === 401 && !isLogin) {
        auth.logout();
        notify.error('Su sesión expiró. Inicie sesión nuevamente.');
      } else if (err.status === 400 && err.error?.fieldErrors) {
        notify.error(err.error.message || 'Revise los campos del formulario.');
      } else if (!(isLogin && err.status === 401)) {
        notify.error(mensajeDeError(err));
      }
      return throwError(() => err);
    }),
  );
};
