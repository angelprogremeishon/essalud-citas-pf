import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Agenda, AgendaRequest, CupoAdicionalRequest, CupoDisponible } from '../models/api.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class AgendasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/agendas`;
  listar(f: { desde?: string; hasta?: string; idMedico?: number | null }): Observable<Agenda[]> {
    return this.http.get<Agenda[]>(this.url, { params: toParams({ ...f }) });
  }
  crear(b: AgendaRequest): Observable<Agenda> { return this.http.post<Agenda>(this.url, b); }
  publicar(id: number): Observable<Agenda> { return this.http.patch<Agenda>(`${this.url}/${id}/publicar`, {}); }
  cerrar(id: number): Observable<Agenda> { return this.http.patch<Agenda>(`${this.url}/${id}/cerrar`, {}); }
  cupoAdicional(id: number, b: CupoAdicionalRequest): Observable<CupoDisponible> {
    return this.http.post<CupoDisponible>(`${this.url}/${id}/cupos-adicionales`, b);
  }
}

@Injectable({ providedIn: 'root' })
export class CuposApi {
  private readonly http = inject(HttpClient);
  disponibles(idEspecialidad: number, fecha?: string | null): Observable<CupoDisponible[]> {
    return this.http.get<CupoDisponible[]>(`${environment.apiUrl}/cupos/disponibles`, {
      params: toParams({ idEspecialidad, fecha }),
    });
  }
}
