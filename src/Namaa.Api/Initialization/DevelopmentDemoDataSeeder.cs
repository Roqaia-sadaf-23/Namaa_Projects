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
    IServiceProvider services,
    IHttpContextAccessor httpContextAccessor,
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<DevelopmentDemoDataSeeder> logger)
{
    public const string CodePrefix = "NAMAA-DEMO-";
    public const string EmailDomain = "namaa-demo.example";
    public const string ServerNameSetting = "DemoData:ServerName";
    private const string CompletionCode = CodePrefix + "BR-005";
    private const string CompletionAddress = "بيانات نماء التجريبية • الإصدار 1";
    private static readonly string[] LocalHosts = [".", "(local)", "(localdb)", "localhost", "127.0.0.1", "::1", "[::1]"];
    private static readonly string[] SystemDatabases = ["master", "model", "msdb", "tempdb"];

    public static bool IsEnabled(IHostEnvironment environment, IConfiguration configuration) =>
        environment.IsDevelopment() && configuration.GetValue<bool>("DemoData:Enabled");

    public void ValidateTarget()
    {
        if (!IsEnabled(environment, configuration))
            return;

        var connection = new SqlConnectionStringBuilder(db.Database.GetConnectionString());
        var server = connection.DataSource;
        var host = server.Split('\\', ',')[0];
        var configuredServer = configuration[ServerNameSetting]?.Trim();
        var allowedHost = LocalHosts.Contains(host, StringComparer.OrdinalIgnoreCase) ||
            (!string.IsNullOrWhiteSpace(configuredServer) &&
             string.Equals(host, configuredServer, StringComparison.OrdinalIgnoreCase));
        var expectedDatabase = configuration["DemoData:DatabaseName"];
        if (!allowedHost || !string.IsNullOrEmpty(connection.FailoverPartner) ||
            string.IsNullOrWhiteSpace(expectedDatabase) ||
            !string.Equals(connection.InitialCatalog, expectedDatabase, StringComparison.OrdinalIgnoreCase) ||
            SystemDatabases.Contains(expectedDatabase, StringComparer.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Demo data requires a loopback/LocalDB SQL Server or an explicit DemoData:ServerName matching the connection host, plus a DemoData:DatabaseName matching the development catalog.");
        }
    }

    // Returns true only when this call commits a new dataset.
    public async Task<bool> SeedAsync(CancellationToken cancellationToken = default)
    {
        if (!IsEnabled(environment, configuration))
            return false;

        ValidateTarget();
        var originalContext = httpContextAccessor.HttpContext;
        var commitStarted = false;
        var runStarted = false;
        var generatedFileKeys = new HashSet<string>(StringComparer.Ordinal);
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

            // The marker is committed atomically with the dataset and its audit records.
            var marker = await db.Branches.AsNoTracking()
                .SingleOrDefaultAsync(branch => branch.BranchCode == CompletionCode, cancellationToken);
            if (marker is not null)
            {
                if (marker.Address != CompletionAddress)
                    throw new InvalidOperationException("The demo dataset completion code is already in use.");

                LogAlreadyInitialized(logger);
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

            var run = new SeedRun(db, sender, passwordHasher, actors[0].Id, generatedFileKeys,
                DateTime.UtcNow.Date, cancellationToken);
            runStarted = true;
            await run.PopulateAsync(password);
            commitStarted = true;
            await transaction.CommitAsync(cancellationToken);
            LogInitialized(logger);
            return true;
        }
        catch
        {
            // An uncertain commit outcome must not remove files that may now be referenced.
            if (runStarted && !commitStarted)
            {
                // Include uploads in the current project if it failed before finishing its batch.
                generatedFileKeys.UnionWith(db.ChangeTracker.Entries<ProjectFile>()
                    .Select(file => file.Entity.StorageKey));
                foreach (var key in generatedFileKeys)
                {
                    try
                    {
                        var storage = services.GetRequiredService<IFileStorage>();
                        await storage.DeleteAsync(key, CancellationToken.None);
                    }
                    catch (Exception cleanupError)
                    {
                        LogUploadCleanupFailed(logger, cleanupError);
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

    [LoggerMessage(Level = LogLevel.Information, Message = "Development demo data is already initialized")]
    private static partial void LogAlreadyInitialized(ILogger logger);

    [LoggerMessage(Level = LogLevel.Information, Message = "Development demo data initialization completed")]
    private static partial void LogInitialized(ILogger logger);

    [LoggerMessage(Level = LogLevel.Warning, Message = "Could not remove a demo upload after rollback")]
    private static partial void LogUploadCleanupFailed(ILogger logger, Exception exception);

    private sealed partial class SeedRun(
        NamaaDbContext db,
        ISender sender,
        IPasswordHasher hasher,
        long administratorId,
        HashSet<string> generatedFileKeys,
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

        public async Task PopulateAsync(string password)
        {
            var staff = await SeedStaffAsync(password);
            var (customers, services, quotations) = await SeedSalesAsync();
            var projects = await SeedProjectsAsync(staff, customers, quotations);
            var (branches, centers, accounts) = await SeedAccountingSetupAsync();
            var postedPurchases = await SeedProcurementAsync(projects);
            await SeedFinanceAsync(projects, services, branches, centers, accounts, postedPurchases);
        }
    }
}
