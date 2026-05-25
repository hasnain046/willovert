using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Entities;
using SmartOffer.Domain.Enums;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class OfferService : IOfferService
{
    private readonly AppDbContext _context;

    public OfferService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<OfferDto>> CreateAsync(CreateOfferRequest req)
    {
        if (req.OfferPrice >= req.OriginalPrice)
            return ApiResponse<OfferDto>.Fail("Offer price must be less than original price.");

        var discount = Math.Round((req.OriginalPrice - req.OfferPrice) / req.OriginalPrice * 100, 2);
        var offer = new Offer
        {
            BusinessId = req.BusinessId, Title = req.Title, Description = req.Description,
            Category = req.Category, OriginalPrice = req.OriginalPrice, OfferPrice = req.OfferPrice,
            DiscountPercentage = discount,
            StartDate = req.StartDate, EndDate = req.EndDate,
            StartTime = TimeOnly.Parse(req.StartTime), EndTime = TimeOnly.Parse(req.EndTime),
            TotalCapacity = req.TotalCapacity, MaxBookingPerCustomer = req.MaxBookingPerCustomer,
            TermsAndConditions = req.TermsAndConditions, Status = req.Status
        };
        _context.Offers.Add(offer);
        await _context.SaveChangesAsync();
        var created = await GetOfferWithDetails(offer.Id);
        return ApiResponse<OfferDto>.Ok(MapToDto(created!));
    }

    public async Task<ApiResponse<IEnumerable<OfferDto>>> GetAllAsync(OfferFilterRequest? filter = null)
    {
        var query = _context.Offers.Include(o => o.Business).Include(o => o.Slots).AsQueryable();

        if (filter != null)
        {
            if (!string.IsNullOrEmpty(filter.BusinessType) && Enum.TryParse<BusinessType>(filter.BusinessType, out var bt))
                query = query.Where(o => o.Business.BusinessType == bt);
            if (!string.IsNullOrEmpty(filter.Category))
                query = query.Where(o => o.Category.ToLower().Contains(filter.Category.ToLower()));
            if (filter.Date.HasValue)
                query = query.Where(o => o.StartDate <= filter.Date.Value && o.EndDate >= filter.Date.Value);
            if (filter.MinPrice.HasValue)
                query = query.Where(o => o.OfferPrice >= filter.MinPrice.Value);
            if (filter.MaxPrice.HasValue)
                query = query.Where(o => o.OfferPrice <= filter.MaxPrice.Value);
            if (filter.AvailableOnly == true)
                query = query.Where(o => o.Slots.Any(s => s.Status == SlotStatus.Available && s.AvailableCount > 0));
        }

        var offers = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
        return ApiResponse<IEnumerable<OfferDto>>.Ok(offers.Select(MapToDto));
    }

    public async Task<ApiResponse<OfferDto>> GetByIdAsync(Guid id)
    {
        var offer = await GetOfferWithDetails(id);
        if (offer == null) return ApiResponse<OfferDto>.Fail("Offer not found.");
        return ApiResponse<OfferDto>.Ok(MapToDto(offer));
    }

    public async Task<ApiResponse<OfferDto>> UpdateAsync(Guid id, UpdateOfferRequest req)
    {
        var offer = await _context.Offers.FindAsync(id);
        if (offer == null) return ApiResponse<OfferDto>.Fail("Offer not found.");
        if (req.OfferPrice >= req.OriginalPrice)
            return ApiResponse<OfferDto>.Fail("Offer price must be less than original price.");

        offer.BusinessId = req.BusinessId; offer.Title = req.Title; offer.Description = req.Description;
        offer.Category = req.Category; offer.OriginalPrice = req.OriginalPrice; offer.OfferPrice = req.OfferPrice;
        offer.DiscountPercentage = Math.Round((req.OriginalPrice - req.OfferPrice) / req.OriginalPrice * 100, 2);
        offer.StartDate = req.StartDate; offer.EndDate = req.EndDate;
        offer.StartTime = TimeOnly.Parse(req.StartTime); offer.EndTime = TimeOnly.Parse(req.EndTime);
        offer.TotalCapacity = req.TotalCapacity; offer.MaxBookingPerCustomer = req.MaxBookingPerCustomer;
        offer.TermsAndConditions = req.TermsAndConditions; offer.Status = req.Status;
        offer.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        var updated = await GetOfferWithDetails(id);
        return ApiResponse<OfferDto>.Ok(MapToDto(updated!));
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        var offer = await _context.Offers.FindAsync(id);
        if (offer == null) return ApiResponse<bool>.Fail("Offer not found.");
        _context.Offers.Remove(offer);
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true);
    }

    private async Task<Offer?> GetOfferWithDetails(Guid id) =>
        await _context.Offers.Include(o => o.Business).Include(o => o.Slots).FirstOrDefaultAsync(o => o.Id == id);

    private static OfferDto MapToDto(Offer o) => new()
    {
        Id = o.Id, BusinessId = o.BusinessId,
        BusinessName = o.Business?.Name ?? string.Empty,
        BusinessType = o.Business?.BusinessType.ToString() ?? string.Empty,
        BusinessCity = o.Business?.City ?? string.Empty,
        BusinessLogoUrl = o.Business?.LogoUrl,
        Title = o.Title, Description = o.Description, Category = o.Category,
        OriginalPrice = o.OriginalPrice, OfferPrice = o.OfferPrice, DiscountPercentage = o.DiscountPercentage,
        StartDate = o.StartDate, EndDate = o.EndDate,
        StartTime = o.StartTime.ToString("HH:mm"), EndTime = o.EndTime.ToString("HH:mm"),
        TotalCapacity = o.TotalCapacity, MaxBookingPerCustomer = o.MaxBookingPerCustomer,
        TermsAndConditions = o.TermsAndConditions, Status = o.Status.ToString(),
        TotalSlots = o.Slots?.Count ?? 0,
        AvailableSlots = o.Slots?.Count(s => s.Status == SlotStatus.Available && s.AvailableCount > 0) ?? 0,
        CreatedAt = o.CreatedAt
    };
}
