FROM node:22-alpine AS build
WORKDIR /app

COPY src/Namaa.Web/package.json src/Namaa.Web/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY src/Namaa.Web/ ./
RUN npm run build -- --configuration production

FROM nginxinc/nginx-unprivileged:1.29-alpine AS final
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/namaa-web/browser /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD ["wget", "--quiet", "--tries=1", "--spider", "http://127.0.0.1:8080/nginx-health"]
