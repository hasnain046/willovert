using SmartOffer.Application.DTOs;

namespace SmartOffer.Application.Interfaces;

public interface IAuthService
{
    Task<ApiResponse<LoginResponse>> LoginAsync(LoginRequest request);
}

public interface IBusinessService
{
    Task<ApiResponse<BusinessDto>> CreateAsync(CreateBusinessRequest request);
    Task<ApiResponse<IEnumerable<BusinessDto>>> GetAllAsync();
    Task<ApiResponse<BusinessDto>> UpdateAsync(Guid id, UpdateBusinessRequest request);
}

public interface IOfferService
{
    Task<ApiResponse<OfferDto>> CreateAsync(CreateOfferRequest request);
    Task<ApiResponse<IEnumerable<OfferDto>>> GetAllAsync(OfferFilterRequest? filter = null);
    Task<ApiResponse<OfferDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<OfferDto>> UpdateAsync(Guid id, UpdateOfferRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
}

public interface ISlotService
{
    Task<ApiResponse<SlotDto>> CreateAsync(CreateSlotRequest request);
    Task<ApiResponse<IEnumerable<SlotDto>>> GetAllAsync();
    Task<ApiResponse<IEnumerable<SlotDto>>> GetByOfferIdAsync(Guid offerId);
    Task<ApiResponse<SlotDto>> UpdateAsync(Guid id, UpdateSlotRequest request);
    Task<ApiResponse<bool>> DeleteAsync(Guid id);
}

public interface IBookingService
{
    Task<ApiResponse<BookingDto>> CreateAsync(CreateBookingRequest request);
    Task<ApiResponse<IEnumerable<BookingDto>>> GetAllAsync();
    Task<ApiResponse<BookingDto>> GetByIdAsync(Guid id);
    Task<ApiResponse<BookingDto>> UpdateStatusAsync(Guid id, UpdateBookingStatusRequest request);
    Task<ApiResponse<bool>> CancelByTokenAsync(string token);
    Task<string> ExportCsvAsync();
}

public interface IDashboardService
{
    Task<ApiResponse<DashboardSummaryDto>> GetSummaryAsync();
}

public interface IWaitlistService
{
    Task<ApiResponse<bool>> AddToWaitlistAsync(WaitlistRequest request);
}

public interface ICouponService
{
    Task<ApiResponse<CouponValidateResponse>> ValidateAsync(CouponValidateRequest request);
}

public interface INotificationService
{
    Task<ApiResponse<bool>> SendMockAsync(NotificationMockRequest request);
    Task LogAsync(string type, string recipient, string message);
}
