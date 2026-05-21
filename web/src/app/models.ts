export interface RuleCondition {
  id?: number;
  sourceField: string;
  operator: string;
  sourceValue: string;
}

export interface RuleDefinition {
  id: number;
  name: string;
  logicalOperator: string;          // "AND" | "OR"
  conditions: RuleCondition[];
  targetField: string;
  targetValue: string;
  enabled: boolean;
  priority: number;
}

export interface FichaTecnica {
  id: number;
  codigo: string;
  categoria: string;
  tecido: string;
  cor: string;
  composicao: string;
  temperaturaLavagem: string;
  linhaProducao: string;
  criadoEm?: string;
}

export interface FichaInput {
  categoria: string;
  tecido: string;
  cor: string;
  composicao: string;
  temperaturaLavagem: string;
  linhaProducao: string;
}

export interface EvaluateResponse {
  suggestions: { [field: string]: string };
  matchedRules: string[];
}

export interface Meta {
  sourceFields: string[];
  targetFields: string[];
  operators: string[];
  logicalOperators: string[];
}
