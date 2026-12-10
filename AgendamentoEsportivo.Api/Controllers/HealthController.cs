using AgendamentoEsportivo.Api.Data;
using Microsoft.AspNetCore.Mvc;

namespace AgendamentoEsportivo.Api.Controllers;

[ApiController]
[Route("health")]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var canConnect = await db.Database.CanConnectAsync();
        return canConnect
            ? Ok(new { status = "Healthy", database = "Connected" })
            : Problem("Cannot connect to database.", statusCode: StatusCodes.Status503ServiceUnavailable);
    }
}
