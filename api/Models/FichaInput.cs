namespace RulesEngineApi.Models;

// Shape passed to RulesEngine as input1. Properties must be fixed/public for
// the Lambda expression compiler used by RulesEngine.
public class FichaInput
{
    public string Categoria { get; set; } = "";
    public string Tecido { get; set; } = "";
    public string Cor { get; set; } = "";
    public string Composicao { get; set; } = "";
    public string TemperaturaLavagem { get; set; } = "";
    public string LinhaProducao { get; set; } = "";
}

public class EvaluateResponse
{
    public Dictionary<string, string> Suggestions { get; set; } = new();
    public List<string> MatchedRules { get; set; } = new();
}
