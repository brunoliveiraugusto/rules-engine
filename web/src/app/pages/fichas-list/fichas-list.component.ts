import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../api.service';
import { FichaTecnica } from '../../models';

@Component({
  selector: 'app-fichas-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Fichas Salvas</h2>
    <button (click)="reload()">Recarregar</button>
    <table *ngIf="fichas.length; else empty">
      <thead>
        <tr>
          <th>#</th><th>Código</th><th>Categoria</th><th>Tecido</th><th>Cor</th>
          <th>Composição</th><th>Lavagem</th><th>Linha</th><th></th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let f of fichas">
          <td>{{ f.id }}</td>
          <td>{{ f.codigo }}</td>
          <td>{{ f.categoria }}</td>
          <td>{{ f.tecido }}</td>
          <td>{{ f.cor }}</td>
          <td>{{ f.composicao }}</td>
          <td>{{ f.temperaturaLavagem }}</td>
          <td>{{ f.linhaProducao }}</td>
          <td><button class="danger" (click)="remove(f.id)">×</button></td>
        </tr>
      </tbody>
    </table>
    <ng-template #empty><p>Nenhuma ficha salva ainda.</p></ng-template>
  `,
  styles: [`
    table { width:100%; border-collapse:collapse; margin-top:12px; background:#fff;
      border:1px solid #e2e6ea; border-radius:8px; overflow:hidden; }
    th, td { padding:8px 10px; border-bottom:1px solid #eee; text-align:left; font-size:13px; }
    th { background:#f6f8fa; }
    button { padding:6px 12px; border:0; background:#1f3a5f; color:#fff;
      border-radius:4px; cursor:pointer; font-size:13px; }
    button.danger { background:#c0392b; padding:2px 8px; }
  `],
})
export class FichasListComponent implements OnInit {
  private api = inject(ApiService);
  fichas: FichaTecnica[] = [];

  ngOnInit() { this.reload(); }
  reload() { this.api.listFichas().subscribe(f => this.fichas = f); }
  remove(id: number) {
    this.api.deleteFicha(id).subscribe(() => this.reload());
  }
}
