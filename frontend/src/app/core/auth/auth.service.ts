import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, Rol, Usuario } from '../models/api.models';

export const TOKEN_KEY = 'essalud.token';
export const USER_KEY = 'essalud.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly base = `${environment.apiUrl}/auth`;

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _usuario = signal<Usuario | null>(this.readUser());

  readonly token = this._token.asReadonly();
  readonly usuario = this._usuario.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token() && !!this._usuario());
  readonly rol = computed<Rol | null>(() => this._usuario()?.rol ?? null);

  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.base}/login`, req).pipe(
      tap((res) => {
        const usuario: Usuario = {
          username: res.username,
          rol: res.rol,
          idAsegurado: res.idAsegurado,
          idMedico: res.idMedico,
        };
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(usuario));
        this._token.set(res.token);
        this._usuario.set(usuario);
      }),
    );
  }

  me(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.base}/me`);
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._usuario.set(null);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  hasRole(roles: readonly Rol[] | undefined | null): boolean {
    if (!roles || roles.length === 0) return this.isLoggedIn();
    const rol = this._usuario()?.rol;
    return !!rol && roles.includes(rol);
  }

  private readUser(): Usuario | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
