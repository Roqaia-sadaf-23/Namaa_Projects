# Docker setup

This guide runs the existing Namaa Projects application as four coordinated containers:

- `frontend`: Angular 20 production assets served by unprivileged Nginx on the host port. It joins the edge and internal networks.
- `backend`: ASP.NET Core 8 API on the private Docker network.
- `migrations`: a one-shot use of the backend image that applies EF Core migrations before the API starts.
- `sqlserver`: SQL Server 2022 with a persistent named volume.

The containerized SQL Server database is separate from any SQL Server or LocalDB database already installed on the host. The Compose configuration does not connect to, modify, or delete the existing local database. Do not replace the container connection string with a local database connection unless that is an intentional, backed-up operation.

## Prerequisites on Windows

1. Enable hardware virtualization in the computer firmware when it is not already enabled.
2. Install WSL 2 and a Linux distribution with `wsl --install` from an elevated PowerShell window, then restart Windows if requested.
3. Install Docker Desktop from the official Docker website.
4. In Docker Desktop, use the WSL 2 based engine and enable integration for the chosen WSL distribution.
5. Start Docker Desktop and confirm both commands succeed:

   ```powershell
   docker version
   docker compose version
   ```

Allocate enough memory for SQL Server, the .NET build, and the Angular build. Four GB is a practical minimum; more is preferable during parallel builds.

## Configure environment variables

From the repository root:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set at least:

- `SQLSERVER_SA_PASSWORD`: a strong SQL Server `sa` password. SQL Server enforces password complexity.
- `JWT_SIGNING_KEY`: at least 32 random bytes. Generate a value with:

  ```powershell
  [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
  ```

The committed `.env.example` contains no usable secret. `.env` is ignored by Git. Never put a production password, JWT signing key, or administrator password in a Dockerfile, image build argument, Compose file, or source-controlled settings file.

### Environment variable reference

| Variable | Required | Purpose |
|---|---:|---|
| `SQLSERVER_SA_PASSWORD` | Yes | SQL Server `sa` credential used by SQL Server and the API connection string. |
| `SQLSERVER_DATABASE` | No | Container database name; defaults to `NamaaProjects`. |
| `SQLSERVER_EDITION` | No | SQL Server edition/PID; defaults to `Developer`. Use an appropriately licensed value in production. |
| `ASPNETCORE_ENVIRONMENT` | No | API environment; defaults to `Production`. The development override forces `Development`. |
| `JWT_SIGNING_KEY` | Yes | HMAC signing key; must contain at least 32 bytes. |
| `JWT_ISSUER` | No | JWT issuer; defaults to `Namaa.Api`. |
| `JWT_AUDIENCE` | No | JWT audience; defaults to `Namaa.Clients`. |
| `JWT_ACCESS_TOKEN_MINUTES` | No | Access-token lifetime; defaults to 15 minutes. |
| `JWT_REFRESH_TOKEN_DAYS` | No | Refresh-token lifetime; defaults to 7 days. |
| `BOOTSTRAP_ADMIN_EMAIL` | Development only | Opt-in administrator bootstrap email. |
| `BOOTSTRAP_ADMIN_PASSWORD` | Development only | Opt-in administrator bootstrap password. |
| `BOOTSTRAP_ADMIN_FULL_NAME` | No | Development administrator display name. |
| `DEMO_DATA_ENABLED` | No | Explicit demo-data switch; defaults to `false` and is honored only in Development. |
| `DEMO_DATA_SERVER_NAME` | Demo only | Must exactly match the SQL connection host; defaults to `sqlserver`. |
| `DEMO_DATA_DATABASE_NAME` | Demo only | Must exactly match the development database catalog. |
| `DEMO_DATA_ADMIN_EMAIL` | Demo only | Existing active Administrator used as the seed actor. |
| `DEMO_DATA_USER_PASSWORD` | Demo only | Password for demo users; 12–1024 characters and different from the administrator password. |
| `FRONTEND_PORT` | No | Public host port; defaults to `8080`. |
| `BACKEND_PORT` | Development override only | Published API/debug port; defaults to `5035`. |
| `SQLSERVER_PORT` | Development override only | Published SQL port; defaults to `1433`. |

ASP.NET Core receives the assembled connection string through `ConnectionStrings__DefaultConnection`. Inside Docker it uses `sqlserver,1433`, never `localhost`. To use a different externally managed database, provide an environment-specific Compose override that replaces `ConnectionStrings__DefaultConnection`; do not edit or commit a secret-bearing connection string.

## Build and start

### Private, production-shaped topology

```powershell
docker compose up --build --detach
docker compose ps
```

Open `http://localhost:8080`, or the port selected by `FRONTEND_PORT`. Browser API requests remain relative (`/api`) and Nginx forwards them to `backend:8080`. The frontend alone joins a non-internal edge network for host port forwarding; service traffic uses the dedicated internal network. SQL Server and the backend have no host ports in the base configuration.

The base Compose file starts services in this order:

```text
sqlserver healthy -> migrations completed -> backend healthy -> frontend
```

The migration container acquires a SQL Server application lock, applies only pending EF Core migrations, and exits. Migration history is maintained in `__EFMigrationsHistory`.

### Development and local debugging

The development override publishes the API and SQL ports, joins those services to the edge network for local debugging, and runs the API in Development:

```powershell
docker compose -f compose.yaml -f compose.development.yaml up --build --detach
```

Development endpoints:

- Frontend: `http://localhost:8080`
- API: `http://localhost:5035`
- Swagger: `http://localhost:5035/swagger`
- Liveness: `http://localhost:5035/health/live`
- Database readiness: `http://localhost:5035/health/ready`
- SQL Server: `localhost,1433`

Change the corresponding variables in `.env` if a port is already in use.

## Database initialization and migrations

The initial migration represents the current EF Core model. It initializes a new container database without running the legacy `Database/NamaaDatabaseSchema.sql` script. No migration is generated at container startup.

To apply pending migrations manually and idempotently:

```powershell
docker compose run --rm migrations
```

To create a future migration after an intentional model change, use the existing .NET tooling from the repository root:

```powershell
dotnet ef migrations add <MigrationName> --project src/Namaa.Infrastructure/Namaa.Infrastructure.csproj --startup-project src/Namaa.Api/Namaa.Api.csproj --output-dir Persistence/Migrations
```

Review the generated migration before applying it. Never generate a migration merely to resolve an environment or connection error.

## Development administrator and demo data

Neither the administrator nor demo data is created in Production. For local Development:

1. Set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in `.env`.
2. Start with `compose.development.yaml`.
3. Sign in through the frontend with those credentials.

The administrator seeder is idempotent and refuses to change an existing account or password.

To add demo data, also configure:

```dotenv
DEMO_DATA_ENABLED=true
DEMO_DATA_SERVER_NAME=sqlserver
DEMO_DATA_DATABASE_NAME=NamaaProjects
DEMO_DATA_ADMIN_EMAIL=<same active administrator email>
DEMO_DATA_USER_PASSWORD=<a separate strong password of at least 12 characters>
```

Demo initialization is permitted only when all of these are true: the API environment is Development, the explicit switch is enabled, the configured server matches the connection host, and the configured database matches the connection catalog. The seeder uses a transaction and SQL application lock, recognizes its completion marker, does not delete existing records, and will not run in Production.

## Routine operations

View status and health:

```powershell
docker compose ps
```

Follow all logs or one service:

```powershell
docker compose logs --follow
docker compose logs --follow backend
docker compose logs --follow migrations
docker compose logs --follow sqlserver
```

Restart one service:

```powershell
docker compose restart backend
```

Rebuild after source or dependency changes:

```powershell
docker compose up --build --detach
```

Stop containers without losing data:

```powershell
docker compose down
```

`docker compose down` retains named volumes. Do not add `--volumes` unless permanent deletion of the container database and uploaded files is explicitly intended and separately approved.

## Back up the container database

Create a SQL Server backup inside the persistent SQL volume, then copy it to the host:

```powershell
docker compose exec sqlserver /bin/bash -c 'mkdir -p /var/opt/mssql/backup && SQLCMDPASSWORD="$MSSQL_SA_PASSWORD" /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b -Q "BACKUP DATABASE [NamaaProjects] TO DISK = N''/var/opt/mssql/backup/NamaaProjects.bak'' WITH INIT, CHECKSUM"'
$sqlContainer = docker compose ps -q sqlserver
docker cp "${sqlContainer}:/var/opt/mssql/backup/NamaaProjects.bak" .\NamaaProjects.bak
```

Replace the database name and file name when `SQLSERVER_DATABASE` is different. Store backups outside the Docker volume and protect them as sensitive business data.

## Restore a backup

Restoring replaces the target container database. Confirm the target, stop application traffic, and retain a separate current backup before proceeding:

```powershell
$sqlContainer = docker compose ps -q sqlserver
docker cp .\NamaaProjects.bak "${sqlContainer}:/var/opt/mssql/backup/NamaaProjects.bak"
docker compose stop frontend backend
docker compose exec sqlserver /bin/bash -c 'SQLCMDPASSWORD="$MSSQL_SA_PASSWORD" /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -b -Q "ALTER DATABASE [NamaaProjects] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; RESTORE DATABASE [NamaaProjects] FROM DISK = N''/var/opt/mssql/backup/NamaaProjects.bak'' WITH REPLACE, CHECKSUM; ALTER DATABASE [NamaaProjects] SET MULTI_USER"'
docker compose start backend frontend
```

This procedure targets only the named container database. For a backup created on a different SQL Server layout, inspect logical file names with `RESTORE FILELISTONLY` and use explicit `MOVE` clauses.

## Troubleshooting

### Docker daemon is unavailable

If `docker version` reports a missing named pipe or cannot connect, start Docker Desktop and wait for the Linux engine to report that it is running.

### SQL Server stays unhealthy

Check `docker compose logs sqlserver`. Common causes are insufficient Docker memory, an unsupported CPU/platform, or a password that does not meet SQL Server complexity rules.

Changing `SQLSERVER_SA_PASSWORD` in `.env` does not rewrite the `sa` password already stored in an existing SQL volume. Use the original password or perform an intentional SQL password rotation. Do not delete the volume as a troubleshooting shortcut.

### Migration service exits with an error

Inspect `docker compose logs migrations`. Confirm SQL Server is healthy, the database name is valid, and the password in `.env` matches the existing SQL volume. Migration failures prevent the backend from starting by design.

### A host port is already allocated

Change `FRONTEND_PORT`, `BACKEND_PORT`, or `SQLSERVER_PORT` in `.env`, then recreate the affected services.

### Frontend route returns 404 after refresh

Use the Nginx-served frontend port, not a static file server. The included Nginx configuration falls back to `index.html` for Angular client-side routes.

### API calls return 502

Run `docker compose ps` and confirm `backend` is healthy. Then inspect backend and frontend logs. The proxy deliberately resolves the private Compose service name `backend`; it should not be changed to `localhost`.

## Production preparation

The supplied Compose stack is production-shaped but is not a complete production platform. Before deployment:

- Terminate HTTPS at a trusted ingress/reverse proxy or configure a managed load balancer, redirect HTTP to HTTPS there, and pass correct forwarded headers. Compose disables API-level HTTPS redirection because the backend hop is private HTTP behind that ingress.
- Store SQL credentials, JWT signing keys, and other secrets in the deployment platform's secret manager. Environment files are for local operation, not production secret distribution.
- Replace SQL Server Developer edition with a correctly licensed production edition or managed SQL service.
- Pin base images to approved immutable digests and establish vulnerability scanning and patch updates.
- Use a trusted SQL Server TLS certificate and remove `TrustServerCertificate=True` when the environment supports certificate validation.
- Back up and test restoration regularly, including the uploaded-file volume.
- Add centralized logs, metrics, alerting, resource limits, and an external availability check.
- Keep the API and SQL Server private; publish only the TLS frontend/ingress.
- Provision the first Production administrator through a separately approved, auditable process. Development bootstrap credentials never run in Production.
- Review pending migrations and take a backup before each production release.

The included GitHub Actions workflow validates the Compose file and builds both images. It does not push images or deploy anything.
