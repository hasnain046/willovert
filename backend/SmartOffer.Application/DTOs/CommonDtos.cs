namespace SmartOffer.Application.DTOs;

public class DashboardSummaryDto
{
    public int TotalOffers { get; set; }
    public int ActiveOffers { get; set; }
    public int TotalBookings { get; set; }
    public int TodaysBookings { get; set; }
    public int TotalCapacity { get; set; }
    public int BookedSeats { get; set; }
    public int AvailableSeats { get; set; }
    public double ConversionRate { get; set; }
    public List<BookingTrendDto> BookingTrends { get; set; } = new();
    public List<OfferPerformanceDto> OfferPerformance { get; set; } = new();
    public List<SlotUtilizationDto> SlotUtilization { get; set; } = new();
    public List<BookingDto> RecentBookings { get; set; } = new();
}

public class BookingTrendDto
{
    public string Date { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class OfferPerformanceDto
{
    public string OfferTitle { get; set; } = string.Empty;
    public int Bookings { get; set; }
    public int Capacity { get; set; }
}

public class SlotUtilizationDto
{
    public string SlotLabel { get; set; } = string.Empty;
    public int Booked { get; set; }
    public int Available { get; set; }
}

public class WaitlistRequest
{
    public Guid SlotId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public int PeopleCount { get; set; } = 1;
}

public class CouponValidateRequest
{
    public string Code { get; set; } = string.Empty;
    public decimal OriginalAmount { get; set; }
}

public class CouponValidateResponse
{
    public bool IsValid { get; set; }
    public string Message { get; set; } = string.Empty;
    public decimal DiscountAmount { get; set; }
    public decimal FinalAmount { get; set; }
}

public class NotificationMockRequest
{
    public string Type { get; set; } = string.Empty;
    public string Recipient { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public T? Data { get; set; }
    public List<string> Errors { get; set; } = new();

    public static ApiResponse<T> Ok(T data, string message = "Success") =>
        new() { Success = true, Message = message, Data = data };

    public static ApiResponse<T> Fail(string message, List<string>? errors = null) =>
        new() { Success = false, Message = message, Errors = errors ?? new() };
}
