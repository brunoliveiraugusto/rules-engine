using Microsoft.AspNetCore.Mvc;
using RulesEngineApi.Models;
using RulesEngineApi.Services;

namespace RulesEngineApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EvaluateController : ControllerBase
{
    private readonly RuleEvaluator _evaluator;
    public EvaluateController(RuleEvaluator evaluator) => _evaluator = evaluator;

    [HttpPost]
    public Task<EvaluateResponse> Post([FromBody] FichaInput input) =>
        _evaluator.EvaluateAsync(input);
}
