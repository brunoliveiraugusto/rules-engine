import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <h1>Rules Engine — Fichas Técnicas</h1>
      <nav>
        <a routerLink="/ficha" routerLinkActive="active">Nova Ficha</a>
        <a routerLink="/fichas" routerLinkActive="active">Fichas Salvas</a>
        <a routerLink="/regras" routerLinkActive="active">Regras</a>
      </nav>
    </header>
    <main>
      <router-outlet />
    </main>
  `,
  styles: [`
    :host { display:block; font-family: system-ui, sans-serif; color:#222; }
    header { background:#1f3a5f; color:#fff; padding:16px 24px; }
    header h1 { margin:0 0 8px 0; font-size:20px; font-weight:600; }
    nav a { color:#cfd8e3; margin-right:16px; text-decoration:none; font-size:14px; }
    nav a.active { color:#fff; font-weight:600; border-bottom:2px solid #fff; padding-bottom:2px; }
    main { padding:24px; max-width:1100px; margin:0 auto; }
  `],
})
export class AppComponent {}
