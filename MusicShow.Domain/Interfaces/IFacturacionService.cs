using MusicShow.Domain.Entities;

namespace MusicShow.Domain.Interfaces;

public record ResultadoFacturacion(
    bool Exitoso,
    int NumeroComprobante,
    string? Cae,
    DateTime? VencimientoCae,
    string? MensajeError
);

public interface IFacturacionService
{
    Task<ResultadoFacturacion> EmitirComprobanteAsync(Venta venta);
}