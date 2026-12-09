import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Acreditacion, AnularRequest, AtencionRequest, CitaDetalle, CitaFiltros, CitaRequest, Constancia,
  Notificacion, ReprogramarRequest,
} from '../models/api.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class CitasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/citas`;
  acreditacion(doc: string): Observable<Acreditacion> {
    return this.http.get<Acreditacion>(`${environment.apiUrl}/asegurados/${encodeURIComponent(doc)}/acreditacion`);
  }
  listar(f: CitaFiltros = {}): Observable<CitaDetalle[]> { return this.http.get<CitaDetalle[]>(this.url, { params: toParams({ ...f }) }); }
  obtener(id: number): Observable<CitaDetalle> { return this.http.get<CitaDetalle>(`${this.url}/${id}`); }
  registrar(b: CitaRequest): Observable<CitaDetalle> { return this.http.post<CitaDetalle>(this.url, b); }
  constancia(id: number): Observable<Constancia> { return this.http.get<Constancia>(`${this.url}/${id}/constancia`); }
  reprogramar(id: number, b: ReprogramarRequest): Observable<CitaDetalle> { return this.http.patch<CitaDetalle>(`${this.url}/${id}/reprogramar`, b); }
  anular(id: number, b: AnularRequest): Observable<CitaDetalle> { return this.http.patch<CitaDetalle>(`${this.url}/${id}/anular`, b); }
  notificaciones(idCita?: number | null): Observable<Notificacion[]> {
    return this.http.get<Notificacion[]>(`${environment.apiUrl}/notificaciones`, { params: toParams({ idCita }) });
  }
  pendientes(fecha: string): Observable<CitaDetalle[]> {
    return this.http.get<CitaDetalle[]>(`${environment.apiUrl}/atenciones/pendientes`, { params: toParams({ fecha }) });
  }
  registrarAtencion(b: AtencionRequest): Observable<unknown> { return this.http.post(`${environment.apiUrl}/atenciones`, b); }
}
