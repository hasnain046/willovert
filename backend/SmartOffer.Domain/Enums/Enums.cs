namespace SmartOffer.Domain.Enums;

public enum BusinessType { Restaurant, Gym, Salon, Clinic, Coaching, Turf, Other }
public enum OfferStatus { Draft, Active, Paused, Expired, Cancelled }
public enum SlotStatus { Available, Full, Closed, Expired, Cancelled }
public enum BookingStatus { Pending, Confirmed, Cancelled, Completed, NoShow }
public enum PaymentStatus { Unpaid, Paid, Refunded }
public enum UserRole { Admin, Customer }
public enum DiscountType { Percentage, Fixed }
public enum NotificationType { Email, SMS, WhatsApp }
public enum NotificationStatus { Pending, Sent, Failed }
