import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { map } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { MENU } from '../core/nav/menu';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-toolbar class="toolbar no-print">
      <button mat-icon-button (click)="nav.toggle()" aria-label="Menú"><mat-icon>menu</mat-icon></button>
      <span class="brand">EsSalud <small>Citas Médicas</small></span>
      <span class="spacer"></span>
      <span class="user">
        <mat-icon>account_circle</mat-icon>
        {{ auth.usuario()?.username }} · {{ auth.usuario()?.rol }}
      </span>
      <button mat-button (click)="auth.logout()"><mat-icon>logout</mat-icon> Salir</button>
    </mat-toolbar>
    <mat-sidenav-container class="container">
      <mat-sidenav #nav [mode]="movil() ? 'over' : 'side'" [opened]="!movil()" class="no-print">
        <mat-nav-list>
          @for (item of items(); track item.path) {
            <a mat-list-item [routerLink]="item.path" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: item.path === '/dashboard' || item.path === '/citas' }"
               (click)="movil() && nav.close()">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content><router-outlet /></mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    :host { display: block; height: 100%; }
    .toolbar { background: var(--essalud-blue); color: #fff; position: sticky; top: 0; z-index: 10; }
    .brand { margin-left: 8px; font-weight: 700; font-size: 1.2rem; small { font-weight: 300; margin-left: 6px; } }
    .spacer { flex: 1; }
    .user { display: inline-flex; align-items: center; gap: 4px; font-size: .85rem; margin-right: 8px; }
    .container { height: calc(100vh - 64px); background: transparent; }
    mat-sidenav { width: 250px; }
    .activo { background: #e3f0fa; }
    @media (max-width: 600px) { .user { display: none; } }
  `],
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  private readonly bp = inject(BreakpointObserver);
  readonly movil = toSignal(this.bp.observe('(max-width: 900px)').pipe(map((r) => r.matches)), { initialValue: false });
  readonly items = computed(() => MENU.filter((m) => this.auth.hasRole(m.roles)));
}
