import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Centro, Consultorio, Especialidad, EspecialidadRequest, Medico, MedicoRequest } from '../models/api.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class EspecialidadesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/especialidades`;
  listar(soloActivas = true): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(this.url, { params: toParams({ soloActivas }) });
  }
  crear(b: EspecialidadRequest): Observable<Especialidad> { return this.http.post<Especialidad>(this.url, b); }
  actualizar(id: number, b: EspecialidadRequest): Observable<Especialidad> { return this.http.put<Especialidad>(`${this.url}/${id}`, b); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class MedicosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/medicos`;
  listar(idEspecialidad?: number | null): Observable<Medico[]> {
    return this.http.get<Medico[]>(this.url, { params: toParams({ idEspecialidad }) });
  }
  crear(b: MedicoRequest): Observable<Medico> { return this.http.post<Medico>(this.url, b); }
  actualizar(id: number, b: MedicoRequest): Observable<Medico> { return this.http.put<Medico>(`${this.url}/${id}`, b); }
  eliminar(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class CentrosApi {
  private readonly http = inject(HttpClient);
  centros(): Observable<Centro[]> { return this.http.get<Centro[]>(`${environment.apiUrl}/centros`); }
  consultorios(idCentro?: number | null): Observable<Consultorio[]> {
    return this.http.get<Consultorio[]>(`${environment.apiUrl}/consultorios`, { params: toParams({ idCentro }) });
  }
}
