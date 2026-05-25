using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Enums;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<DashboardSummaryDto>> GetSummaryAsync()
    {
        var today = DateTime.UtcNow.Date;

        var totalOffers = await _context.Offers.CountAsync();
        var activeOffers = await _context.Offers.CountAsync(o => o.Status == OfferStatus.Active);
        var totalBookings = await _context.Bookings.CountAsync();
        var todaysBookings = await _context.Bookings.CountAsync(b => b.CreatedAt.Date == today);
        var slots = await _context.OfferSlots.ToListAsync();
        var totalCapacity = slots.Sum(s => s.Capacity);
        var bookedSeats = slots.Sum(s => s.BookedCount);
        var availableSeats = totalCapacity - bookedSeats;
        var conversionRate = totalCapacity > 0 ? Math.Round((double)bookedSeats / totalCapacity * 100, 1) : 0;

        var recentBookingsList = await _context.Bookings
            .Where(b => b.CreatedAt >= DateTime.UtcNow.AddDays(-7))
            .ToListAsync();
        var trends = recentBookingsList
            .GroupBy(b => b.CreatedAt.Date)
            .Select(g => new BookingTrendDto { Date = g.Key.ToString("MMM dd"), Count = g.Count() })
            .OrderBy(t => t.Date).ToList();

        var offerPerf = await _context.Offers
            .Include(o => o.Bookings).Include(o => o.Slots)
            .OrderByDescending(o => o.Bookings.Count).Take(5)
            .Select(o => new OfferPerformanceDto
            {
                OfferTitle = o.Title,
                Bookings = o.Bookings.Count,
                Capacity = o.TotalCapacity
            }).ToListAsync();

        var slotUtil = await _context.OfferSlots
            .Include(s => s.Offer)
            .OrderByDescending(s => s.BookedCount).Take(5)
            .Select(s => new SlotUtilizationDto
            {
                SlotLabel = s.Offer.Title + " " + s.SlotDate.ToString("dd MMM"),
                Booked = s.BookedCount,
                Available = s.AvailableCount
            }).ToListAsync();

        var recentBookings = await _context.Bookings
            .Include(b => b.Offer).ThenInclude(o => o.Business)
            .Include(b => b.Slot)
            .OrderByDescending(b => b.CreatedAt).Take(10)
            .ToListAsync();

        return ApiResponse<DashboardSummaryDto>.Ok(new DashboardSummaryDto
        {
            TotalOffers = totalOffers, ActiveOffers = activeOffers,
            TotalBookings = totalBookings, TodaysBookings = todaysBookings,
            TotalCapacity = totalCapacity, BookedSeats = bookedSeats,
            AvailableSeats = availableSeats, ConversionRate = conversionRate,
            BookingTrends = trends, OfferPerformance = offerPerf,
            SlotUtilization = slotUtil,
            RecentBookings = recentBookings.Select(b => new BookingDto
            {
                Id = b.Id, BookingReference = b.BookingReference,
                OfferId = b.OfferId, OfferTitle = b.Offer?.Title ?? "",
                BusinessName = b.Offer?.Business?.Name ?? "",
                SlotId = b.SlotId,
                SlotDate = b.Slot?.SlotDate.ToString("yyyy-MM-dd") ?? "",
                SlotStartTime = b.Slot?.StartTime.ToString("HH:mm") ?? "",
                SlotEndTime = b.Slot?.EndTime.ToString("HH:mm") ?? "",
                CustomerName = b.CustomerName, CustomerPhone = b.CustomerPhone,
                CustomerEmail = b.CustomerEmail, PeopleCount = b.PeopleCount,
                Status = b.Status.ToString(), PaymentStatus = b.PaymentStatus.ToString(),
                CancellationToken = b.CancellationToken, CreatedAt = b.CreatedAt
            }).ToList()
        });
    }
}
