import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
  selector: 'app-state-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, MatProgressBarModule],
  template: `
    @if (loading()) {
      <mat-progress-bar mode="indeterminate" />
    } @else if (empty()) {
      <div class="empty"><mat-icon>inbox</mat-icon><p>{{ message() }}</p></div>
    }
  `,
})
export class StateViewComponent {
  readonly loading = input(false);
  readonly empty = input(false);
  readonly message = input('No hay registros para mostrar.');
}
