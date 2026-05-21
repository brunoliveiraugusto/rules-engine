using Microsoft.EntityFrameworkCore;
using RulesEngine.Models;
using RulesEngineApi.Data;
using RulesEngineApi.Models;

namespace RulesEngineApi.Services;

public class RuleEvaluator
{
    private readonly AppDbContext _db;
    public RuleEvaluator(AppDbContext db) => _db = db;

    public async Task<EvaluateResponse> EvaluateAsync(FichaInput input)
    {
        var rules = await _db.Rules
            .Include(r => r.Conditions)
            .Where(r => r.Enabled)
            .OrderBy(r => r.Priority)
            .ToListAsync();

        if (rules.Count == 0)
            return new EvaluateResponse();

        var workflow = new Workflow
        {
            WorkflowName = "FichaAutoFill",
            Rules = rules
                .Where(r => r.Conditions.Count > 0)
                .Select(BuildRule)
                .ToList(),
        };

        if (!workflow.Rules.Any())
            return new EvaluateResponse();

        var engine = new RulesEngine.RulesEngine(new[] { workflow });
        var results = await engine.ExecuteAllRulesAsync("FichaAutoFill", input);

        var response = new EvaluateResponse();
        foreach (var r in results.Where(x => x.IsSuccess))
        {
            // SuccessEvent encodes "TargetField=TargetValue"
            var ev = r.Rule.SuccessEvent ?? "";
            var idx = ev.IndexOf('=');
            if (idx <= 0) continue;
            var field = ev[..idx];
            var value = ev[(idx + 1)..];
            // last-write-wins: rules ordered by Priority asc, so later rules
            // (higher priority number) override earlier ones for the same field
            response.Suggestions[field] = value;
            response.MatchedRules.Add(r.Rule.RuleName);
        }
        return response;
    }

    private static Rule BuildRule(RuleDefinition def)
    {
        var combiner = def.LogicalOperator?.Trim().ToUpperInvariant() == "OU" ? " || " : " && ";
        var expr = string.Join(
            combiner,
            def.Conditions.Select(c => "(" + BuildCondition(c) + ")"));

        return new Rule
        {
            RuleName = def.Name,
            Expression = expr,
            SuccessEvent = $"{def.TargetField}={def.TargetValue}",
        };
    }

    private static string BuildCondition(RuleCondition c)
    {
        // NB: mock — no escaping of quotes in SourceValue. OK for demo.
        var field = $"input1.{c.SourceField}";
        var val = $"\"{c.SourceValue}\"";
        return c.Operator switch
        {
            "igual a" => $"{field} == {val}",
            "diferente de" => $"{field} != {val}",
            "contém" => $"{field}.Contains({val})",
            "começa com" => $"{field}.StartsWith({val})",
            "está vazio" => $"string.IsNullOrEmpty({field})",
            "não está vazio" => $"!string.IsNullOrEmpty({field})",
            _ => "false",
        };
    }
}
