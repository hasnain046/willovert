FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 5000
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["SmartOffer.API/SmartOffer.API.csproj", "SmartOffer.API/"]
COPY ["SmartOffer.Application/SmartOffer.Application.csproj", "SmartOffer.Application/"]
COPY ["SmartOffer.Domain/SmartOffer.Domain.csproj", "SmartOffer.Domain/"]
COPY ["SmartOffer.Infrastructure/SmartOffer.Infrastructure.csproj", "SmartOffer.Infrastructure/"]
RUN dotnet restore "SmartOffer.API/SmartOffer.API.csproj"
COPY . .
WORKDIR "/src/SmartOffer.API"
RUN dotnet build "SmartOffer.API.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "SmartOffer.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SmartOffer.API.dll"]
