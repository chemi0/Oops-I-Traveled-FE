# Tour Sales Feature - Backend Implementation Guide

## Overview
Kompletna implementacija funkcionalnosti prodaje tura na frontendu. Backend mora da implementira odgovarajuće endpointe.

---

## 🎯 Funkcionalnosti

### Za AUTORA:
- ✅ Kreiranje prodaje (lista tura, datum od-do, % popusta)
- ✅ Izmena prodaje
- ✅ Brisanje prodaje
- ✅ Pregled svih prodaja

### Za TURISTE:
- ✅ Prikaz tura sa popustom (precrtana stara cena, nova cena sa badge-om)
- ✅ Filtriranje tura koje su na popustu
- ✅ Sortiranje po % popusta (opadajuće/rastuće)
- ✅ Kupovina čuva cenu sa popustom

---

## 📋 Backend API Endpoints

### 1. **Sales Management (Author)**

#### GET `/api/author/sales`
- Vraća sve prodaje kreirane od strane ulogovanog autora
- Response: `PagedResults<TourSale>`

```json
{
  "results": [
    {
      "id": 1,
      "authorId": 5,
      "name": "Summer Sale 2026",
      "tourIds": [10, 15, 20],
      "startDate": "2026-01-15T00:00:00",
      "endDate": "2026-01-29T23:59:59",
      "discountPercentage": 20
    }
  ],
  "totalCount": 1
}
```

#### GET `/api/author/sales/{id}`
- Vraća detalje jedne prodaje
- Response: `TourSale`

#### POST `/api/author/sales`
- Kreira novu prodaju
- Request Body:
```json
{
  "name": "Summer Sale 2026",
  "tourIds": [10, 15, 20],
  "startDate": "2026-01-15T00:00:00",
  "endDate": "2026-01-29T23:59:59",
  "discountPercentage": 20
}
```
- Response: `TourSale` (sa generisanim ID)
- **Validacije:**
  - `tourIds` ne sme biti prazno
  - Sve ture moraju pripadati autoru
  - `endDate` max 14 dana od `startDate`
  - `discountPercentage` između 1-100

#### PUT `/api/author/sales/{id}`
- Ažurira postojeću prodaju
- Request Body: isti kao POST
- Response: `TourSale`

#### DELETE `/api/author/sales/{id}`
- Briše prodaju
- Response: 204 No Content

---

### 2. **Tour Listing (Tourist)**

#### GET `/api/tourist/tours`
**VAŽNO: Backend mora da uključi informacije o aktivnoj prodaji u Tour objekte!**

Response: `PagedResults<Tour>` gde svaki Tour ima:
```json
{
  "id": 10,
  "title": "Danube Adventure",
  "description": "...",
  "price": 80.00,
  "originalPrice": 100.00,
  "status": 1,
  "isOnSale": true,
  "saleDiscountPercentage": 20,
  "saleId": 1,
  "saleName": "Summer Sale 2026",
  ...
}
```

**Backend logika:**
- Proveri da li postoji aktivna prodaja za ovu turu (trenutni datum između startDate i endDate)
- Ako postoji:
  - `isOnSale = true`
  - `saleDiscountPercentage = sale.discountPercentage`
  - `originalPrice = tour.BasePrice` (originalna cena)
  - `price = originalPrice * (1 - discountPercentage/100)` (nova cena sa popustom)
  - `saleId = sale.Id`
  - `saleName = sale.Name`
- Ako ne postoji:
  - `isOnSale = false`
  - `price = tour.BasePrice` (originalna cena)

#### GET `/api/tourist/tours/on-sale` (OPCIONO)
- Vraća samo ture koje su trenutno na prodaji
- Response: `PagedResults<Tour>` (sa sale poljima popunjenim)

---

### 3. **Shopping Cart (Tourist)**

#### Endpoint `/api/tourist/cart/add/{tourId}`
**KRITIČNO: Prilikom dodavanja u korpu, čuvaj TRENUTNU cenu (sa popustom ako postoji)!**

Backend logika:
```csharp
// Primer C# logike
var tour = await _tourRepository.GetById(tourId);
var activeSale = await _saleRepository.GetActiveSaleForTour(tourId, DateTime.Now);

decimal priceToSave;
if (activeSale != null) {
    priceToSave = tour.Price * (1 - activeSale.DiscountPercentage / 100m);
} else {
    priceToSave = tour.Price;
}

// Sačuvaj priceToSave u OrderItem
```

#### GET `/api/tourist/cart`
Response:
```json
{
  "items": [
    {
      "tourId": 10,
      "tourName": "Danube Adventure",
      "price": 80.00  // ⬅️ Cena sa popustom (ako je bila na popustu kad je dodata)
    }
  ],
  "totalPrice": 80.00
}
```

#### POST `/api/tourist/cart/checkout`
- Kreira TourPurchaseToken-e sa cenom koja je u korpi (SA POPUSTOM)
- Response: `List<TourPurchaseToken>`

---

## 🗂️ Database Schema Suggestions

### TourSale tabla
```sName NVARCHAR(200) NOT NULL,
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    DiscountPercentage DECIMAL(5,2) NOT NULL,
    CONSTRAINT FK_TourSales_Author FOREIGN KEY (AuthorId) REFERENCES Users(Id),
    CONSTRAINT CK_TourSales_Discount CHECK (DiscountPercentage BETWEEN 1 AND 100
    StartDate DATETIME NOT NULL,
    EndDate DATETIME NOT NULL,
    DiscountPercentage DECIMAL(5,2) NOT NULL,
    CONSTRAINT FK_TourSales_Author FOREIGN KEY (AuthorId) REFERENCES Users(Id)
);
```

### TourSaleTours (Many-to-Many)
```sql
CREATE TABLE TourSaleTours (
    TourSaleId INT NOT NULL,
    TourId INT NOT NULL,
    PRIMARY KEY (TourSaleId, TourId),
    CONSTRAINT FK_TourSaleTours_Sale FOREIGN KEY (TourSaleId) REFERENCES TourSales(Id),
    CONSTRAINT FK_TourSaleTours_Tour FOREIGN KEY (TourId) REFERENCES Tours(Id)
);
```

### OrderItem (Ažuriranje)
```sql
ALTER TABLE OrderItems
ADD PurchasePrice DECIMAL(10,2) NOT NULL; -- Cena u momentu kupovine (sa popustom)
```

---

## ✅ Frontend Files Created/Modified

### Novi fajlovi:
- `tour-sale.model.ts` - Model za prodaju
- `sales-list.component.*` - Lista prodaja (autor)
- `sale-form.component.*` - Forma za kreiranje/izmenu (autor)

### Izmenjeni fajlovi:
- `tour.model.ts` - Dodao `onSale`, `salePercentage`, `discountedPrice`
- `tour-authoring.service.ts` - CRUD metode za sales
- `tour-execution.service.ts` - Dodao `getToursOnSale()`
- `tours-browser.component.*` - Filter, sort, prikaz popusta
- `available-tours.component.*` - Prikaz popusta
- `shopping-cart.model.ts` - Komentari
- `app-routing.module.ts` - 3 nove rute
- `navbar.component.html` - Link za "Tour Sales"

---

## 🚀 Test Scenario

1. **Autor kreira prodaju:**
   - Login kao autor
   - Navigacija: My Tours → Tour Sales → Create Sale
   - Odabir tura, period (max 2 nedelje), popust 20%
   - Sačuvaj

2. **Turista vidi popust:**
   - Login kao turista
   - Browse Tours
   - Vidi ture sa badge "-20%" i precrtanom cenom
   - Filter: "Show only tours on sale"
   - Sort: "Discount % (High to Low)"

3. **Kupovina sa popustom:**
   - Dodaj turu u korpu
   - Proveri da cena u korpi odražava popust
   - Checkout
   - Token ima cenu sa popustom

---

## ⚠️ Važna napomena

**Backend MORA da:**
1. Pri GET `/api/tourist/tours` računa i uključuje `onSale`, `salePercentage`, `discountedPrice`
2. Pri dodavanju u korpu čuva trenutnu cenu (sa popustom)
3. Pri checkout-u kreira token sa cenom iz korpe (ne originalnom cenom)

**Ne sme da:**
- Menja cenu ako se prodaja kasnije promeni/obriše (fiksiraj cenu pri dodavanju u korpu)
- Prikazuje prodaje koje su istekle (proveri `DateTime.Now` između `startDate` i `endDate`)
