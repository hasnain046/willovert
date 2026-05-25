using SmartOffer.Domain.Enums;

namespace SmartOffer.Domain.Entities;

public class OfferSlot : BaseEntity
{
    public Guid OfferId { get; set; }
    public Offer Offer { get; set; } = null!;
    public DateOnly SlotDate { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int Capacity { get; set; }
    public int BookedCount { get; set; } = 0;
    public int AvailableCount { get; set; }
    public SlotStatus Status { get; set; } = SlotStatus.Available;
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
    public ICollection<Waitlist> Waitlists { get; set; } = new List<Waitlist>();
}
