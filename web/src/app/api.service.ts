import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RuleDefinition, FichaTecnica, FichaInput, EvaluateResponse, Meta,
} from './models';

const BASE = 'http://localhost:5293/api';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // meta
  meta(): Observable<Meta> {
    return this.http.get<Meta>(`${BASE}/meta`);
  }

  // rules
  listRules(): Observable<RuleDefinition[]> {
    return this.http.get<RuleDefinition[]>(`${BASE}/rules`);
  }
  createRule(r: Partial<RuleDefinition>): Observable<RuleDefinition> {
    return this.http.post<RuleDefinition>(`${BASE}/rules`, r);
  }
  updateRule(r: RuleDefinition): Observable<void> {
    return this.http.put<void>(`${BASE}/rules/${r.id}`, r);
  }
  deleteRule(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/rules/${id}`);
  }

  // evaluate
  evaluate(input: FichaInput): Observable<EvaluateResponse> {
    return this.http.post<EvaluateResponse>(`${BASE}/evaluate`, input);
  }

  // fichas
  listFichas(): Observable<FichaTecnica[]> {
    return this.http.get<FichaTecnica[]>(`${BASE}/fichas`);
  }
  createFicha(f: Partial<FichaTecnica>): Observable<FichaTecnica> {
    return this.http.post<FichaTecnica>(`${BASE}/fichas`, f);
  }
  deleteFicha(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/fichas/${id}`);
  }
}
