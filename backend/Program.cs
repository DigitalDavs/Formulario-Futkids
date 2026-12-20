using Backend.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Render indica el puerto con la variable PORT. En Docker Compose se usa el 8080.
var puerto = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(puerto))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{puerto}");
}

// Conexión a PostgreSQL:
//   - En Render llega en DATABASE_URL (formato postgresql://usuario:clave@host:puerto/base).
//   - En Docker Compose y en tu Mac se usa ConnectionStrings:Default.
var cadena = ConvertirDatabaseUrl(Environment.GetEnvironmentVariable("DATABASE_URL"))
             ?? builder.Configuration.GetConnectionString("Default")
             ?? throw new InvalidOperationException("Falta la conexión a la base de datos.");

builder.Services.AddDbContext<AppDbContext>(opciones => opciones.UseNpgsql(cadena));
builder.Services.AddControllers();

// Permite llamar al back desde otras direcciones (útil para pruebas).
builder.Services.AddCors(opciones =>
    opciones.AddDefaultPolicy(politica => politica.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

// Crea la tabla "persons" si todavía no existe. Reintenta mientras la base de datos termina de encender.
using (var alcance = app.Services.CreateScope())
{
    var db = alcance.ServiceProvider.GetRequiredService<AppDbContext>();
    for (var intento = 1; ; intento++)
    {
        try
        {
            db.Database.EnsureCreated();
            break;
        }
        catch (Exception error) when (intento < 10)
        {
            app.Logger.LogWarning("La base de datos aún no responde (intento {Intento}): {Mensaje}", intento, error.Message);
            Thread.Sleep(3000);
        }
    }
}

app.UseCors();
app.MapControllers();

// Para que Render sepa que el back está vivo.
app.MapGet("/api/health", () => Results.Ok(new { estado = "ok" }));

app.Run();

static string? ConvertirDatabaseUrl(string? url)
{
    if (string.IsNullOrWhiteSpace(url)) return null;

    var uri = new Uri(url);
    var usuarioClave = uri.UserInfo.Split(':', 2);
    var puertoDb = uri.Port > 0 ? uri.Port : 5432;

    return $"Host={uri.Host};Port={puertoDb};Database={uri.AbsolutePath.TrimStart('/')};" +
           $"Username={Uri.UnescapeDataString(usuarioClave[0])};" +
           $"Password={Uri.UnescapeDataString(usuarioClave.Length > 1 ? usuarioClave[1] : "")};" +
           "SSL Mode=Prefer";
}
