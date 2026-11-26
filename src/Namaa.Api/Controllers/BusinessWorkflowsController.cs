using MediatR;
using Microsoft.AspNetCore.Mvc;
using Namaa.Api.Contracts.Workflows;
using Namaa.Api.Extensions;

namespace Namaa.Api.Controllers;

[ApiController]
[Route("api")]
public sealed class BusinessWorkflowsController(
ISender sender
) : ControllerBase
{
    [HttpPost("quotations/{id:long}/send")]
    public async Task<IActionResult> SendQuotation(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.Quotations.Commands.SendQuotation.SendQuotationCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
    .ToActionResult(this);

    [HttpPost("quotations/{id:long}/approve")]
    public async Task<IActionResult> ApproveQuotation(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.Quotations.Commands.ApproveQuotation.ApproveQuotationCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("quotations/{id:long}/reject")]
    public async Task<IActionResult> RejectQuotation(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.Quotations.Commands.RejectQuotation.RejectQuotationCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("quotations/{id:long}/cancel")]
    public async Task<IActionResult> CancelQuotation(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.Quotations.Commands.CancelQuotation.CancelQuotationCommand(id, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("invoices/{id:long}/issue")]
    public async Task<IActionResult> IssueInvoice(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(new Namaa.Application.Invoices.Commands.IssueInvoice.IssueInvoiceCommand(id, request.RowVersion), cancellationToken))
        .ToActionResult(this);

    [HttpPost("invoices/{id:long}/cancel")]
    public async Task<IActionResult> CancelInvoice(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(new Namaa.Application.Invoices.Commands.CancelInvoice.CancelInvoiceCommand(id, request.RowVersion), cancellationToken))
        .ToActionResult(this);

    [HttpPost("payments/{id:long}/post")]
    public async Task<IActionResult> PostPayment(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.Payments.Commands.PostPayment.PostPaymentCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("payments/{id:long}/cancel")]
    public async Task<IActionResult> CancelPayment(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(new Namaa.Application.Payments.Commands.CancelPayment.CancelPaymentCommand(id, request.RowVersion), cancellationToken))
        .ToActionResult(this);

    [HttpPost("payment-vouchers/{id:long}/post")]
    public async Task<IActionResult> PostVoucher(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.PaymentVouchers.Commands.PostPaymentVoucher.PostPaymentVoucherCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("payment-vouchers/{id:long}/cancel")]
    public async Task<IActionResult> CancelVoucher(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.PaymentVouchers.Commands.CancelPaymentVoucher.CancelPaymentVoucherCommand(id, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("purchase-invoices/{id:long}/post")]
    public async Task<IActionResult> PostPurchaseInvoice(
        long id,
        TimestampRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.PurchaseInvoices.Commands.PostPurchaseInvoice.PostPurchaseInvoiceCommand(id, request.At, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);

    [HttpPost("purchase-invoices/{id:long}/cancel")]
    public async Task<IActionResult> CancelPurchaseInvoice(
        long id,
        ConcurrencyRequest request,
        CancellationToken cancellationToken
    ) => (await sender.Send(
        new Namaa.Application.PurchaseInvoices.Commands.CancelPurchaseInvoice.CancelPurchaseInvoiceCommand(id, request.RowVersion),
        cancellationToken
    ))
        .ToActionResult(this);
}
