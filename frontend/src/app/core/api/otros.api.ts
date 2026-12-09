import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Reclamo, ReclamoRequest, ReclamoRespuestaRequest, ReporteResumen, SolicitudEspera, SolicitudEsperaRequest,
} from '../models/api.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class ListaEsperaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/lista-espera`;
  listar(f: { estado?: string; idEspecialidad?: number | null } = {}): Observable<SolicitudEspera[]> {
    return this.http.get<SolicitudEspera[]>(this.url, { params: toParams({ ...f }) });
  }
  registrar(b: SolicitudEsperaRequest): Observable<SolicitudEspera> { return this.http.post<SolicitudEspera>(this.url, b); }
  cancelar(id: number): Observable<SolicitudEspera> { return this.http.patch<SolicitudEspera>(`${this.url}/${id}/cancelar`, {}); }
}

@Injectable({ providedIn: 'root' })
export class ReportesApi {
  private readonly http = inject(HttpClient);
  resumen(desde?: string, hasta?: string): Observable<ReporteResumen> {
    return this.http.get<ReporteResumen>(`${environment.apiUrl}/reportes/resumen`, { params: toParams({ desde, hasta }) });
  }
}

@Injectable({ providedIn: 'root' })
export class ReclamosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reclamos`;
  listar(): Observable<Reclamo[]> { return this.http.get<Reclamo[]>(this.url); }
  crear(b: ReclamoRequest): Observable<Reclamo> { return this.http.post<Reclamo>(this.url, b); }
  responder(id: number, b: ReclamoRespuestaRequest): Observable<Reclamo> { return this.http.patch<Reclamo>(`${this.url}/${id}/responder`, b); }
}
