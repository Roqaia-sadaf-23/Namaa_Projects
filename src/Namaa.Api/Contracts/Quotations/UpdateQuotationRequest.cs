namespace Namaa.Api.Contracts.Quotations;

public sealed record UpdateQuotationRequest(
    string Title,
    DateTime IssueDate,
    DateTime? ValidUntil,
    string? Notes,
    string? Terms,
    string RowVersion
);
