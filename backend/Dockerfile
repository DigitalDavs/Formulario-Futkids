# Contenedor del BACK: API en C# con .NET 8.

# 1) Compilar
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS compilar
WORKDIR /src
COPY Backend.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app --no-restore

# 2) Ejecutar
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=compilar /app .
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "Backend.dll"]
