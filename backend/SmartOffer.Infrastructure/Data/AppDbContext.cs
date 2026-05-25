using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using SmartOffer.Domain.Entities;
using SmartOffer.Domain.Enums;
using BCrypt.Net;

namespace SmartOffer.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Business> Businesses => Set<Business>();
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<OfferSlot> OfferSlots => Set<OfferSlot>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Waitlist> Waitlists => Set<Waitlist>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Coupon> Coupons => Set<Coupon>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // SQLite does not support TimeOnly/DateOnly natively — convert to string
        var timeOnlyConverter = new ValueConverter<TimeOnly, string>(
            v => v.ToString("HH:mm"),
            v => TimeOnly.Parse(v));

        var dateOnlyConverter = new ValueConverter<DateOnly, string>(
            v => v.ToString("yyyy-MM-dd"),
            v => DateOnly.Parse(v));
        modelBuilder.Entity<User>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Email).IsRequired().HasMaxLength(256);
            e.Property(x => x.Name).IsRequired().HasMaxLength(100);
            e.Property(x => x.PasswordHash).IsRequired();
        });

        modelBuilder.Entity<Business>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.Phone).IsRequired().HasMaxLength(20);
            e.Property(x => x.Email).IsRequired().HasMaxLength(256);
            e.Property(x => x.BusinessType).HasConversion<string>();
            e.Property(x => x.OpeningTime).HasConversion(timeOnlyConverter);
            e.Property(x => x.ClosingTime).HasConversion(timeOnlyConverter);
        });

        modelBuilder.Entity<Offer>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.OriginalPrice).HasColumnType("decimal(18,2)");
            e.Property(x => x.OfferPrice).HasColumnType("decimal(18,2)");
            e.Property(x => x.DiscountPercentage).HasColumnType("decimal(5,2)");
            e.Property(x => x.Status).HasConversion<string>();
            e.Property(x => x.StartTime).HasConversion(timeOnlyConverter);
            e.Property(x => x.EndTime).HasConversion(timeOnlyConverter);
            e.HasOne(x => x.Business).WithMany(b => b.Offers).HasForeignKey(x => x.BusinessId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OfferSlot>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Status).HasConversion<string>();
            e.Property(x => x.SlotDate).HasConversion(dateOnlyConverter);
            e.Property(x => x.StartTime).HasConversion(timeOnlyConverter);
            e.Property(x => x.EndTime).HasConversion(timeOnlyConverter);
            e.HasOne(x => x.Offer).WithMany(o => o.Slots).HasForeignKey(x => x.OfferId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => new { x.OfferId, x.SlotDate, x.StartTime });
        });

        modelBuilder.Entity<Booking>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.BookingReference).IsUnique();
            e.HasIndex(x => x.CancellationToken).IsUnique();
            e.Property(x => x.Status).HasConversion<string>();
            e.Property(x => x.PaymentStatus).HasConversion<string>();
            e.HasOne(x => x.Offer).WithMany(o => o.Bookings).HasForeignKey(x => x.OfferId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Slot).WithMany(s => s.Bookings).HasForeignKey(x => x.SlotId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Waitlist>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Slot).WithMany(s => s.Waitlists).HasForeignKey(x => x.SlotId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Notification>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Type).HasConversion<string>();
            e.Property(x => x.Status).HasConversion<string>();
        });

        modelBuilder.Entity<Coupon>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Code).IsUnique();
            e.Property(x => x.DiscountValue).HasColumnType("decimal(18,2)");
            e.Property(x => x.DiscountType).HasConversion<string>();
        });

        SeedData(modelBuilder);
    }

    private static void SeedData(ModelBuilder modelBuilder)
    {
        var adminId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        modelBuilder.Entity<User>().HasData(new User
        {
            Id = adminId,
            Name = "Admin",
            Email = "admin@example.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password@123"),
            Role = UserRole.Admin,
            CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
            UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
        });

        var bizId1 = Guid.Parse("22222222-2222-2222-2222-222222222221");
        var bizId2 = Guid.Parse("22222222-2222-2222-2222-222222222222");
        var bizId3 = Guid.Parse("22222222-2222-2222-2222-222222222223");

        modelBuilder.Entity<Business>().HasData(
            new Business
            {
                Id = bizId1, Name = "FitZone Gym", BusinessType = BusinessType.Gym,
                OwnerName = "Raj Kumar", Phone = "9876543210", Email = "fitzone@example.com",
                Address = "123 MG Road", City = "Bangalore", LogoUrl = null,
                OpeningTime = new TimeOnly(6, 0), ClosingTime = new TimeOnly(22, 0),
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Business
            {
                Id = bizId2, Name = "Spice Garden Restaurant", BusinessType = BusinessType.Restaurant,
                OwnerName = "Priya Sharma", Phone = "9876543211", Email = "spicegarden@example.com",
                Address = "45 Brigade Road", City = "Bangalore", LogoUrl = null,
                OpeningTime = new TimeOnly(11, 0), ClosingTime = new TimeOnly(23, 0),
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Business
            {
                Id = bizId3, Name = "Glow Salon", BusinessType = BusinessType.Salon,
                OwnerName = "Anita Patel", Phone = "9876543212", Email = "glowsalon@example.com",
                Address = "78 Koramangala", City = "Bangalore", LogoUrl = null,
                OpeningTime = new TimeOnly(9, 0), ClosingTime = new TimeOnly(20, 0),
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        var offerId1 = Guid.Parse("33333333-3333-3333-3333-333333333331");
        var offerId2 = Guid.Parse("33333333-3333-3333-3333-333333333332");
        var offerId3 = Guid.Parse("33333333-3333-3333-3333-333333333333");

        modelBuilder.Entity<Offer>().HasData(
            new Offer
            {
                Id = offerId1, BusinessId = bizId1, Title = "Afternoon Gym Session",
                Description = "Full gym access with trainer guidance during afternoon hours.",
                Category = "Fitness", OriginalPrice = 500, OfferPrice = 199, DiscountPercentage = 60.2m,
                StartDate = DateTime.UtcNow.Date, EndDate = DateTime.UtcNow.Date.AddDays(30),
                StartTime = new TimeOnly(13, 0), EndTime = new TimeOnly(17, 0),
                TotalCapacity = 20, MaxBookingPerCustomer = 2,
                TermsAndConditions = "Valid ID required. No refunds.", Status = OfferStatus.Active,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Offer
            {
                Id = offerId2, BusinessId = bizId2, Title = "Lunch Happy Hour",
                Description = "Enjoy a 3-course meal at a special discounted price.",
                Category = "Food", OriginalPrice = 800, OfferPrice = 399, DiscountPercentage = 50.1m,
                StartDate = DateTime.UtcNow.Date, EndDate = DateTime.UtcNow.Date.AddDays(15),
                StartTime = new TimeOnly(12, 0), EndTime = new TimeOnly(15, 0),
                TotalCapacity = 30, MaxBookingPerCustomer = 4,
                TermsAndConditions = "Table booking required. Subject to availability.", Status = OfferStatus.Active,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Offer
            {
                Id = offerId3, BusinessId = bizId3, Title = "Happy Hour Hair Treatment",
                Description = "Premium hair spa and styling at unbeatable prices.",
                Category = "Beauty", OriginalPrice = 1200, OfferPrice = 599, DiscountPercentage = 50.1m,
                StartDate = DateTime.UtcNow.Date, EndDate = DateTime.UtcNow.Date.AddDays(20),
                StartTime = new TimeOnly(10, 0), EndTime = new TimeOnly(13, 0),
                TotalCapacity = 10, MaxBookingPerCustomer = 1,
                TermsAndConditions = "Appointment mandatory. No walk-ins.", Status = OfferStatus.Active,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        var slotId1 = Guid.Parse("44444444-4444-4444-4444-444444444441");
        var slotId2 = Guid.Parse("44444444-4444-4444-4444-444444444442");
        var slotId3 = Guid.Parse("44444444-4444-4444-4444-444444444443");

        modelBuilder.Entity<OfferSlot>().HasData(
            new OfferSlot
            {
                Id = slotId1, OfferId = offerId1,
                SlotDate = DateOnly.FromDateTime(DateTime.UtcNow.Date.AddDays(1)),
                StartTime = new TimeOnly(13, 0), EndTime = new TimeOnly(15, 0),
                Capacity = 10, BookedCount = 3, AvailableCount = 7, Status = SlotStatus.Available,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new OfferSlot
            {
                Id = slotId2, OfferId = offerId2,
                SlotDate = DateOnly.FromDateTime(DateTime.UtcNow.Date.AddDays(1)),
                StartTime = new TimeOnly(12, 0), EndTime = new TimeOnly(14, 0),
                Capacity = 15, BookedCount = 5, AvailableCount = 10, Status = SlotStatus.Available,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new OfferSlot
            {
                Id = slotId3, OfferId = offerId3,
                SlotDate = DateOnly.FromDateTime(DateTime.UtcNow.Date.AddDays(2)),
                StartTime = new TimeOnly(10, 0), EndTime = new TimeOnly(12, 0),
                Capacity = 5, BookedCount = 1, AvailableCount = 4, Status = SlotStatus.Available,
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        modelBuilder.Entity<Coupon>().HasData(
            new Coupon
            {
                Id = Guid.Parse("55555555-5555-5555-5555-555555555551"),
                Code = "SAVE20", DiscountType = DiscountType.Percentage, DiscountValue = 20,
                IsActive = true, ExpiryDate = DateTime.UtcNow.AddMonths(3),
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new Coupon
            {
                Id = Guid.Parse("55555555-5555-5555-5555-555555555552"),
                Code = "FLAT50", DiscountType = DiscountType.Fixed, DiscountValue = 50,
                IsActive = true, ExpiryDate = DateTime.UtcNow.AddMonths(3),
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
