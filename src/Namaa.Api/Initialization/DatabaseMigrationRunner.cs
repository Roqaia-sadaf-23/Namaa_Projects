using System.Globalization;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Namaa.Infrastructure.Persistence;

namespace Namaa.Api.Initialization;

public sealed partial class DatabaseMigrationRunner(
    NamaaDbContext dbContext,
    IConfiguration configuration,
    ILogger<DatabaseMigrationRunner> logger)
{
    private const string LockResourcePrefix = "Namaa.DatabaseMigrations.";

    public async Task RunAsync(CancellationToken cancellationToken = default)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");
        }

        var target = new SqlConnectionStringBuilder(connectionString);
        if (string.IsNullOrWhiteSpace(target.InitialCatalog))
        {
            throw new InvalidOperationException("The migration connection string must name a database.");
        }

        var lockConnectionString = new SqlConnectionStringBuilder(connectionString)
        {
            InitialCatalog = "master"
        }.ConnectionString;
        var lockResource = LockResourcePrefix + target.InitialCatalog;

        await using var lockConnection = new SqlConnection(lockConnectionString);
        await lockConnection.OpenAsync(cancellationToken);
        await AcquireLockAsync(lockConnection, lockResource, cancellationToken);

        try
        {
            var pending = await dbContext.Database.GetPendingMigrationsAsync(cancellationToken);
            var pendingMigrations = pending.ToArray();
            if (pendingMigrations.Length == 0)
            {
                LogNoPendingMigrations(logger);
                return;
            }

            LogApplyingMigrations(logger, pendingMigrations.Length);
            await dbContext.Database.MigrateAsync(cancellationToken);
        }
        finally
        {
            await ReleaseLockAsync(lockConnection, lockResource, CancellationToken.None);
        }
    }

    private static async Task AcquireLockAsync(
        SqlConnection connection,
        string resource,
        CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText =
            """
            DECLARE @result int;
            EXEC @result = sys.sp_getapplock
                @Resource = @resource,
                @LockMode = N'Exclusive',
                @LockOwner = N'Session',
                @LockTimeout = 60000;
            SELECT @result;
            """;
        command.Parameters.AddWithValue("@resource", resource);
        var result = Convert.ToInt32(
            await command.ExecuteScalarAsync(cancellationToken),
            CultureInfo.InvariantCulture);
        if (result < 0)
        {
            throw new InvalidOperationException($"Could not acquire the database migration lock (SQL result {result}).");
        }
    }

    private static async Task ReleaseLockAsync(
        SqlConnection connection,
        string resource,
        CancellationToken cancellationToken)
    {
        await using var command = connection.CreateCommand();
        command.CommandText =
            "EXEC sys.sp_releaseapplock @Resource = @resource, @LockOwner = N'Session';";
        command.Parameters.AddWithValue("@resource", resource);
        await command.ExecuteNonQueryAsync(cancellationToken);
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "No pending database migrations were found")]
    private static partial void LogNoPendingMigrations(ILogger logger);

    [LoggerMessage(
        Level = LogLevel.Information,
        Message = "Applying {MigrationCount} database migration(s)")]
    private static partial void LogApplyingMigrations(
        ILogger logger,
        int migrationCount);
}
