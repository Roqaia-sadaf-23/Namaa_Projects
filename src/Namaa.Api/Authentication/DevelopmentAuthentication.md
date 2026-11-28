# Local development authentication

The API defaults to JWT bearer authentication. The temporary local identity is disabled unless both conditions are met:

1. The API environment is `Development`.
2. `DevelopmentAuthentication:Enabled` is explicitly set to `true`.

The local identity is bound to an existing active Administrator account. Set `DevelopmentAuthentication:AdministratorEmail` to that account's email. The handler checks the current account and role in the database for every marked API request; missing, inactive, or non-Administrator accounts remain unauthenticated. Requests must have a loopback client address and a `localhost`, `127.0.0.1`, or `::1` host. Normal JWT requests continue through the JWT bearer handler.

For a local PowerShell session, set the non-secret settings before starting the API:

```powershell
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:DevelopmentAuthentication__Enabled = 'true'
$env:DevelopmentAuthentication__AdministratorEmail = 'your-existing-admin@example.test'
dotnet run --project src/Namaa.Api
```

For the Angular development server, open the browser console on the local Namaa app and run:

```js
localStorage.setItem('namaa.developmentAuthentication', 'enabled');
location.reload();
```

The browser flag is honored only by Angular's development build on a loopback hostname. The app then sends the development request marker to same-origin `/api` requests; it does not store or fabricate tokens.

To return to normal JWT authentication, set `DevelopmentAuthentication__Enabled` to `false` (or remove it), clear `DevelopmentAuthentication__AdministratorEmail`, and restart the API. In the browser run `localStorage.removeItem('namaa.developmentAuthentication')` and reload. The Angular login page and JWT flow remain available.
