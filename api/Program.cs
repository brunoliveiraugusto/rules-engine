using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using RulesEngineApi.Data;
using RulesEngineApi.Models;
using RulesEngineApi.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.ReferenceHandler =
        System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var dbPath = Environment.GetEnvironmentVariable("RULES_DB_PATH") ?? "rules.db";
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlite($"Data Source={dbPath}"));

builder.Services.AddScoped<RuleEvaluator>();

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:4200")
    .AllowAnyHeader()
    .AllowAnyMethod()));

var app = builder.Build();

if (HasLegacySchema(dbPath))
{
    SqliteConnection.ClearAllPools();
    File.Delete(dbPath);
}
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    Seed(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.MapControllers();
app.Run();

// Detect a DB that is incompatible with the current code:
//   1) pre-chained-rules schema (Rules table with SourceField column directly), OR
//   2) data stored using the old symbolic operators ("==", "AND", ...) before
//      the friendly-term rename.
// Mock-only: caller drops the file so EnsureCreated rebuilds it. Real apps
// should use EF migrations + data backfill.
static bool HasLegacySchema(string dbPath)
{
    if (!File.Exists(dbPath)) return false;
    try
    {
        using var conn = new SqliteConnection($"Data Source={dbPath}");
        conn.Open();

        using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = "PRAGMA table_info(Rules)";
            using var reader = cmd.ExecuteReader();
            while (reader.Read())
            {
                if (reader.GetString(1) == "SourceField") return true;
            }
        }

        using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = "SELECT 1 FROM RuleConditions WHERE Operator = '==' LIMIT 1";
            using var reader = cmd.ExecuteReader();
            if (reader.Read()) return true;
        }

        using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = "SELECT 1 FROM Rules WHERE LogicalOperator IN ('AND','OR') LIMIT 1";
            using var reader = cmd.ExecuteReader();
            if (reader.Read()) return true;
        }

        return false;
    }
    catch { return false; }
}

static void Seed(AppDbContext db)
{
    if (db.Rules.Any()) return;
    db.Rules.AddRange(
        new RuleDefinition
        {
            Name = "Algodão → composição 100% algodão",
            LogicalOperator = "E",
            Conditions = { new() { SourceField = "Tecido", Operator = "igual a", SourceValue = "Algodão" } },
            TargetField = "Composicao", TargetValue = "100% Algodão",
            Priority = 10,
        },
        new RuleDefinition
        {
            Name = "Algodão → lavar a 30°C",
            LogicalOperator = "E",
            Conditions = { new() { SourceField = "Tecido", Operator = "igual a", SourceValue = "Algodão" } },
            TargetField = "TemperaturaLavagem", TargetValue = "30°C",
            Priority = 10,
        },
        new RuleDefinition
        {
            Name = "Poliéster → composição padrão",
            LogicalOperator = "E",
            Conditions = { new() { SourceField = "Tecido", Operator = "igual a", SourceValue = "Poliéster" } },
            TargetField = "Composicao", TargetValue = "100% Poliéster",
            Priority = 10,
        },
        new RuleDefinition
        {
            Name = "Camiseta → linha Malharia",
            LogicalOperator = "E",
            Conditions = { new() { SourceField = "Categoria", Operator = "igual a", SourceValue = "Camiseta" } },
            TargetField = "LinhaProducao", TargetValue = "Malharia",
            Priority = 20,
        },
        // chained: AND
        new RuleDefinition
        {
            Name = "Calça Jeans → linha Jeanswear (mais específica)",
            LogicalOperator = "E",
            Conditions =
            {
                new() { SourceField = "Categoria", Operator = "igual a", SourceValue = "Calça" },
                new() { SourceField = "Tecido",    Operator = "igual a", SourceValue = "Jeans" },
            },
            TargetField = "LinhaProducao", TargetValue = "Jeanswear",
            Priority = 30,
        },
        // chained: AND
        new RuleDefinition
        {
            Name = "Calça Jeans → composição 98% algodão / 2% elastano",
            LogicalOperator = "E",
            Conditions =
            {
                new() { SourceField = "Categoria", Operator = "igual a", SourceValue = "Calça" },
                new() { SourceField = "Tecido",    Operator = "igual a", SourceValue = "Jeans" },
            },
            TargetField = "Composicao", TargetValue = "98% Algodão, 2% Elastano",
            Priority = 30,
        },
        // chained: OR
        new RuleDefinition
        {
            Name = "Vestido OU Jaqueta → linha Confecção Pesada",
            LogicalOperator = "OU",
            Conditions =
            {
                new() { SourceField = "Categoria", Operator = "igual a", SourceValue = "Vestido" },
                new() { SourceField = "Categoria", Operator = "igual a", SourceValue = "Jaqueta" },
            },
            TargetField = "LinhaProducao", TargetValue = "Confecção Pesada",
            Priority = 20,
        }
    );
    db.SaveChanges();
}
