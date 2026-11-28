namespace Namaa.Api.Contracts.Workflows;

public sealed record TimestampRequest(DateTime At, string RowVersion);
