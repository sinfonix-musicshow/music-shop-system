using Microsoft.EntityFrameworkCore;
using MusicShow.Data.Context;
using MusicShow.Domain.Entities;
using MusicShow.Domain.Interfaces;

namespace MusicShow.Data.Repositories;

public class VentaRepository : IVentaRepository
{
    private readonly MusicShowDbContext _context;

    public VentaRepository(MusicShowDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Venta>> ObtenerTodasAsync()
    {
        return await _context.Ventas
            .Include(v => v.Detalles)
            .OrderByDescending(v => v.Fecha)
            .ToListAsync();
    }

    public async Task<Venta?> ObtenerPorIdAsync(int id)
    {
        return await _context.Ventas
            .Include(v => v.Detalles)
            .FirstOrDefaultAsync(v => v.Id == id);
    }

    public async Task AgregarAsync(Venta venta)
    {
        await _context.Ventas.AddAsync(venta);
    }

    public async Task GuardarCambiosAsync()
    {
        await _context.SaveChangesAsync();
    }
}