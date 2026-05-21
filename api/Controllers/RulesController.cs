using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RulesEngineApi.Data;
using RulesEngineApi.Models;

namespace RulesEngineApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RulesController : ControllerBase
{
    private readonly AppDbContext _db;
    public RulesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IEnumerable<RuleDefinition>> List() =>
        await _db.Rules
            .Include(r => r.Conditions)
            .OrderBy(r => r.Priority).ThenBy(r => r.Id)
            .ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RuleDefinition>> Get(int id)
    {
        var r = await _db.Rules
            .Include(x => x.Conditions)
            .FirstOrDefaultAsync(x => x.Id == id);
        return r is null ? NotFound() : r;
    }

    [HttpPost]
    public async Task<ActionResult<RuleDefinition>> Create(RuleDefinition rule)
    {
        rule.Id = 0;
        foreach (var c in rule.Conditions) c.Id = 0;
        _db.Rules.Add(rule);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = rule.Id }, rule);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, RuleDefinition rule)
    {
        if (id != rule.Id) return BadRequest("id mismatch");

        var existing = await _db.Rules
            .Include(r => r.Conditions)
            .FirstOrDefaultAsync(r => r.Id == id);
        if (existing is null) return NotFound();

        existing.Name = rule.Name;
        existing.LogicalOperator = rule.LogicalOperator;
        existing.TargetField = rule.TargetField;
        existing.TargetValue = rule.TargetValue;
        existing.Enabled = rule.Enabled;
        existing.Priority = rule.Priority;

        // replace conditions: simpler than reconciling deltas
        _db.RuleConditions.RemoveRange(existing.Conditions);
        existing.Conditions = rule.Conditions.Select(c => new RuleCondition
        {
            SourceField = c.SourceField,
            Operator = c.Operator,
            SourceValue = c.SourceValue,
        }).ToList();

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var r = await _db.Rules.FindAsync(id);
        if (r is null) return NotFound();
        _db.Rules.Remove(r);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("/api/meta")]
    public object Meta() => new
    {
        sourceFields = new[] { "Categoria", "Tecido", "Cor", "Composicao", "TemperaturaLavagem", "LinhaProducao" },
        targetFields = new[] { "Composicao", "TemperaturaLavagem", "LinhaProducao" },
        operators = new[] { "igual a", "diferente de", "contém", "começa com", "está vazio", "não está vazio" },
        logicalOperators = new[] { "E", "OU" },
    };
}
