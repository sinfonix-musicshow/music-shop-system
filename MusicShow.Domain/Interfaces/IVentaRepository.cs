using MusicShow.Domain.Entities;

namespace MusicShow.Domain.Interfaces;

public interface IVentaRepository
{
    Task<IEnumerable<Venta>> ObtenerTodasAsync();
    Task<Venta?> ObtenerPorIdAsync(int id);
    Task AgregarAsync(Venta venta);
    Task GuardarCambiosAsync();
}