using MediatR;
using Namaa.Application.Invoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Invoices.Commands.CreateInvoice;

public sealed record CreateInvoiceCommand(
    string InvoiceNumber,
    DateTime IssueDate,
    DateTime? DueDate,
    long? ProjectId,
    long? CustomerId,
    string? Notes
) : IRequest<Result<InvoiceDto>>;
