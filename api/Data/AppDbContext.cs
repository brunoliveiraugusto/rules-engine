using Microsoft.EntityFrameworkCore;
using RulesEngineApi.Models;

namespace RulesEngineApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<RuleDefinition> Rules => Set<RuleDefinition>();
    public DbSet<RuleCondition> RuleConditions => Set<RuleCondition>();
    public DbSet<FichaTecnica> Fichas => Set<FichaTecnica>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<RuleDefinition>()
            .HasMany(r => r.Conditions)
            .WithOne(c => c.RuleDefinition!)
            .HasForeignKey(c => c.RuleDefinitionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
