using Microsoft.AspNetCore.Mvc;
using MusicShow.Application.DTOs.Ventas;
using MusicShow.Application.Interfaces;
using MusicShow.Domain.Exceptions;

namespace MusicShow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class VentasController : ControllerBase
{
    private readonly IVentaService _ventaService;

    public VentasController(IVentaService ventaService)
    {
        _ventaService = ventaService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<VentaResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> ObtenerTodas()
    {
        var ventas = await _ventaService.ObtenerTodasAsync();
        return Ok(ventas);
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(VentaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ObtenerPorId(int id)
    {
        var venta = await _ventaService.ObtenerPorIdAsync(id);
        if (venta is null)
            return NotFound(new { mensaje = $"No se encontró la venta con Id {id}." });

        return Ok(venta);
    }

    [HttpPost]
    [ProducesResponseType(typeof(VentaResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Registrar([FromBody] CrearVentaRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        try
        {
            var resultado = await _ventaService.RegistrarVentaAsync(request);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = resultado.Id }, resultado);
        }
        catch (DomainException ex)
        {
            return BadRequest(new { mensaje = ex.Message });
        }
    }
}