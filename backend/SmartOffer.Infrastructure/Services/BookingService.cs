using System.Text;
using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Entities;
using SmartOffer.Domain.Enums;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class BookingService : IBookingService
{
    private readonly AppDbContext _context;
    private readonly INotificationService _notificationService;
    private static readonly SemaphoreSlim _lock = new(1, 1);

    public BookingService(AppDbContext context, INotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    public async Task<ApiResponse<BookingDto>> CreateAsync(CreateBookingRequest req)
    {
        await _lock.WaitAsync();
        try
        {
            var offer = await _context.Offers.Include(o => o.Business).FirstOrDefaultAsync(o => o.Id == req.OfferId);
            if (offer == null) return ApiResponse<BookingDto>.Fail("Offer not found.");
            if (offer.Status != OfferStatus.Active) return ApiResponse<BookingDto>.Fail("This offer is not active.");
            if (offer.EndDate.Date < DateTime.UtcNow.Date) return ApiResponse<BookingDto>.Fail("This offer has expired.");

            var slot = await _context.OfferSlots.FirstOrDefaultAsync(s => s.Id == req.SlotId);
            if (slot == null) return ApiResponse<BookingDto>.Fail("Slot not found.");
            if (slot.Status == SlotStatus.Full) return ApiResponse<BookingDto>.Fail("This slot is full.");
            if (slot.Status == SlotStatus.Closed) return ApiResponse<BookingDto>.Fail("This slot is closed.");
            if (slot.Status == SlotStatus.Expired) return ApiResponse<BookingDto>.Fail("This slot has expired.");
            if (slot.Status == SlotStatus.Cancelled) return ApiResponse<BookingDto>.Fail("This slot is cancelled.");
            if (slot.AvailableCount < req.PeopleCount)
                return ApiResponse<BookingDto>.Fail($"Only {slot.AvailableCount} seats available.");

            var existingBookings = await _context.Bookings
                .Where(b => b.SlotId == req.SlotId && b.CustomerPhone == req.CustomerPhone
                    && b.Status != BookingStatus.Cancelled)
                .SumAsync(b => b.PeopleCount);

            if (existingBookings + req.PeopleCount > offer.MaxBookingPerCustomer)
                return ApiResponse<BookingDto>.Fail($"Maximum {offer.MaxBookingPerCustomer} booking(s) allowed per customer.");

            var reference = GenerateReference();
            var booking = new Booking
            {
                BookingReference = reference,
                OfferId = req.OfferId, SlotId = req.SlotId,
                CustomerName = req.CustomerName, CustomerPhone = req.CustomerPhone,
                CustomerEmail = req.CustomerEmail, PeopleCount = req.PeopleCount,
                SpecialNote = req.SpecialNote, Status = BookingStatus.Confirmed,
                PaymentStatus = PaymentStatus.Unpaid,
                CancellationToken = Guid.NewGuid().ToString("N")
            };

            slot.BookedCount += req.PeopleCount;
            slot.AvailableCount -= req.PeopleCount;
            if (slot.AvailableCount <= 0) slot.Status = SlotStatus.Full;

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            _ = Task.Run(async () =>
            {
                var msg = $"Booking confirmed! Ref: {reference}. Offer: {offer.Title}. Date: {slot.SlotDate:dd MMM yyyy} {slot.StartTime:HH:mm}";
                if (!string.IsNullOrEmpty(req.CustomerEmail))
                    await _notificationService.LogAsync("Email", req.CustomerEmail, msg);
                await _notificationService.LogAsync("SMS", req.CustomerPhone, msg);
            });

            await _context.Entry(booking).Reference(b => b.Offer).LoadAsync();
            await _context.Entry(booking).Reference(b => b.Slot).LoadAsync();
            await _context.Entry(booking.Offer).Reference(o => o.Business).LoadAsync();

            return ApiResponse<BookingDto>.Ok(MapToDto(booking), "Booking confirmed successfully!");
        }
        finally { _lock.Release(); }
    }

    public async Task<ApiResponse<IEnumerable<BookingDto>>> GetAllAsync()
    {
        var bookings = await _context.Bookings
            .Include(b => b.Offer).ThenInclude(o => o.Business)
            .Include(b => b.Slot)
            .OrderByDescending(b => b.CreatedAt).ToListAsync();
        return ApiResponse<IEnumerable<BookingDto>>.Ok(bookings.Select(MapToDto));
    }

    public async Task<ApiResponse<BookingDto>> GetByIdAsync(Guid id)
    {
        var booking = await _context.Bookings
            .Include(b => b.Offer).ThenInclude(o => o.Business)
            .Include(b => b.Slot)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return ApiResponse<BookingDto>.Fail("Booking not found.");
        return ApiResponse<BookingDto>.Ok(MapToDto(booking));
    }

    public async Task<ApiResponse<BookingDto>> UpdateStatusAsync(Guid id, UpdateBookingStatusRequest req)
    {
        var booking = await _context.Bookings.Include(b => b.Slot).FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return ApiResponse<BookingDto>.Fail("Booking not found.");

        if (booking.Status != BookingStatus.Cancelled && req.Status == BookingStatus.Cancelled)
        {
            var slot = booking.Slot;
            slot.BookedCount -= booking.PeopleCount;
            slot.AvailableCount += booking.PeopleCount;
            if (slot.Status == SlotStatus.Full) slot.Status = SlotStatus.Available;
        }

        booking.Status = req.Status;
        if (req.PaymentStatus.HasValue) booking.PaymentStatus = req.PaymentStatus.Value;
        booking.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        await _context.Entry(booking).Reference(b => b.Offer).LoadAsync();
        await _context.Entry(booking.Offer).Reference(o => o.Business).LoadAsync();
        return ApiResponse<BookingDto>.Ok(MapToDto(booking));
    }

    public async Task<ApiResponse<bool>> CancelByTokenAsync(string token)
    {
        var booking = await _context.Bookings.Include(b => b.Slot).FirstOrDefaultAsync(b => b.CancellationToken == token);
        if (booking == null) return ApiResponse<bool>.Fail("Invalid cancellation link.");
        if (booking.Status == BookingStatus.Cancelled) return ApiResponse<bool>.Fail("Booking already cancelled.");

        booking.Slot.BookedCount -= booking.PeopleCount;
        booking.Slot.AvailableCount += booking.PeopleCount;
        if (booking.Slot.Status == SlotStatus.Full) booking.Slot.Status = SlotStatus.Available;

        booking.Status = BookingStatus.Cancelled;
        booking.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, "Booking cancelled successfully.");
    }

    public async Task<string> ExportCsvAsync()
    {
        var bookings = await _context.Bookings
            .Include(b => b.Offer).ThenInclude(o => o.Business)
            .Include(b => b.Slot)
            .OrderByDescending(b => b.CreatedAt).ToListAsync();

        var sb = new StringBuilder();
        sb.AppendLine("BookingReference,CustomerName,CustomerPhone,CustomerEmail,OfferTitle,BusinessName,SlotDate,SlotTime,PeopleCount,Status,PaymentStatus,CreatedAt");
        foreach (var b in bookings)
        {
            sb.AppendLine($"{b.BookingReference},{b.CustomerName},{b.CustomerPhone},{b.CustomerEmail ?? ""}," +
                $"{b.Offer?.Title ?? ""},{ b.Offer?.Business?.Name ?? ""}," +
                $"{b.Slot?.SlotDate:yyyy-MM-dd},{b.Slot?.StartTime:HH:mm}-{b.Slot?.EndTime:HH:mm}," +
                $"{b.PeopleCount},{b.Status},{b.PaymentStatus},{b.CreatedAt:yyyy-MM-dd HH:mm}");
        }
        return sb.ToString();
    }

    private static string GenerateReference()
    {
        var date = DateTime.UtcNow.ToString("yyyyMMdd");
        var rand = new Random().Next(1000, 9999);
        return $"BOOK-{date}-{rand}";
    }

    private static BookingDto MapToDto(Booking b) => new()
    {
        Id = b.Id, BookingReference = b.BookingReference,
        OfferId = b.OfferId, OfferTitle = b.Offer?.Title ?? string.Empty,
        BusinessName = b.Offer?.Business?.Name ?? string.Empty,
        SlotId = b.SlotId,
        SlotDate = b.Slot?.SlotDate.ToString("yyyy-MM-dd") ?? string.Empty,
        SlotStartTime = b.Slot?.StartTime.ToString("HH:mm") ?? string.Empty,
        SlotEndTime = b.Slot?.EndTime.ToString("HH:mm") ?? string.Empty,
        CustomerName = b.CustomerName, CustomerPhone = b.CustomerPhone,
        CustomerEmail = b.CustomerEmail, PeopleCount = b.PeopleCount,
        SpecialNote = b.SpecialNote, Status = b.Status.ToString(),
        PaymentStatus = b.PaymentStatus.ToString(),
        CancellationToken = b.CancellationToken, CreatedAt = b.CreatedAt
    };
}
