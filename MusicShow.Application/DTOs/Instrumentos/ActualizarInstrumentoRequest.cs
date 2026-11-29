using System.ComponentModel.DataAnnotations;

namespace MusicShow.Application.DTOs.Instrumentos;

/// <summary>
/// DTO de entrada para actualizar los datos generales de un instrumento.
/// </summary>
public class ActualizarInstrumentoRequest
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [MaxLength(200, ErrorMessage = "El nombre no puede superar los 200 caracteres.")]
    public string Nombre { get; set; } = string.Empty;

    [Required(ErrorMessage = "La marca es obligatoria.")]
    [MaxLength(100, ErrorMessage = "La marca no puede superar los 100 caracteres.")]
    public string Marca { get; set; } = string.Empty;

    [Required(ErrorMessage = "La categoría es obligatoria.")]
    [MaxLength(100, ErrorMessage = "La categoría no puede superar los 100 caracteres.")]
    public string Categoria { get; set; } = string.Empty;

    [Range(0.01, 999999999, ErrorMessage = "El precio debe ser mayor a 0 y menor a 999.999.999.")]
    public decimal Precio { get; set; }

    [MaxLength(10)]
    public string? EmojiIcon { get; set; }

    [MaxLength(500, ErrorMessage = "La URL de la imagen es demasiado larga.")]
    [RegularExpression(@"^https?:\/\/.+", ErrorMessage = "La URL de la imagen debe comenzar con http:// o https://")]
    public string? UrlImagen { get; set; }
}