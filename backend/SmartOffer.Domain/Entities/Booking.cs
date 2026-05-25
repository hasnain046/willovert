using SmartOffer.Domain.Enums;

namespace SmartOffer.Domain.Entities;

public class Booking : BaseEntity
{
    public string BookingReference { get; set; } = string.Empty;
    public Guid OfferId { get; set; }
    public Offer Offer { get; set; } = null!;
    public Guid SlotId { get; set; }
    public OfferSlot Slot { get; set; } = null!;
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public int PeopleCount { get; set; } = 1;
    public string? SpecialNote { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.Confirmed;
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Unpaid;
    public string CancellationToken { get; set; } = Guid.NewGuid().ToString("N");
}
