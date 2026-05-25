using SmartOffer.Domain.Enums;

namespace SmartOffer.Application.DTOs;

public class SlotDto
{
    public Guid Id { get; set; }
    public Guid OfferId { get; set; }
    public string OfferTitle { get; set; } = string.Empty;
    public string SlotDate { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public int BookedCount { get; set; }
    public int AvailableCount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CreateSlotRequest
{
    public Guid OfferId { get; set; }
    public string SlotDate { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public SlotStatus Status { get; set; } = SlotStatus.Available;
}

public class UpdateSlotRequest : CreateSlotRequest { }
