using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

// Una inscripción del formulario: los 5 datos + id y fecha automáticos.
[Table("persons")]
public class Person
{
    [Column("id")]
    public int Id { get; set; }

    [Column("nombre")]
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(80, MinimumLength = 3, ErrorMessage = "El nombre debe tener entre 3 y 80 letras.")]
    public string Nombre { get; set; } = string.Empty;

    [Column("edad")]
    [Range(3, 99, ErrorMessage = "La edad debe estar entre 3 y 99.")]
    public int Edad { get; set; }

    [Column("telefono")]
    [Required(ErrorMessage = "El teléfono es obligatorio.")]
    [RegularExpression(@"^\d{10}$", ErrorMessage = "El teléfono debe tener 10 números.")]
    public string Telefono { get; set; } = string.Empty;

    [Column("equipo")]
    [Required(ErrorMessage = "El nombre del equipo es obligatorio.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "El equipo debe tener entre 2 y 80 letras.")]
    public string Equipo { get; set; } = string.Empty;

    [Column("sexo")]
    [Required(ErrorMessage = "El sexo es obligatorio.")]
    [RegularExpression("^(Masculino|Femenino)$", ErrorMessage = "El sexo debe ser Masculino o Femenino.")]
    public string Sexo { get; set; } = string.Empty;

    [Column("fecha_registro")]
    public DateTime FechaRegistro { get; set; }
}
