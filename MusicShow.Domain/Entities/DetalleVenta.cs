namespace MusicShow.Domain.Entities;

public class DetalleVenta
{
    public int Id { get; set; }
    public int VentaId { get; set; }

    public int? InstrumentoId { get; set; }

    public string NombreProducto { get; set; } = string.Empty;
    public int Cantidad { get; set; }
    public decimal PrecioUnitario { get; set; }
    public decimal Subtotal { get; set; }

    // Constructor requerido por EF Core
    private DetalleVenta() { }

    public DetalleVenta(int? instrumentoId, string nombreProducto, int cantidad, decimal precioUnitario)
    {
        InstrumentoId = instrumentoId;
        NombreProducto = nombreProducto;
        Cantidad = cantidad;
        PrecioUnitario = precioUnitario;
        Subtotal = cantidad * precioUnitario;
    }
}