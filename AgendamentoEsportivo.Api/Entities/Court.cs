using AgendamentoEsportivo.Api.Enums;

namespace AgendamentoEsportivo.Api.Entities;

public class Court
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public SportType SportType { get; set; }
    public decimal DayHourlyRate { get; set; }
    public decimal NightHourlyRate { get; set; }
    public decimal WeekendSurchargePercent { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
