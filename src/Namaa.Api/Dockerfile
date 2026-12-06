FROM mcr.microsoft.com/dotnet/sdk:8.0-bookworm-slim AS build
WORKDIR /src

COPY Directory.Build.props ./
COPY src/Namaa.Domain/Namaa.Domain.csproj src/Namaa.Domain/
COPY src/Namaa.Application/Namaa.Application.csproj src/Namaa.Application/
COPY src/Namaa.Infrastructure/Namaa.Infrastructure.csproj src/Namaa.Infrastructure/
COPY src/Namaa.Api/Namaa.Api.csproj src/Namaa.Api/
RUN dotnet restore src/Namaa.Api/Namaa.Api.csproj

COPY src/ src/
RUN dotnet publish src/Namaa.Api/Namaa.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0-bookworm-slim AS final
WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080 \
    DOTNET_EnableDiagnostics=0

COPY --from=build --chown=$APP_UID:$APP_UID /app/publish ./
COPY --chmod=755 docker/backend-healthcheck.sh /usr/local/bin/backend-healthcheck

USER root
RUN mkdir -p /app/data/uploads /app/logs \
    && chown -R "$APP_UID:$APP_UID" /app/data /app/logs
USER $APP_UID

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
    CMD ["/usr/local/bin/backend-healthcheck"]

ENTRYPOINT ["dotnet", "Namaa.Api.dll"]
