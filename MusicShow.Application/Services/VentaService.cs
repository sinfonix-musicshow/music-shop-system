using MusicShow.Application.DTOs.Ventas;
using MusicShow.Application.Interfaces;
using MusicShow.Domain.Entities;
using MusicShow.Domain.Exceptions;
using MusicShow.Domain.Interfaces;

namespace MusicShow.Application.Services;

public class VentaService : IVentaService
{
    private readonly IVentaRepository _ventaRepo;
    private readonly IInstrumentoRepository _instrumentoRepo;
    private readonly IFacturacionService _facturacionService;

    public VentaService(
        IVentaRepository ventaRepo,
        IInstrumentoRepository instrumentoRepo,
        IFacturacionService facturacionService)
    {
        _ventaRepo = ventaRepo;
        _instrumentoRepo = instrumentoRepo;
        _facturacionService = facturacionService;
    }

    public async Task<IEnumerable<VentaResponse>> ObtenerTodasAsync()
    {
        var ventas = await _ventaRepo.ObtenerTodasAsync();
        return ventas.Select(MapToResponse);
    }

    public async Task<VentaResponse?> ObtenerPorIdAsync(int id)
    {
        var venta = await _ventaRepo.ObtenerPorIdAsync(id);
        return venta is null ? null : MapToResponse(venta);
    }

    public async Task<VentaResponse> RegistrarVentaAsync(CrearVentaRequest request)
    {
        // Punto de venta 1, TipoComprobante 11 (Factura C - Monotributo)
        var venta = new Venta(
            puntoVenta: 1,
            tipoComprobante: 11,
            tipoDocCliente: request.TipoDocumentoCliente,
            nroDocCliente: request.NumeroDocumentoCliente,
            nombreCliente: request.NombreCliente);

        foreach (var item in request.Items)
        {
            if (item.InstrumentoId.HasValue && item.InstrumentoId.Value > 0)
            {
                var instrumento = await _instrumentoRepo.ObtenerPorIdAsync(item.InstrumentoId.Value);
                if (instrumento is null || !instrumento.Activo)
                    throw new DomainException($"El instrumento con Id {item.InstrumentoId.Value} no existe o está inactivo.");

                venta.AgregarItem(instrumento, item.Cantidad, item.PrecioUnitarioManual);
            }
            else
            {
                venta.AgregarItemManual(
                    item.DescripcionManual ?? string.Empty,
                    item.PrecioUnitarioManual ?? 0,
                    item.Cantidad);
            }
        }

        // 1. Persistencia segura: guardamos la venta y el descuento de stock antes de llamar a ARCA
        await _ventaRepo.AgregarAsync(venta);
        await _ventaRepo.GuardarCambiosAsync();

        // 2. Llamada desacoplada a ARCA (o al Simulador)
        var resultadoFiscal = await _facturacionService.EmitirComprobanteAsync(venta);

        if (resultadoFiscal.Exitoso)
        {
            venta.RegistrarFacturacionExitosa(
                (int)resultadoFiscal.NumeroComprobante,
                resultadoFiscal.Cae!,
                resultadoFiscal.VencimientoCae!.Value);
        }
        else
        {
            venta.RegistrarErrorFacturacion(resultadoFiscal.MensajeError ?? "Error al comunicarse con ARCA.");
        }

        await _ventaRepo.GuardarCambiosAsync();

        return MapToResponse(venta);
    }

    private static VentaResponse MapToResponse(Venta v) => new()
    {
        Id = v.Id,
        Fecha = v.Fecha,
        NombreCliente = v.NombreCliente,
        NumeroDocumentoCliente = v.NumeroDocumentoCliente,
        Total = v.Total,
        Estado = v.Estado.ToString(),
        PuntoVenta = v.PuntoVenta,
        TipoComprobante = v.TipoComprobante,
        NumeroComprobante = v.NumeroComprobante,
        Cae = v.Cae,
        VencimientoCae = v.VencimientoCae,
        MensajeErrorArca = v.MensajeErrorArca,
        Detalles = v.Detalles.Select(d => new DetalleVentaResponse
        {
            InstrumentoId = d.InstrumentoId,
            NombreProducto = d.NombreProducto,
            Cantidad = d.Cantidad,
            PrecioUnitario = d.PrecioUnitario,
            Subtotal = d.Subtotal
        }).ToList()
    };
}