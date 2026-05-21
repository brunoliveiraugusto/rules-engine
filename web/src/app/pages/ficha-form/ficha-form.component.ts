import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { FichaInput, FichaTecnica } from '../../models';

@Component({
  selector: 'app-ficha-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Nova Ficha Técnica</h2>
    <p class="hint">
      Preencha os campos de origem (Categoria, Tecido, Cor) e clique em
      <b>Avaliar regras</b>. Os campos derivados serão sugeridos pelo motor.
      Você pode sobrescrevê-los antes de salvar.
    </p>

    <div class="grid">
      <section class="card">
        <h3>Origem</h3>
        <label>Código
          <input [(ngModel)]="codigo" placeholder="ex: FT-001">
        </label>
        <label>Categoria
          <select [(ngModel)]="input.categoria">
            <option value="">—</option>
            <option>Camiseta</option>
            <option>Calça</option>
            <option>Vestido</option>
            <option>Jaqueta</option>
          </select>
        </label>
        <label>Tecido
          <select [(ngModel)]="input.tecido">
            <option value="">—</option>
            <option>Algodão</option>
            <option>Poliéster</option>
            <option>Linho</option>
            <option>Jeans</option>
          </select>
        </label>
        <label>Cor
          <input [(ngModel)]="input.cor" placeholder="ex: Azul">
        </label>

        <div class="actions">
          <button (click)="evaluate()" [disabled]="loading">Avaliar regras</button>
          <button class="ghost" (click)="reset()">Limpar</button>
        </div>
      </section>

      <section class="card">
        <h3>Derivados <small>(preenchidos pelas regras)</small></h3>
        <label>Composição
          <input [(ngModel)]="input.composicao"
            [class.suggested]="isSuggested('Composicao')">
        </label>
        <label>Temperatura de lavagem
          <input [(ngModel)]="input.temperaturaLavagem"
            [class.suggested]="isSuggested('TemperaturaLavagem')">
        </label>
        <label>Linha de produção
          <input [(ngModel)]="input.linhaProducao"
            [class.suggested]="isSuggested('LinhaProducao')">
        </label>

        <div *ngIf="matchedRules.length" class="matched">
          <b>Regras aplicadas:</b>
          <ul><li *ngFor="let r of matchedRules">{{ r }}</li></ul>
        </div>

        <div class="actions">
          <button (click)="save()" [disabled]="loading || !codigo">Salvar ficha</button>
        </div>
        <p *ngIf="message" class="message">{{ message }}</p>
      </section>
    </div>
  `,
  styles: [`
    h2 { margin-top:0; }
    .hint { color:#555; max-width:720px; }
    .grid { display:grid; grid-template-columns: 1fr 1fr; gap:16px; }
    .card { background:#fff; border:1px solid #e2e6ea; border-radius:8px; padding:16px; }
    .card h3 { margin:0 0 12px 0; }
    .card h3 small { color:#888; font-weight:400; font-size:12px; }
    label { display:block; margin-bottom:10px; font-size:13px; color:#444; }
    input, select { display:block; width:100%; padding:8px; box-sizing:border-box;
      border:1px solid #ccc; border-radius:4px; margin-top:4px; font-size:14px; }
    input.suggested { background:#fff8e1; border-color:#f0c419; }
    .actions { margin-top:12px; display:flex; gap:8px; }
    button { padding:8px 16px; border:0; background:#1f3a5f; color:#fff; border-radius:4px;
      cursor:pointer; font-size:14px; }
    button:disabled { opacity:.5; cursor:not-allowed; }
    button.ghost { background:#eee; color:#333; }
    .matched { background:#f5f9ff; border:1px solid #c8dafd; padding:10px; border-radius:4px;
      margin-top:8px; font-size:13px; }
    .matched ul { margin:6px 0 0 18px; padding:0; }
    .message { color:#2a7a2a; font-weight:600; margin-top:8px; }
  `],
})
export class FichaFormComponent implements OnInit {
  private api = inject(ApiService);

  codigo = '';
  input: FichaInput = blank();
  matchedRules: string[] = [];
  suggestedFields = new Set<string>();
  loading = false;
  message = '';

  ngOnInit() {}

  evaluate() {
    this.loading = true;
    this.message = '';
    this.api.evaluate(this.input).subscribe({
      next: res => {
        this.matchedRules = res.matchedRules ?? [];
        this.suggestedFields.clear();
        for (const [k, v] of Object.entries(res.suggestions ?? {})) {
          this.suggestedFields.add(k);
          // map PascalCase field name → camelCase property of input
          const prop = k.charAt(0).toLowerCase() + k.slice(1) as keyof FichaInput;
          (this.input as any)[prop] = v;
        }
        this.loading = false;
      },
      error: e => { this.message = 'Erro: ' + (e?.message ?? e); this.loading = false; },
    });
  }

  isSuggested(field: string) {
    return this.suggestedFields.has(field);
  }

  save() {
    this.loading = true;
    const ficha: Partial<FichaTecnica> = {
      codigo: this.codigo,
      categoria: this.input.categoria,
      tecido: this.input.tecido,
      cor: this.input.cor,
      composicao: this.input.composicao,
      temperaturaLavagem: this.input.temperaturaLavagem,
      linhaProducao: this.input.linhaProducao,
    };
    this.api.createFicha(ficha).subscribe({
      next: f => {
        this.message = `Ficha #${f.id} (${f.codigo}) salva.`;
        this.loading = false;
      },
      error: e => { this.message = 'Erro: ' + (e?.message ?? e); this.loading = false; },
    });
  }

  reset() {
    this.codigo = '';
    this.input = blank();
    this.matchedRules = [];
    this.suggestedFields.clear();
    this.message = '';
  }
}

function blank(): FichaInput {
  return {
    categoria: '', tecido: '', cor: '',
    composicao: '', temperaturaLavagem: '', linhaProducao: '',
  };
}
