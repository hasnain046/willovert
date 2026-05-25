namespace SmartOffer.Domain.Entities;

public class Waitlist : BaseEntity
{
    public Guid SlotId { get; set; }
    public OfferSlot Slot { get; set; } = null!;
    public string CustomerName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public int PeopleCount { get; set; } = 1;
}
