using Microsoft.EntityFrameworkCore;
using MusicShow.Domain.Entities;

namespace MusicShow.Data.Context;

/// <summary>
/// DbContext principal de la aplicación MusicShow.
/// </summary>
public class MusicShowDbContext : DbContext
{
    public MusicShowDbContext(DbContextOptions<MusicShowDbContext> options)
        : base(options) { }

    public DbSet<Instrumento> Instrumentos => Set<Instrumento>();
    public DbSet<Venta> Ventas => Set<Venta>();
    public DbSet<DetalleVenta> DetallesVenta => Set<DetalleVenta>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MusicShowDbContext).Assembly);

        modelBuilder.Entity<Venta>(entity =>
        {
            entity.HasMany(v => v.Detalles)
                  .WithOne()
                  .HasForeignKey(d => d.VentaId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.Navigation(v => v.Detalles)
                  .UsePropertyAccessMode(PropertyAccessMode.Field);
        });
    }
}