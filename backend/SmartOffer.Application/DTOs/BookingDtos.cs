using SmartOffer.Domain.Enums;

namespace SmartOffer.Application.DTOs;

public class BookingDto
{
    public Guid Id { get; set; }
    public string BookingReference { get; set; } = string.Empty;
    public Guid OfferId { get; set; }
    public string OfferTitle { get; set; } = string.Empty;
    public string BusinessName { get; set; } = string.Empty;
    public Guid SlotId { get; set; }
    public string SlotDate { get; set; } = string.Empty;
    public string SlotStartTime { get; set; } = string.Empty;
    public string SlotEndTime { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public int PeopleCount { get; set; }
    public string? SpecialNote { get; set; }
    public string Status { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = string.Empty;
    public string CancellationToken { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CreateBookingRequest
{
    public Guid OfferId { get; set; }
    public Guid SlotId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string? CustomerEmail { get; set; }
    public int PeopleCount { get; set; } = 1;
    public string? SpecialNote { get; set; }
    public string? CouponCode { get; set; }
}

public class UpdateBookingStatusRequest
{
    public BookingStatus Status { get; set; }
    public PaymentStatus? PaymentStatus { get; set; }
}
