using MusicShow.Domain.Exceptions;

namespace MusicShow.Domain.Entities;

public class Venta
{
    public int Id { get; set; }
    public DateTime Fecha { get; set; } = DateTime.UtcNow;

    public int PuntoVenta { get; set; }
    public int TipoComprobante { get; set; }

    public int TipoDocumentoCliente { get; set; }
    public string NumeroDocumentoCliente { get; set; } = "0";
    public string NombreCliente { get; set; } = "Consumidor Final";

    public decimal Total { get; private set; }
    public EstadoVenta Estado { get; private set; } = EstadoVenta.Pendiente;

    public int? NumeroComprobante { get; private set; }
    public string? Cae { get; private set; }
    public DateTime? VencimientoCae { get; private set; }
    public string? MensajeErrorArca { get; private set; }

    private readonly List<DetalleVenta> _detalles = new();
    public IReadOnlyCollection<DetalleVenta> Detalles => _detalles.AsReadOnly();

    // Constructor requerido por EF Core
    private Venta() { }

    public Venta(
        int puntoVenta,
        int tipoComprobante,
        int tipoDocCliente,
        string nroDocCliente,
        string nombreCliente)
    {
        PuntoVenta = puntoVenta;
        TipoComprobante = tipoComprobante;
        TipoDocumentoCliente = tipoDocCliente;
        NumeroDocumentoCliente = string.IsNullOrWhiteSpace(nroDocCliente) ? "0" : nroDocCliente.Trim();
        NombreCliente = string.IsNullOrWhiteSpace(nombreCliente) ? "Consumidor Final" : nombreCliente.Trim();
        Fecha = DateTime.UtcNow;
        Estado = EstadoVenta.Pendiente;
    }

    public void AgregarItem(Instrumento instrumento, int cantidad, decimal? precioOverride = null)
    {
        if (cantidad <= 0)
            throw new DomainException("La cantidad debe ser mayor a cero.");

        // Descuenta solo el stock disponible sin bloquear si estaba en 0
        var cantidadADescontar = Math.Min(instrumento.Stock, cantidad);
        if (cantidadADescontar > 0)
        {
            instrumento.AjustarStock(-cantidadADescontar);
        }

        var precioFinal = (precioOverride.HasValue && precioOverride.Value > 0)
            ? precioOverride.Value
            : instrumento.Precio;

        var nombreCompleto = $"{instrumento.Marca} {instrumento.Nombre}".Trim();
        var detalle = new DetalleVenta(instrumento.Id, nombreCompleto, cantidad, precioFinal);

        _detalles.Add(detalle);
        Total += detalle.Subtotal;
    }

    public void AgregarItemManual(string descripcion, decimal precioUnitario, int cantidad)
    {
        if (string.IsNullOrWhiteSpace(descripcion))
            throw new DomainException("La descripción del ítem manual es obligatoria.");

        if (precioUnitario <= 0)
            throw new DomainException("El precio unitario del ítem manual debe ser mayor a cero.");

        if (cantidad <= 0)
            throw new DomainException("La cantidad debe ser mayor a cero.");

        var detalle = new DetalleVenta(null, descripcion.Trim(), cantidad, precioUnitario);

        _detalles.Add(detalle);
        Total += detalle.Subtotal;
    }

    public void RegistrarFacturacionExitosa(int numeroComprobante, string cae, DateTime vencimientoCae)
    {
        NumeroComprobante = numeroComprobante;
        Cae = cae;
        VencimientoCae = vencimientoCae;
        Estado = EstadoVenta.Facturada;
        MensajeErrorArca = null;
    }

    public void RegistrarErrorFacturacion(string mensajeError)
    {
        Estado = EstadoVenta.ErrorFacturacion;
        MensajeErrorArca = mensajeError;
    }
}

public enum EstadoVenta
{
    Pendiente = 0,
    Facturada = 1,
    ErrorFacturacion = 2
}