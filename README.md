# Rules Engine — Mock de Auto-Preenchimento de Ficha Técnica

Prova de conceito para validar a aplicabilidade da biblioteca
[`RulesEngine`](https://github.com/microsoft/RulesEngine) (Microsoft) no problema
de preenchimento automático de campos de ficha técnica baseado em regras
configuráveis pelo usuário.

## Estrutura

```
rules-engine/
  api/   # ASP.NET Core 8 + RulesEngine + EF Core SQLite
  web/   # Angular 18 (standalone, lazy routes)
```

### Backend (`api/`)
- `Models/RuleDefinition.cs` — regra com **lista de `Conditions`** combinadas por `LogicalOperator` (`AND`/`OR`) ⇒ `TargetField = TargetValue`
- `Models/RuleCondition.cs` — `SourceField <op> SourceValue` (uma das N condições de uma regra)
- `Models/FichaTecnica.cs` — entidade persistida
- `Models/FichaInput.cs` — DTO usado como `input1` pela RulesEngine
- `Services/RuleEvaluator.cs` — monta `Workflow` dinâmico, combinando condições com `&&`/`||` em uma única expressão por regra
- `Controllers/` — `RulesController`, `FichasController`, `EvaluateController`, mais `GET /api/meta` (campos/operadores)
- `Program.cs` — CORS, detecção de schema legado (drop+recreate), `EnsureCreated()` e seed inicial com regras simples + encadeadas (AND e OR)

### Frontend (`web/`)
- `/ficha` — preenche origem, clica **Avaliar regras**, vê derivados sugeridos (com destaque amarelo), pode sobrescrever e salvar
- `/fichas` — lista de fichas salvas
- `/regras` — CRUD com dropdowns guiados (campo, operador, valor)

## Como rodar

### 1. Backend

```pwsh
cd api
dotnet run
```

A API sobe em `http://localhost:5293`. Na primeira execução cria `rules.db`
(SQLite) e popula com 6 regras de exemplo. Swagger em `http://localhost:5293/swagger`.

### 2. Frontend

```pwsh
cd web
npm start
```

Abre em `http://localhost:4200`.

## Como o motor é alimentado

Cada regra do banco é convertida em uma `Rule` do RulesEngine assim:

```
Expression   = (cond1) <&&|||> (cond2) <&&|||> ...   // de acordo com LogicalOperator
condN        = input1.<SourceField> <op> "<SourceValue>"
SuccessEvent = "<TargetField>=<TargetValue>"
```

No `EvaluateController`, `RuleEvaluator` busca todas as regras ativas (ordenadas
por `Priority` asc), monta um único `Workflow` em memória e chama
`ExecuteAllRulesAsync`. Para cada regra que dá sucesso, parseia o
`SuccessEvent` em par `campo=valor` e devolve um dicionário de sugestões + a
lista de regras aplicadas. Regras de maior `Priority` (número maior) que
atingirem o mesmo `TargetField` sobrescrevem as anteriores.

## Operadores suportados

`==`, `!=`, `contains`, `startsWith`, `isEmpty`, `isNotEmpty`.

## Exemplo de fluxo (já populado pelo seed)

1. Em **/ficha**, escolha Categoria = `Camiseta` e Tecido = `Algodão`.
2. Clique em **Avaliar regras**.
3. Os três campos derivados são preenchidos automaticamente:
   - Composição = `100% Algodão`
   - Temperatura = `30°C`
   - Linha de produção = `Malharia`
4. Você pode sobrescrever qualquer um e clicar **Salvar ficha**.
5. Em **/regras** você pode alterar uma regra (ex.: mudar temperatura do
   Algodão para `40°C`) e ver o efeito imediato no próximo *Avaliar*.

## Regras encadeadas

Cada regra tem **uma ou mais condições** combinadas pelo `LogicalOperator` (`AND` ou `OR`).
Exemplos no seed:

- `Categoria == "Calça" AND Tecido == "Jeans"` ⇒ `LinhaProducao = "Jeanswear"`
- `Categoria == "Calça" AND Tecido == "Jeans"` ⇒ `Composicao = "98% Algodão, 2% Elastano"`
- `Categoria == "Vestido" OR Categoria == "Jaqueta"` ⇒ `LinhaProducao = "Confecção Pesada"`

Para uma regra com N condições e operador comum, isso é suficiente. Para
combinações mais ricas (`A AND (B OR C)`), o caminho é cadastrar como duas regras
de mesma ação ou evoluir o schema para suportar grupos aninhados — a `RulesEngine`
aceita `Rules` aninhados nativamente.

## Limitações conscientes deste mock

- Sem autenticação/autorização.
- `SourceValue` é interpolado direto na expressão (sem escape) — não usar em produção.
- Uma regra tem um único operador lógico para todas as suas condições (sem aninhamento).
- `EnsureCreated()` sem migrations — schema legado é detectado e o `rules.db` é recriado automaticamente; para um reset manual, apague o arquivo.
