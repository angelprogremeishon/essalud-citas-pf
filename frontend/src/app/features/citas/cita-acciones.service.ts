import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable, filter, switchMap, tap } from 'rxjs';
import { CitasApi } from '../../core/api/citas.api';
import { CitaDetalle } from '../../core/models/api.models';
import { NotifyService } from '../../core/notify/notify.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { ReprogramarDialogComponent, ReprogramarResultado } from './reprogramar-dialog.component';

/** Orquesta diálogos + API para anular (CUS-09) y reprogramar (CUS-08). */
@Injectable({ providedIn: 'root' })
export class CitaAccionesService {
  private readonly dialog = inject(MatDialog);
  private readonly api = inject(CitasApi);
  private readonly notify = inject(NotifyService);

  anular(cita: CitaDetalle): Observable<CitaDetalle> {
    return this.dialog.open<ConfirmDialogComponent, unknown, true | string>(ConfirmDialogComponent, {
      data: {
        titulo: `Anular cita ${cita.codigo}`,
        mensaje: 'Esta acción libera el cupo. Indique el motivo de la anulación.',
        confirmar: 'Anular cita',
        motivo: { etiqueta: 'Motivo de anulación', minLength: 10 },
      },
    }).afterClosed().pipe(
      filter((m): m is string => typeof m === 'string'),
      switchMap((motivo) => this.api.anular(cita.idCita, { motivo })),
      tap(() => this.notify.success('Cita anulada.')),
    );
  }

  reprogramar(cita: CitaDetalle): Observable<CitaDetalle> {
    return this.dialog.open<ReprogramarDialogComponent, CitaDetalle, ReprogramarResultado>(ReprogramarDialogComponent, {
      data: cita, width: '520px', maxWidth: '95vw',
    }).afterClosed().pipe(
      filter((r): r is ReprogramarResultado => !!r),
      switchMap((r) => this.api.reprogramar(cita.idCita, r)),
      tap(() => this.notify.success('Cita reprogramada.')),
    );
  }
}
