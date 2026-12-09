import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const COLORES: Record<string, string> = {
  PROGRAMADA: 'azul', PUBLICADA: 'azul', REGISTRADO: 'azul', PENDIENTE: 'ambar', EN_TRAMITE: 'ambar',
  REPROGRAMADA: 'ambar', BORRADOR: 'gris', CERRADA: 'gris', ANULADA: 'rojo', CANCELADA: 'rojo', NO_ASISTIO: 'rojo',
  NO_VIGENTE: 'rojo', FALLIDA: 'rojo', ATENDIDA: 'verde', RESUELTO: 'verde', VIGENTE: 'verde', ASIGNADA: 'verde',
  ENVIADA: 'verde',
};

@Component({
  selector: 'app-estado-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="color()">{{ texto() }}</span>`,
  styles: [`
    .badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: .75rem; font-weight: 500; letter-spacing: .3px; }
    .azul { background: #e3f0fa; color: #003a82; } .verde { background: #e4f4d3; color: #2f5d0a; }
    .ambar { background: #fff1d6; color: #7a4b00; } .rojo { background: #fde3e1; color: #8c1d18; }
    .gris { background: #e8ecef; color: #4a5560; }
  `],
})
export class EstadoBadgeComponent {
  readonly estado = input.required<string>();
  readonly color = computed(() => COLORES[this.estado()] ?? 'gris');
  readonly texto = computed(() => this.estado().replace(/_/g, ' '));
}
