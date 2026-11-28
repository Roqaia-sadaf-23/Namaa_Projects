using MediatR;
using Namaa.Application.Accounts.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Accounts.Queries.GetAccounts;

public sealed record GetAccountsQuery : IRequest<Result<IReadOnlyList<AccountDto>>>;
