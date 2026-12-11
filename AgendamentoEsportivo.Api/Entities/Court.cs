using AgendamentoEsportivo.Api.Enums;

namespace AgendamentoEsportivo.Api.Entities;

public class Court
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public List<SportType> SportTypes { get; set; } = new List<SportType>();
    public decimal DayHourlyRate { get; set; }
    public decimal NightHourlyRate { get; set; }
    public decimal WeekendSurchargePercent { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
