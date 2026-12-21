using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

// API del formulario:
//   POST /api/persons  -> guarda una inscripción
//   GET  /api/persons  -> lista las inscripciones (la más reciente primero)
//   PUT  /api/persons/5 -> actualiza los datos de una inscripción
//   DELETE /api/persons/5 -> borra una inscripción
[ApiController]
[Route("api/persons")]
public class PersonController : ControllerBase
{
    private readonly AppDbContext _db;

    public PersonController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Person>>> GetAll()
    {
        var personas = await _db.Persons
            .OrderByDescending(p => p.FechaRegistro)
            .ToListAsync();
        return Ok(personas);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Person>> GetById(int id)
    {
        var persona = await _db.Persons.FindAsync(id);
        return persona is null ? NotFound() : Ok(persona);
    }

    [HttpPost]
    public async Task<ActionResult<Person>> Create(Person datos)
    {
        // [ApiController] ya rechaza con error 400 si algún dato no cumple las reglas del modelo.
        var persona = new Person
        {
            Nombre = datos.Nombre.Trim(),
            Edad = datos.Edad,
            Telefono = datos.Telefono.Trim(),
            Equipo = datos.Equipo.Trim(),
            Sexo = datos.Sexo,
            FechaRegistro = DateTime.UtcNow
        };

        _db.Persons.Add(persona);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = persona.Id }, persona);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<Person>> Update(int id, Person datos)
    {
        // Solo cambian los 5 datos del formulario; el id y la fecha de inscripción se conservan.
        var persona = await _db.Persons.FindAsync(id);
        if (persona is null) return NotFound();

        persona.Nombre = datos.Nombre.Trim();
        persona.Edad = datos.Edad;
        persona.Telefono = datos.Telefono.Trim();
        persona.Equipo = datos.Equipo.Trim();
        persona.Sexo = datos.Sexo;

        await _db.SaveChangesAsync();
        return Ok(persona);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var persona = await _db.Persons.FindAsync(id);
        if (persona is null) return NotFound();

        _db.Persons.Remove(persona);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
