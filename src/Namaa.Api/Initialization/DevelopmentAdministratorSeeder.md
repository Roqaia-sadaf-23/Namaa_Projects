# Local Development Administrator bootstrap

The API can initialize one Administrator account when it starts in the `Development` environment. The bootstrap runs only when both `BootstrapAdministrator:Email` and `BootstrapAdministrator:Password` are configured. It uses the existing ASP.NET Core password hasher and the normal JWT login endpoint; it does not bypass authentication or authorization.

Configure the credentials with User Secrets (recommended):

```powershell
dotnet user-secrets set "BootstrapAdministrator:Email" "admin@namaa.local" --project src/Namaa.Api
dotnet user-secrets set "BootstrapAdministrator:Password" "<choose-a-strong-local-password>" --project src/Namaa.Api
```

The optional display name can be set with `BootstrapAdministrator:FullName`; otherwise it is `Namaa Administrator`. Environment variable equivalents are `BootstrapAdministrator__Email`, `BootstrapAdministrator__Password`, and `BootstrapAdministrator__FullName`.

Start the API with its Development profile:

```powershell
dotnet run --project src/Namaa.Api --launch-profile http
```

On startup, the initializer creates the `Administrator` role if it is missing. It creates an active account only when the configured email is unused. Existing user and role records are preserved. If the email already belongs to a different or inactive account, or the existing Administrator password does not match the configured password, startup fails without changing that account. Repeated starts with the same credentials do not create duplicates.

To sign in, use the configured email and password at the Namaa login page. To inspect the local values, run `dotnet user-secrets list --project src/Namaa.Api` in a private local terminal; do not copy the password into source control or logs.

Remove the two `BootstrapAdministrator` secrets (or corresponding environment variables) after the account has been initialized if you do not want them loaded on future starts. The active account and role remain in the database. The initializer never runs in Production, Staging, Testing, or other non-Development environments.
