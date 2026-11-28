using Microsoft.EntityFrameworkCore;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Domain.Entities;

namespace Namaa.Infrastructure.Persistence;

public sealed class NamaaDbContext : DbContext, IApplicationDbContext, IConcurrencyTokenContext
{
    private byte[]? _expectedRowVersion;

    public NamaaDbContext(DbContextOptions<NamaaDbContext> options)
        : base(options)
    {
    }

    public DbSet<Account> Accounts => Set<Account>();

    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    public DbSet<Branch> Branches => Set<Branch>();

    public DbSet<CostCenter> CostCenters => Set<CostCenter>();

    public DbSet<Customer> Customers => Set<Customer>();

    public DbSet<CustomerContact> CustomerContacts => Set<CustomerContact>();

    public DbSet<Expense> Expenses => Set<Expense>();

    public DbSet<Invoice> Invoices => Set<Invoice>();

    public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();

    public DbSet<JournalEntry> JournalEntries => Set<JournalEntry>();

    public DbSet<JournalEntryLine> JournalEntryLines => Set<JournalEntryLine>();

    public DbSet<Notification> Notifications => Set<Notification>();

    public DbSet<Payment> Payments => Set<Payment>();

    public DbSet<PaymentVoucher> PaymentVouchers => Set<PaymentVoucher>();

    public DbSet<PaymentVoucherAllocation> PaymentVoucherAllocations => Set<PaymentVoucherAllocation>();

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<ProjectCorrespondence> ProjectCorrespondences => Set<ProjectCorrespondence>();

    public DbSet<ProjectFile> ProjectFiles => Set<ProjectFile>();

    public DbSet<ProjectMember> ProjectMembers => Set<ProjectMember>();

    public DbSet<ProjectStage> ProjectStages => Set<ProjectStage>();

    public DbSet<ProjectStatusHistory> ProjectStatusHistoryEntries => Set<ProjectStatusHistory>();

    public DbSet<ProjectTask> ProjectTasks => Set<ProjectTask>();

    public DbSet<PurchaseInvoice> PurchaseInvoices => Set<PurchaseInvoice>();

    public DbSet<PurchaseInvoiceItem> PurchaseInvoiceItems => Set<PurchaseInvoiceItem>();

    public DbSet<Quotation> Quotations => Set<Quotation>();

    public DbSet<QuotationItem> QuotationItems => Set<QuotationItem>();

    public DbSet<QuotationPaymentTerm> QuotationPaymentTerms => Set<QuotationPaymentTerm>();

    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public DbSet<Role> Roles => Set<Role>();

    public DbSet<Service> Services => Set<Service>();

    public DbSet<Supplier> Suppliers => Set<Supplier>();

    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(NamaaDbContext).Assembly);
    }

    public void UseExpectedRowVersion(byte[] rowVersion)
    {
        ArgumentNullException.ThrowIfNull(rowVersion);
        _expectedRowVersion = rowVersion.ToArray();
    }

    public void ClearExpectedRowVersion() => _expectedRowVersion = null;

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        ApplyExpectedRowVersion();
        return base.SaveChangesAsync(cancellationToken);
    }

    private void ApplyExpectedRowVersion()
    {
        if (_expectedRowVersion is null)
        {
            return;
        }
        var modifiedRowVersionEntries = ChangeTracker.Entries()
                            .Where(entry => entry.State == EntityState.Modified)
                            .Where(
            entry =>
                            {
                                var rowVersionProperty = entry.Metadata.FindProperty("RowVersion");
                                return rowVersionProperty?.IsConcurrencyToken == true
                                                            && rowVersionProperty.ClrType == typeof(byte[]);
                            }
        )
                .ToList();
        if (modifiedRowVersionEntries.Count > 1)
        {
            throw new InvalidOperationException(
                $"The active concurrency token can target exactly one modified RowVersion root, " +
                $"but {modifiedRowVersionEntries.Count} were found. " +
                "A command must modify only one RowVersion-enabled root."
            );
        }
        if (modifiedRowVersionEntries.Count == 1)
        {
            modifiedRowVersionEntries[0].Property("RowVersion").OriginalValue =
                _expectedRowVersion.ToArray();
        }
    }
}
