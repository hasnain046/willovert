using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Entities;
using SmartOffer.Domain.Enums;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class SlotService : ISlotService
{
    private readonly AppDbContext _context;

    public SlotService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<SlotDto>> CreateAsync(CreateSlotRequest req)
    {
        var offer = await _context.Offers.FindAsync(req.OfferId);
        if (offer == null) return ApiResponse<SlotDto>.Fail("Offer not found.");

        var slot = new OfferSlot
        {
            OfferId = req.OfferId,
            SlotDate = DateOnly.Parse(req.SlotDate),
            StartTime = TimeOnly.Parse(req.StartTime),
            EndTime = TimeOnly.Parse(req.EndTime),
            Capacity = req.Capacity,
            AvailableCount = req.Capacity,
            Status = req.Status
        };
        _context.OfferSlots.Add(slot);
        await _context.SaveChangesAsync();
        return ApiResponse<SlotDto>.Ok(await MapToDtoAsync(slot));
    }

    public async Task<ApiResponse<IEnumerable<SlotDto>>> GetAllAsync()
    {
        var slots = await _context.OfferSlots.Include(s => s.Offer).OrderByDescending(s => s.SlotDate).ToListAsync();
        var dtos = new List<SlotDto>();
        foreach (var s in slots) dtos.Add(await MapToDtoAsync(s));
        return ApiResponse<IEnumerable<SlotDto>>.Ok(dtos);
    }

    public async Task<ApiResponse<IEnumerable<SlotDto>>> GetByOfferIdAsync(Guid offerId)
    {
        var slots = await _context.OfferSlots.Include(s => s.Offer)
            .Where(s => s.OfferId == offerId).OrderBy(s => s.SlotDate).ThenBy(s => s.StartTime).ToListAsync();
        var dtos = new List<SlotDto>();
        foreach (var s in slots) dtos.Add(await MapToDtoAsync(s));
        return ApiResponse<IEnumerable<SlotDto>>.Ok(dtos);
    }

    public async Task<ApiResponse<SlotDto>> UpdateAsync(Guid id, UpdateSlotRequest req)
    {
        var slot = await _context.OfferSlots.FindAsync(id);
        if (slot == null) return ApiResponse<SlotDto>.Fail("Slot not found.");

        slot.OfferId = req.OfferId;
        slot.SlotDate = DateOnly.Parse(req.SlotDate);
        slot.StartTime = TimeOnly.Parse(req.StartTime);
        slot.EndTime = TimeOnly.Parse(req.EndTime);
        slot.Capacity = req.Capacity;
        slot.AvailableCount = req.Capacity - slot.BookedCount;
        slot.Status = req.Status;
        slot.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return ApiResponse<SlotDto>.Ok(await MapToDtoAsync(slot));
    }

    public async Task<ApiResponse<bool>> DeleteAsync(Guid id)
    {
        var slot = await _context.OfferSlots.FindAsync(id);
        if (slot == null) return ApiResponse<bool>.Fail("Slot not found.");
        _context.OfferSlots.Remove(slot);
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true);
    }

    private async Task<SlotDto> MapToDtoAsync(OfferSlot s)
    {
        if (s.Offer == null)
            await _context.Entry(s).Reference(x => x.Offer).LoadAsync();
        return new SlotDto
        {
            Id = s.Id, OfferId = s.OfferId, OfferTitle = s.Offer?.Title ?? string.Empty,
            SlotDate = s.SlotDate.ToString("yyyy-MM-dd"),
            StartTime = s.StartTime.ToString("HH:mm"), EndTime = s.EndTime.ToString("HH:mm"),
            Capacity = s.Capacity, BookedCount = s.BookedCount, AvailableCount = s.AvailableCount,
            Status = s.Status.ToString(), CreatedAt = s.CreatedAt
        };
    }
}
