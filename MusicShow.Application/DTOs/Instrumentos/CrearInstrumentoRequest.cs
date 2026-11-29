using System.ComponentModel.DataAnnotations;

namespace MusicShow.Application.DTOs.Instrumentos;

/// <summary>
/// DTO de entrada para registrar un nuevo instrumento.
/// </summary>
public class CrearInstrumentoRequest
{
    [Required(ErrorMessage = "El código es obligatorio.")]
    [MaxLength(50, ErrorMessage = "El código no puede superar los 50 caracteres.")]
    [RegularExpression(@"^[a-zA-Z0-9\-_]+$", ErrorMessage = "El código solo puede contener letras, números, guiones y guiones bajos.")]
    public string Codigo { get; set; } = string.Empty;

    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [MaxLength(200, ErrorMessage = "El nombre no puede superar los 200 caracteres.")]
    public string Nombre { get; set; } = string.Empty;

    [Required(ErrorMessage = "La marca es obligatoria.")]
    [MaxLength(100, ErrorMessage = "La marca no puede superar los 100 caracteres.")]
    public string Marca { get; set; } = string.Empty;

    [Required(ErrorMessage = "La categoría es obligatoria.")]
    [MaxLength(100, ErrorMessage = "La categoría no puede superar los 100 caracteres.")]
    public string Categoria { get; set; } = string.Empty;

    [Range(0, 100000, ErrorMessage = "El stock inicial debe estar entre 0 y 100.000.")]
    public int Stock { get; set; } = 0;

    [Range(0.01, 999999999, ErrorMessage = "El precio debe ser mayor a 0 y menor a 999.999.999.")]
    public decimal Precio { get; set; }

    [MaxLength(10)]
    public string? EmojiIcon { get; set; }

    [MaxLength(500, ErrorMessage = "La URL de la imagen es demasiado larga.")]
    [RegularExpression(@"^https?:\/\/.+", ErrorMessage = "La URL de la imagen debe comenzar con http:// o https://")]
    public string? UrlImagen { get; set; }
}