using SmartOffer.Domain.Enums;

namespace SmartOffer.Domain.Entities;

public class Coupon : BaseEntity
{
    public string Code { get; set; } = string.Empty;
    public DiscountType DiscountType { get; set; }
    public decimal DiscountValue { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime ExpiryDate { get; set; }
}
