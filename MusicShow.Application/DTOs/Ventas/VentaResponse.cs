namespace MusicShow.Application.DTOs.Ventas;

public class VentaResponse
{
    public int Id { get; set; }
    public DateTime Fecha { get; set; }
    public string NombreCliente { get; set; } = string.Empty;
    public string NumeroDocumentoCliente { get; set; } = string.Empty;
    public decimal Total { get; set; }
    public string Estado { get; set; } = string.Empty;
    public int PuntoVenta { get; set; }
    public int TipoComprobante { get; set; }
    public int? NumeroComprobante { get; set; }
    public string? Cae { get; set; }
    public DateTime? VencimientoCae { get; set; }
    public string? MensajeErrorArca { get; set; }
    public List<DetalleVentaResponse> Detalles { get; set; } = new();
}

public class DetalleVentaResponse
{
    public int? InstrumentoId { get; set; }
    public string NombreProducto { get; set; } = string.Empty;
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }
}