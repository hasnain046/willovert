using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Entities;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class BusinessService : IBusinessService
{
    private readonly AppDbContext _context;

    public BusinessService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<BusinessDto>> CreateAsync(CreateBusinessRequest req)
    {
        var business = new Business
        {
            Name = req.Name, BusinessType = req.BusinessType, OwnerName = req.OwnerName,
            Phone = req.Phone, Email = req.Email, Address = req.Address, City = req.City,
            LogoUrl = req.LogoUrl,
            OpeningTime = TimeOnly.Parse(req.OpeningTime),
            ClosingTime = TimeOnly.Parse(req.ClosingTime)
        };
        _context.Businesses.Add(business);
        await _context.SaveChangesAsync();
        return ApiResponse<BusinessDto>.Ok(MapToDto(business));
    }

    public async Task<ApiResponse<IEnumerable<BusinessDto>>> GetAllAsync()
    {
        var list = await _context.Businesses.OrderByDescending(b => b.CreatedAt).ToListAsync();
        return ApiResponse<IEnumerable<BusinessDto>>.Ok(list.Select(MapToDto));
    }

    public async Task<ApiResponse<BusinessDto>> UpdateAsync(Guid id, UpdateBusinessRequest req)
    {
        var business = await _context.Businesses.FindAsync(id);
        if (business == null) return ApiResponse<BusinessDto>.Fail("Business not found.");

        business.Name = req.Name; business.BusinessType = req.BusinessType;
        business.OwnerName = req.OwnerName; business.Phone = req.Phone;
        business.Email = req.Email; business.Address = req.Address;
        business.City = req.City; business.LogoUrl = req.LogoUrl;
        business.OpeningTime = TimeOnly.Parse(req.OpeningTime);
        business.ClosingTime = TimeOnly.Parse(req.ClosingTime);
        business.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return ApiResponse<BusinessDto>.Ok(MapToDto(business));
    }

    private static BusinessDto MapToDto(Business b) => new()
    {
        Id = b.Id, Name = b.Name, BusinessType = b.BusinessType.ToString(),
        OwnerName = b.OwnerName, Phone = b.Phone, Email = b.Email,
        Address = b.Address, City = b.City, LogoUrl = b.LogoUrl,
        OpeningTime = b.OpeningTime.ToString("HH:mm"),
        ClosingTime = b.ClosingTime.ToString("HH:mm"),
        CreatedAt = b.CreatedAt
    };
}
