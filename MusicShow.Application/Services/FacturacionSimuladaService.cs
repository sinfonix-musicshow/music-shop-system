using MusicShow.Domain.Entities;
using MusicShow.Domain.Interfaces;

namespace MusicShow.Application.Services;

public class FacturacionSimuladaService : IFacturacionService
{
    public Task<ResultadoFacturacion> EmitirComprobanteAsync(Venta venta)
    {
        // Simula una respuesta exitosa inmediata de ARCA con un CAE de 14 dígitos
        var random = new Random();
        string caeSimulado = $"76{DateTime.Now:yyyyMMdd}{random.Next(1000, 9999)}";
        int nroComprobante = random.Next(1, 99999);
        DateTime vencimiento = DateTime.UtcNow.AddDays(10);

        var resultado = new ResultadoFacturacion(
            Exitoso: true,
            NumeroComprobante: nroComprobante,
            Cae: caeSimulado,
            VencimientoCae: vencimiento,
            MensajeError: null
        );

        return Task.FromResult(resultado);
    }
}