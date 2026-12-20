using Backend.Data;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

// API del formulario:
//   POST /api/persons  -> guarda una inscripción
//   GET  /api/persons  -> lista las inscripciones (la más reciente primero)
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
}
