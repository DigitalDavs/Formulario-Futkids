using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

// Conexión con la base de datos PostgreSQL.
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Person> Persons => Set<Person>();
}
