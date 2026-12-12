using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Namaa.Api.Authorization;
using Namaa.Api.Contracts.Users;
using Namaa.Api.Extensions;
using Namaa.Application.Users.Commands.UpdateUser;
using Namaa.Application.Users.Commands.ApproveRegistration;
using Namaa.Application.Users.Queries.GetUserById;
using Namaa.Application.Users.Queries.GetUsers;

namespace Namaa.Api.Controllers;

[ApiController]
[Route("api/users")]
public sealed class UsersController(ISender sender) : ControllerBase
{
    [HttpPost("{id:long}/approve-registration")]
    [Authorize(Policy = AuthorizationPolicies.CanManageRoles)]
    public async Task<IActionResult> ApproveRegistration(long id, CancellationToken cancellationToken) =>
        (await sender.Send(new ApproveRegistrationCommand(id), cancellationToken)).ToActionResult(this);

    [HttpGet] 
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken) => (await sender.Send(new GetUsersQuery(), cancellationToken)).ToActionResult(this); 
    [HttpGet("{id:long}")] 
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken) => (await sender.Send(new GetUserByIdQuery(id), cancellationToken)).ToActionResult(this); 
    [HttpPut("{id:long}")] 
    public async Task<IActionResult>
        Update(long id, UpdateUserRequest request, CancellationToken cancellationToken) 
        => (await sender.Send(new UpdateUserCommand(id, request.RoleId, request.FullName, request.Email, request.PhoneNumber, request.IsActive, request.RowVersion), cancellationToken)).ToActionResult(this);
}
