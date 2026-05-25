using Microsoft.EntityFrameworkCore;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;
using SmartOffer.Domain.Entities;
using SmartOffer.Domain.Enums;
using SmartOffer.Infrastructure.Data;

namespace SmartOffer.Infrastructure.Services;

public class WaitlistService : IWaitlistService
{
    private readonly AppDbContext _context;

    public WaitlistService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<bool>> AddToWaitlistAsync(WaitlistRequest req)
    {
        var slot = await _context.OfferSlots.FindAsync(req.SlotId);
        if (slot == null) return ApiResponse<bool>.Fail("Slot not found.");

        var already = await _context.Waitlists.AnyAsync(w => w.SlotId == req.SlotId && w.Phone == req.Phone);
        if (already) return ApiResponse<bool>.Fail("You are already on the waitlist for this slot.");

        _context.Waitlists.Add(new Waitlist
        {
            SlotId = req.SlotId, CustomerName = req.CustomerName,
            Phone = req.Phone, Email = req.Email, PeopleCount = req.PeopleCount
        });
        await _context.SaveChangesAsync();
        return ApiResponse<bool>.Ok(true, "Added to waitlist successfully.");
    }
}

public class CouponService : ICouponService
{
    private readonly AppDbContext _context;

    public CouponService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<CouponValidateResponse>> ValidateAsync(CouponValidateRequest req)
    {
        var coupon = await _context.Coupons.FirstOrDefaultAsync(c => c.Code == req.Code.ToUpper());
        if (coupon == null) return ApiResponse<CouponValidateResponse>.Ok(new CouponValidateResponse { IsValid = false, Message = "Invalid coupon code." });
        if (!coupon.IsActive) return ApiResponse<CouponValidateResponse>.Ok(new CouponValidateResponse { IsValid = false, Message = "Coupon is inactive." });
        if (coupon.ExpiryDate < DateTime.UtcNow) return ApiResponse<CouponValidateResponse>.Ok(new CouponValidateResponse { IsValid = false, Message = "Coupon has expired." });

        var discount = coupon.DiscountType == DiscountType.Percentage
            ? req.OriginalAmount * coupon.DiscountValue / 100
            : coupon.DiscountValue;

        discount = Math.Min(discount, req.OriginalAmount);
        return ApiResponse<CouponValidateResponse>.Ok(new CouponValidateResponse
        {
            IsValid = true, Message = "Coupon applied successfully!",
            DiscountAmount = discount, FinalAmount = req.OriginalAmount - discount
        });
    }
}

public class NotificationService : INotificationService
{
    private readonly AppDbContext _context;

    public NotificationService(AppDbContext context) => _context = context;

    public async Task<ApiResponse<bool>> SendMockAsync(NotificationMockRequest req)
    {
        await LogAsync(req.Type, req.Recipient, req.Message);
        return ApiResponse<bool>.Ok(true, $"Mock {req.Type} notification logged.");
    }

    public async Task LogAsync(string type, string recipient, string message)
    {
        Enum.TryParse<NotificationType>(type, true, out var notifType);
        _context.Notifications.Add(new Notification
        {
            Type = notifType, Recipient = recipient,
            Message = message, Status = NotificationStatus.Sent
        });
        await _context.SaveChangesAsync();
    }
}
