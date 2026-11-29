namespace MusicShow.Domain.Entities;

public class DetalleVenta
{
    public int Id { get; private set; }
    public int VentaId { get; private set; }
    public int InstrumentoId { get; private set; }
    public string NombreProducto { get; private set; } = string.Empty;
    public int Cantidad { get; private set; }
    public decimal PrecioUnitario { get; private set; }
    public decimal Subtotal => Cantidad * PrecioUnitario;

    // Constructor requerido por EF Core
    private DetalleVenta() { }

    public DetalleVenta(int instrumentoId, string nombreProducto, int cantidad, decimal precioUnitario)
    {
        InstrumentoId = instrumentoId;
        NombreProducto = nombreProducto;
        Cantidad = cantidad;
        PrecioUnitario = precioUnitario;
    }
}