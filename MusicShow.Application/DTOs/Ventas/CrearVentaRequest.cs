using System.ComponentModel.DataAnnotations;

namespace MusicShow.Application.DTOs.Ventas;

public class CrearVentaRequest
{
    public int TipoDocumentoCliente { get; set; } = 99; // 99 = Consumidor Final, 80 = CUIT, 96 = DNI

    [MaxLength(20, ErrorMessage = "El número de documento no puede superar los 20 caracteres.")]
    public string NumeroDocumentoCliente { get; set; } = "0";

    [MaxLength(150, ErrorMessage = "El nombre del cliente no puede superar los 150 caracteres.")]
    public string NombreCliente { get; set; } = "Consumidor Final";

    [Required(ErrorMessage = "La venta debe contener al menos un producto.")]
    [MinLength(1, ErrorMessage = "La venta debe contener al menos un producto.")]
    public List<ItemVentaRequest> Items { get; set; } = new();
}

public class ItemVentaRequest
{
    public int? InstrumentoId { get; set; }

    [MaxLength(200, ErrorMessage = "La descripción manual no puede superar los 200 caracteres.")]
    public string? DescripcionManual { get; set; }

    public decimal? PrecioUnitarioManual { get; set; }

    [Range(1, 1000, ErrorMessage = "La cantidad debe ser entre 1 y 1000.")]
    public int Cantidad { get; set; }
}