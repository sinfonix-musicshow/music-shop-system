using MusicShow.Application.DTOs.Ventas;

namespace MusicShow.Application.Interfaces;

public interface IVentaService
{
    Task<IEnumerable<VentaResponse>> ObtenerTodasAsync();
    Task<VentaResponse?> ObtenerPorIdAsync(int id);
    Task<VentaResponse> RegistrarVentaAsync(CrearVentaRequest request);
}