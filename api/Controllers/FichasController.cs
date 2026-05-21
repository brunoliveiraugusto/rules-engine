using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RulesEngineApi.Data;
using RulesEngineApi.Models;

namespace RulesEngineApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FichasController : ControllerBase
{
    private readonly AppDbContext _db;
    public FichasController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IEnumerable<FichaTecnica>> List() =>
        await _db.Fichas.OrderByDescending(f => f.Id).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<FichaTecnica>> Get(int id)
    {
        var f = await _db.Fichas.FindAsync(id);
        return f is null ? NotFound() : f;
    }

    [HttpPost]
    public async Task<ActionResult<FichaTecnica>> Create(FichaTecnica ficha)
    {
        ficha.Id = 0;
        ficha.CriadoEm = DateTime.UtcNow;
        _db.Fichas.Add(ficha);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = ficha.Id }, ficha);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, FichaTecnica ficha)
    {
        if (id != ficha.Id) return BadRequest("id mismatch");
        var exists = await _db.Fichas.AnyAsync(f => f.Id == id);
        if (!exists) return NotFound();
        _db.Entry(ficha).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var f = await _db.Fichas.FindAsync(id);
        if (f is null) return NotFound();
        _db.Fichas.Remove(f);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
