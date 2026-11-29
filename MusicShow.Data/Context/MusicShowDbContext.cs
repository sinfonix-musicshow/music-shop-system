using MusicShow.Domain.Exceptions;

namespace MusicShow.Domain.Entities;

public enum EstadoVenta
{
    PendienteFacturacion = 1,
    Facturada = 2,
    ErrorFacturacion = 3
}

public class Venta
{
    public int Id { get; private set; }
    public DateTime Fecha { get; private set; }
    
    // Datos del cliente (por defecto Consumidor Final = Doc 99 / 0)
    public int TipoDocumentoCliente { get; private set; } = 99; 
    public string NumeroDocumentoCliente { get; private set; } = "0";
    public string NombreCliente { get; private set; } = "Consumidor Final";

    public decimal Total { get; private set; }
    public EstadoVenta Estado { get; private set; }

    // Datos devueltos por ARCA
    public int PuntoVenta { get; private set; }
    public int TipoComprobante { get; private set; } // Ej: 11 = Factura C, 6 = Factura B
    public int? NumeroComprobante { get; private set; }
    public string? Cae { get; private set; }
    public DateTime? VencimientoCae { get; private set; }
    public string? MensajeErrorArca { get; private set; }

    private readonly List<DetalleVenta> _detalles = new();
    public IReadOnlyCollection<DetalleVenta> Detalles => _detalles.AsReadOnly();

    private Venta() { }

    public Venta(int puntoVenta, int tipoComprobante, int tipoDocCliente = 99, 
                 string nroDocCliente = "0", string nombreCliente = "Consumidor Final")
    {
        if (puntoVenta <= 0) throw new DomainException("El punto de venta debe ser mayor a 0.");
        
        Fecha = DateTime.UtcNow;
        PuntoVenta = puntoVenta;
        TipoComprobante = tipoComprobante;
        TipoDocumentoCliente = tipoDocCliente;
        NumeroDocumentoCliente = string.IsNullOrWhiteSpace(nroDocCliente) ? "0" : nroDocCliente;
        NombreCliente = string.IsNullOrWhiteSpace(nombreCliente) ? "Consumidor Final" : nombreCliente;
        Estado = EstadoVenta.PendienteFacturacion;
    }

    public void AgregarItem(Instrumento instrumento, int cantidad)
    {
        if (cantidad <= 0)
            throw new DomainException("La cantidad vendida debe ser mayor a 0.");

        // Descuenta stock usando tu propia regla de dominio (lanza DomainException si no alcanza)
        instrumento.AjustarStock(-cantidad);

        var detalle = new DetalleVenta(instrumento.Id, instrumento.Nombre, cantidad, instrumento.Precio);
        _detalles.Add(detalle);
        Total = _detalles.Sum(d => d.Subtotal);
    }

    public void RegistrarFacturacionExitosa(int numeroComprobante, string cae, DateTime vencimientoCae)
    {
        if (string.IsNullOrWhiteSpace(cae))
            throw new DomainException("El CAE recibido de ARCA no puede estar vacío.");

        NumeroComprobante = numeroComprobante;
        Cae = cae;
        VencimientoCae = vencimientoCae;
        Estado = EstadoVenta.Facturada;
        MensajeErrorArca = null;
    }

    public void RegistrarErrorFacturacion(string error)
    {
        Estado = EstadoVenta.ErrorFacturacion;
        MensajeErrorArca = error;
    }
}

public class DetalleVenta
{
    public int Id { get; private set; }
    public int VentaId { get; private set; }
    public int InstrumentoId { get; private set; }
    public string NombreProducto { get; private set; } = string.Empty;
    public int Cantidad { get; private set; }
    public decimal PrecioUnitario { get; private set; }
    public decimal Subtotal => Cantidad * PrecioUnitario;

    private DetalleVenta() { }

    public DetalleVenta(int instrumentoId, string nombreProducto, int cantidad, decimal precioUnitario)
    {
        InstrumentoId = instrumentoId;
        NombreProducto = nombreProducto;
        Cantidad = cantidad;
        PrecioUnitario = precioUnitario;
    }
}