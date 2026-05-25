using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOffer.Application.DTOs;
using SmartOffer.Application.Interfaces;

namespace SmartOffer.API.Controllers;

[ApiController]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;
    private readonly IBookingService _bookingService;

    public DashboardController(IDashboardService dashboardService, IBookingService bookingService)
    {
        _dashboardService = dashboardService;
        _bookingService = bookingService;
    }

    [HttpGet("api/dashboard/summary")]
    public async Task<IActionResult> GetSummary()
    {
        var result = await _dashboardService.GetSummaryAsync();
        return Ok(result);
    }

    [HttpGet("api/export/bookings/csv")]
    public async Task<IActionResult> ExportCsv()
    {
        var csv = await _bookingService.ExportCsvAsync();
        var bytes = System.Text.Encoding.UTF8.GetBytes(csv);
        return File(bytes, "text/csv", $"bookings_{DateTime.UtcNow:yyyyMMdd}.csv");
    }
}

[ApiController]
public class BonusController : ControllerBase
{
    private readonly IWaitlistService _waitlistService;
    private readonly ICouponService _couponService;
    private readonly INotificationService _notificationService;

    public BonusController(IWaitlistService waitlistService, ICouponService couponService, INotificationService notificationService)
    {
        _waitlistService = waitlistService;
        _couponService = couponService;
        _notificationService = notificationService;
    }

    [HttpPost("api/waitlist")]
    [AllowAnonymous]
    public async Task<IActionResult> AddToWaitlist([FromBody] WaitlistRequest request)
    {
        var result = await _waitlistService.AddToWaitlistAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("api/coupons/validate")]
    [AllowAnonymous]
    public async Task<IActionResult> ValidateCoupon([FromBody] CouponValidateRequest request)
    {
        var result = await _couponService.ValidateAsync(request);
        return Ok(result);
    }

    [HttpPost("api/notifications/mock")]
    [AllowAnonymous]
    public async Task<IActionResult> MockNotification([FromBody] NotificationMockRequest request)
    {
        var result = await _notificationService.SendMockAsync(request);
        return Ok(result);
    }
}
