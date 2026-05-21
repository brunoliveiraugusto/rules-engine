using System.Text.Json.Serialization;

namespace RulesEngineApi.Models;

public class RuleDefinition
{
    public int Id { get; set; }
    public string Name { get; set; } = "";

    // "AND" | "OR" — combines the conditions
    public string LogicalOperator { get; set; } = "AND";

    public List<RuleCondition> Conditions { get; set; } = new();

    // when matched, set this target field to this value
    public string TargetField { get; set; } = "";
    public string TargetValue { get; set; } = "";

    public bool Enabled { get; set; } = true;
    public int Priority { get; set; } = 0;
}

public class RuleCondition
{
    public int Id { get; set; }

    public int RuleDefinitionId { get; set; }
    [JsonIgnore]
    public RuleDefinition? RuleDefinition { get; set; }

    public string SourceField { get; set; } = "";
    public string Operator { get; set; } = "==";
    public string SourceValue { get; set; } = "";
}
