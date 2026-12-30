FROM node:22-slim AS ui
WORKDIR /ui
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Not "npm run build": its postbuild step rsyncs outside this stage
RUN npx tsc && npx vite build

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS api
WORKDIR /src
COPY . .
RUN dotnet publish VideoPlayer.WebAPI/VideoPlayer.WebAPI.csproj -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:8.0
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg
WORKDIR /app
COPY --from=api /out .
COPY --from=ui /ui/dist ./wwwroot
ENV ASPNETCORE_HTTP_PORTS=5000
ENV ConnectionStrings__Database="DataSource=/data/library.db"
VOLUME /data
EXPOSE 5000
ENTRYPOINT ["dotnet", "VideoPlayer.WebAPI.dll"]
