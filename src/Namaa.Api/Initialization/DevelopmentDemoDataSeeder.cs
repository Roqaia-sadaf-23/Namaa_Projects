using System.Globalization;
using System.Security.Claims;
using MediatR;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Namaa.Application.Abstractions.Authentication;
using Namaa.Application.Abstractions.FileStorage;
using Namaa.Application.Common.Authorization;
using Namaa.Domain.Common.Results;
using Namaa.Domain.Entities;
using Namaa.Infrastructure.Persistence;

namespace Namaa.Api.Initialization;

public sealed partial class DevelopmentDemoDataSeeder(
    NamaaDbContext db,
    ISender sender,
    IPasswordHasher passwordHasher,
    IFileStorage storage,
    IHttpContextAccessor httpContextAccessor,
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<DevelopmentDemoDataSeeder> logger)
{
    public const string CodePrefix = "NAMAA-DEMO-";
    public const string EmailDomain = "namaa-demo.example";
    private const string CompletionCode = CodePrefix + "BR-005";
    private const string CompletionAddress = "بيانات نماء التجريبية • الإصدار 1";

    private bool Enabled => environment.IsDevelopment() && configuration.GetValue<bool>("DemoData:Enabled");

    public void ValidateTarget()
    {
        if (!Enabled)
            return;

        var connection = new SqlConnectionStringBuilder(db.Database.GetConnectionString());
        var server = connection.DataSource;
        var host = server.Split('\\', ',')[0];
        var localHosts = new[] { ".", "(local)", "(localdb)", "localhost", "127.0.0.1", "::1", "[::1]" };
        var local = localHosts.Contains(host, StringComparer.OrdinalIgnoreCase);
        var expectedDatabase = configuration["DemoData:DatabaseName"];
        if (!local || !string.IsNullOrEmpty(connection.FailoverPartner) ||
            string.IsNullOrWhiteSpace(expectedDatabase) ||
            !string.Equals(connection.InitialCatalog, expectedDatabase, StringComparison.OrdinalIgnoreCase) ||
            new[] { "master", "model", "msdb", "tempdb" }.Contains(expectedDatabase, StringComparer.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Demo data requires a loopback or LocalDB SQL Server and an explicit DemoData:DatabaseName matching the development catalog.");
        }
    }

    // Returns true only when this call commits a new dataset.
    public async Task<bool> SeedAsync(CancellationToken cancellationToken = default)
    {
        if (!Enabled)
            return false;

        ValidateTarget();
        var originalContext = httpContextAccessor.HttpContext;
        var commitStarted = false;
        var generatedFileKeys = new List<string>();
        try
        {
            await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
            await db.Database.ExecuteSqlRawAsync(
                """
                DECLARE @result int;
                EXEC @result = sp_getapplock
                    @Resource = N'Namaa.DevelopmentDemoData', @LockMode = N'Exclusive',
                    @LockOwner = N'Transaction', @LockTimeout = 10000;
                IF @result < 0 THROW 51000, 'Could not acquire the demo data initialization lock.', 1;
                """, cancellationToken);

            // The fifth branch is written last, atomically with the dataset and its audit records.
            var marker = await db.Branches.AsNoTracking()
                .SingleOrDefaultAsync(branch => branch.BranchCode == CompletionCode, cancellationToken);
            if (marker is not null)
            {
                if (marker.Address != CompletionAddress)
                    throw new InvalidOperationException("The demo dataset completion code is already in use.");

                logger.LogInformation("Development demo data is already initialized");
                return false;
            }

            var email = configuration["DemoData:AdministratorEmail"] ??
                configuration[DevelopmentAdministratorSeeder.EmailSetting];
            var administrators = db.Users.AsNoTracking()
                .Where(user => user.IsActive && user.Role.Name == RoleNames.Administrator);
            if (!string.IsNullOrWhiteSpace(email))
                administrators = administrators.Where(user => user.Email == email.Trim());

            var actors = await administrators.Take(2).ToListAsync(cancellationToken);
            if (actors.Count != 1)
                throw new InvalidOperationException("Demo data requires one existing active Administrator. Set DemoData:AdministratorEmail if needed.");

            var password = configuration["DemoData:UserPassword"];
            if (string.IsNullOrWhiteSpace(password) || password.Length is < 12 or > 1024 ||
                passwordHasher.Verify(password, actors[0].PasswordHash))
                throw new InvalidOperationException("Configure a separate DemoData:UserPassword of 12 to 1024 characters through User Secrets or an environment variable.");

            httpContextAccessor.HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(
                [
                    new Claim(ClaimTypes.NameIdentifier, actors[0].Id.ToString(CultureInfo.InvariantCulture)),
                    new Claim(ClaimTypes.Role, RoleNames.Administrator)
                ], nameof(DevelopmentDemoDataSeeder)))
            };

            var run = new SeedRun(db, sender, passwordHasher, storage, actors[0].Id, generatedFileKeys,
                DateTime.UtcNow.Date, cancellationToken);
            await run.PopulateAsync(password);
            commitStarted = true;
            await transaction.CommitAsync(cancellationToken);
            logger.LogInformation("Development demo data initialization completed");
            return true;
        }
        catch
        {
            // An uncertain commit outcome must not remove files that may now be referenced.
            if (!commitStarted)
            {
                foreach (var key in generatedFileKeys)
                {
                    try { await storage.DeleteAsync(key, CancellationToken.None); }
                    catch (Exception cleanupError)
                    {
                        logger.LogWarning(cleanupError, "Could not remove a demo upload after rollback");
                    }
                }
            }

            db.ChangeTracker.Clear();
            throw;
        }
        finally
        {
            httpContextAccessor.HttpContext = originalContext;
        }
    }

    private sealed partial class SeedRun(
        NamaaDbContext db,
        ISender sender,
        IPasswordHasher hasher,
        IFileStorage storage,
        long administratorId,
        List<string> generatedFileKeys,
        DateTime today,
        CancellationToken ct)
    {
        private async Task<T> Send<T>(IRequest<Result<T>> command)
        {
            var result = await sender.Send(command, ct);
            if (result.IsFailure)
                throw new InvalidOperationException($"Demo operation {command.GetType().Name} failed ({result.Error.Code}).");
            return result.Value;
        }

        private static string Code(string kind, int index) =>
            FormattableString.Invariant($"{CodePrefix}{kind}-{index + 1:000}");

        private async Task PopulateAsync(string password)
        {
            var staff = await SeedStaffAsync(password);
            var (customers, services, quotations) = await SeedSalesAsync();
            var projects = await SeedProjectsAsync(staff, customers, quotations);
            var (branches, centers, accounts) = await SeedAccountingSetupAsync();
            var postedPurchases = await SeedProcurementAsync(projects);
            await SeedFinanceAsync(projects, services, branches, centers, accounts, postedPurchases);
            await Send(new CreateBranchCommand(CompletionCode, "فرع أبها", CompletionAddress, "أبها"));
        }
    }
}
