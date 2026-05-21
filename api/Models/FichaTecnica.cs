namespace RulesEngineApi.Models;

public class FichaTecnica
{
    public int Id { get; set; }
    public string Codigo { get; set; } = "";

    // source fields (user fills these)
    public string Categoria { get; set; } = "";
    public string Tecido { get; set; } = "";
    public string Cor { get; set; } = "";

    // target fields (filled by rules, but user can override)
    public string Composicao { get; set; } = "";
    public string TemperaturaLavagem { get; set; } = "";
    public string LinhaProducao { get; set; } = "";

    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
