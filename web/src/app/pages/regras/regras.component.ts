import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../api.service';
import { RuleDefinition, Meta } from '../../models';

@Component({
  selector: 'app-regras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h2>Regras</h2>
    <p class="hint">
      Cada regra tem uma ou mais <b>condições</b> combinadas por <b>E</b> ou <b>OU</b>.
      Se todas (E) ou alguma (OU) bater no input, o campo destino recebe o valor.
      Regras com <i>Priority</i> maior sobrescrevem o mesmo destino em regras anteriores.
    </p>

    <section class="card" *ngIf="meta">
      <h3>{{ editing.id ? 'Editar regra #' + editing.id : 'Nova regra' }}</h3>

      <div class="row">
        <label>Nome
          <input [(ngModel)]="editing.name" placeholder="Descrição da regra">
        </label>
        <label>Prioridade
          <input type="number" [(ngModel)]="editing.priority">
        </label>
        <label>Combinar
          <select [(ngModel)]="editing.logicalOperator">
            <option *ngFor="let o of meta.logicalOperators" [value]="o">{{ o }}</option>
          </select>
        </label>
        <label class="check">
          <input type="checkbox" [(ngModel)]="editing.enabled"> Ativa
        </label>
      </div>

      <fieldset>
        <legend>Condições</legend>
        <div class="cond" *ngFor="let c of editing.conditions; let i = index">
          <span class="lead">{{ i === 0 ? 'Se' : editing.logicalOperator }}</span>
          <select [(ngModel)]="c.sourceField" name="sf{{i}}">
            <option value="">—</option>
            <option *ngFor="let f of meta.sourceFields" [value]="f">{{ f }}</option>
          </select>
          <select [(ngModel)]="c.operator" name="op{{i}}">
            <option *ngFor="let o of meta.operators" [value]="o">{{ o }}</option>
          </select>
          <input [(ngModel)]="c.sourceValue" name="sv{{i}}"
            placeholder="valor"
            [disabled]="c.operator === 'está vazio' || c.operator === 'não está vazio'">
          <button type="button" class="danger" (click)="removeCondition(i)"
            [disabled]="editing.conditions.length === 1">×</button>
        </div>
        <button type="button" class="ghost" (click)="addCondition()">+ adicionar condição</button>
      </fieldset>

      <div class="row then">
        <label>Então campo
          <select [(ngModel)]="editing.targetField">
            <option value="">—</option>
            <option *ngFor="let f of meta.targetFields" [value]="f">{{ f }}</option>
          </select>
        </label>
        <label>Recebe valor
          <input [(ngModel)]="editing.targetValue" placeholder="ex: 100% Algodão">
        </label>
      </div>

      <div class="actions">
        <button (click)="save()" [disabled]="!isValid()">
          {{ editing.id ? 'Salvar alterações' : 'Adicionar regra' }}
        </button>
        <button class="ghost" (click)="reset()" *ngIf="editing.id">Cancelar</button>
      </div>
    </section>

    <table *ngIf="rules.length; else empty">
      <thead>
        <tr>
          <th>#</th><th>Nome</th><th>Condições</th><th>Ação</th>
          <th>Prio</th><th>Ativa</th><th></th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let r of rules" [class.off]="!r.enabled">
          <td>{{ r.id }}</td>
          <td>{{ r.name }}</td>
          <td>
            <code *ngFor="let c of r.conditions; let i = index">
              <span *ngIf="i > 0" class="combiner"> {{ r.logicalOperator }} </span>
              {{ c.sourceField }} {{ c.operator }} "{{ c.sourceValue }}"
            </code>
          </td>
          <td>
            <code>{{ r.targetField }} = "{{ r.targetValue }}"</code>
          </td>
          <td>{{ r.priority }}</td>
          <td>{{ r.enabled ? '✓' : '—' }}</td>
          <td>
            <button (click)="edit(r)">editar</button>
            <button class="danger" (click)="remove(r.id)">×</button>
          </td>
        </tr>
      </tbody>
    </table>
    <ng-template #empty><p>Nenhuma regra cadastrada.</p></ng-template>
  `,
  styles: [`
    .hint { color:#555; }
    code { background:#f0f2f5; padding:2px 4px; border-radius:3px; font-size:12px;
      margin-right:2px; display:inline-block; }
    .combiner { color:#888; font-weight:600; background:transparent; padding:0; }
    .card { background:#fff; border:1px solid #e2e6ea; border-radius:8px; padding:16px; margin-bottom:16px; }
    .card h3 { margin:0 0 12px 0; }
    .row { display:grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap:12px; margin-bottom:8px; align-items:end; }
    .row.then { grid-template-columns: 1fr 2fr; }
    fieldset { border:1px solid #d4dae0; border-radius:6px; padding:10px 12px; margin:12px 0; }
    fieldset legend { padding:0 6px; color:#555; font-size:13px; }
    .cond { display:grid; grid-template-columns: 56px 1fr 1fr 1fr 32px; gap:8px;
      align-items:center; margin-bottom:8px; }
    .cond .lead { font-size:13px; color:#555; font-weight:600; text-align:right; }
    label { display:block; font-size:13px; color:#444; }
    label.check { display:flex; align-items:center; gap:6px; padding-top:18px; }
    input, select { display:block; width:100%; padding:7px; box-sizing:border-box;
      border:1px solid #ccc; border-radius:4px; margin-top:4px; font-size:14px; }
    .cond input, .cond select { margin-top:0; }
    .actions { display:flex; gap:8px; }
    button { padding:7px 14px; border:0; background:#1f3a5f; color:#fff;
      border-radius:4px; cursor:pointer; font-size:13px; margin-right:4px; }
    button:disabled { opacity:.5; cursor:not-allowed; }
    button.ghost { background:#eee; color:#333; }
    button.danger { background:#c0392b; padding:2px 8px; }
    table { width:100%; border-collapse:collapse; background:#fff;
      border:1px solid #e2e6ea; border-radius:8px; overflow:hidden; }
    th, td { padding:8px 10px; border-bottom:1px solid #eee; text-align:left;
      font-size:13px; vertical-align:top; }
    th { background:#f6f8fa; }
    tr.off { color:#aaa; }
  `],
})
export class RegrasComponent implements OnInit {
  private api = inject(ApiService);
  rules: RuleDefinition[] = [];
  meta: Meta | null = null;
  editing: RuleDefinition = blank();

  ngOnInit() {
    this.api.meta().subscribe(m => this.meta = m);
    this.reload();
  }

  reload() { this.api.listRules().subscribe(rs => this.rules = rs); }

  addCondition() {
    this.editing.conditions.push({ sourceField: '', operator: 'igual a', sourceValue: '' });
  }
  removeCondition(i: number) {
    this.editing.conditions.splice(i, 1);
  }

  isValid(): boolean {
    const e = this.editing;
    if (!e.name || !e.targetField || !e.targetValue) return false;
    if (e.conditions.length === 0) return false;
    return e.conditions.every(c => {
      if (!c.sourceField) return false;
      const valueRequired = !['está vazio', 'não está vazio'].includes(c.operator);
      return valueRequired ? !!c.sourceValue : true;
    });
  }

  edit(r: RuleDefinition) {
    this.editing = {
      ...r,
      conditions: r.conditions.map(c => ({ ...c })),
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save() {
    const done = () => { this.reset(); this.reload(); };
    if (this.editing.id) {
      this.api.updateRule(this.editing).subscribe(done);
    } else {
      this.api.createRule(this.editing).subscribe(done);
    }
  }

  remove(id: number) {
    this.api.deleteRule(id).subscribe(() => this.reload());
  }

  reset() { this.editing = blank(); }
}

function blank(): RuleDefinition {
  return {
    id: 0, name: '',
    logicalOperator: 'E',
    conditions: [{ sourceField: '', operator: 'igual a', sourceValue: '' }],
    targetField: '', targetValue: '',
    enabled: true, priority: 10,
  };
}
