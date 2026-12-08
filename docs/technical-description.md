# Teknisk beskrivelse af Café Guf

Café Guf er et bestillingssystem til en café. Tjenerne opretter bestillinger pr. bord, kan rette eller annullere dem, dele regningen op og lukke den. Køkkenet får besked, når en bestilling annulleres, eller en ret fjernes. Man logger ind med en firecifret adgangskode. Køkkenet har sin egen skærm, og ejeren kan se kvitteringer og dagens omsætning. Systemet er en Node.js server med et REST API og en enkel HTML frontend.

## Teknologi

| Del | Valg |
| --- | --- |
| Server | Node.js og Express 5, ES modules |
| Frontend | HTML, CSS og JavaScript med `fetch` |
| Data | MongoDB med Mongoose, når `MONGODB_URI` er sat. Ellers i hukommelsen (nulstilles når serveren genstartes) |
| Tests | Vitest og supertest |
| API test | Postman, kan også køres med newman |
| Kvalitet | ESLint med faste grænser |
| Tredjepart | Open-Meteo (vejr og luftkvalitet) |

## Kør projektet

```bash
npm install
npm start
```

Serveren starter på port 3000. En anden port kan sættes med miljøvariablen `PORT`. Frontenden åbnes på `http://localhost:3000`, og vejrsiden på `http://localhost:3000/weather`. Når serveren er startet med `npm start`, kræver alle sider undtagen login, at man er logget ind, og man sendes til `http://localhost:3000/login`, hvis man ikke er det.

Vil du gemme bestillinger i MongoDB, kopiér `.env.example` til `.env` og skriv adressen til databasen i `MONGODB_URI`. Uden `.env` bruger serveren hukommelsen.

Uden `MONGODB_URI` starter serveren med tre faste brugere til udvikling og test: ejer (`1234`), tjener (`9876`) og køkken (`1111`). Med MongoDB oprettes den første ejer ved opstart med koden i `OWNER_ACCESS_CODE` i `.env`, hvis databasen ikke har en ejer. Er den ikke sat, stopper serveren med en fejl.

```text
npm test          kører testene
npm run lint      kører ESLint
npm run check     kører begge, og skal være grøn før noget merges
npm run test:mongo  kører Mongo testene mod en rigtig database i Docker
```

## Mappestruktur

```text
public/                frontend (index.html, login.html, waiter.html, my-orders.html, kitchen.html, revenue.html, weather.html, css, js)
src/
  server.js            starter serveren, vælger lager ud fra MONGODB_URI
  app.js               createApp(), samler routes og middleware
  appPages.js          ruter til siderne (login, tjener, køkken, omsætning, vejr)
  config/              port og forbindelse til databasen
  routes/              kobler URL'er til controllers
  controllers/         læser req, vælger statuskode, sender res
  services/            forretningsregler (pris, regning, kvitteringer, omsætning, vejr)
  repositories/        data i hukommelsen eller i MongoDB
  middleware/          logger, login, validering, notFound, errorHandler
  models/              Mongoose skemaer (Order.js, KitchenNotification.js, MenuItem.js, Receipt.js, User.js)
  utils/               små hjælpefunktioner
test/
  integration/         endpoint tests med supertest
  unit/                tests med falske afhængigheder
  mongo/               tests mod en rigtig MongoDB (npm run test:mongo)
docs/
  postman/             Postman collection
  technical-description.md
  ai-log.md
```

## Lag

Hvert lag kender kun laget under sig.

1. **Routes** kobler en URL og en metode til en controller funktion.
2. **Controllers** tager imod forespørgslen og vælger statuskode.
3. **Services** har reglerne: totalpris fra menuen, opdeling af regning, annullering, notifikationer til køkkenet, kvitteringer og omsætning, login og kald til vejr API'et.
4. **Repositories** gemmer data. `createOrderRepository` vælger MongoDB, hvis der er en URI, ellers hukommelsen. Begge har de samme funktioner, så services ikke ændres. Det gælder også køkkenets notifikationer, som gemmes samme sted som bestillingerne.

Afhængigheder gives ind som parametre i `createApp({ menuRepository, orderRepository, fetch })`. Det gør, at tests kan bruge falske repositories og en falsk `fetch`, uden at serveren skal lytte på en port og uden internet.

Rækkefølgen af middleware i `createApp` er: `logger`, `express.json()`, `/health`, API routes, siderne (login og de beskyttede sider), statiske filer fra `public`, `notFound` og til sidst `errorHandler`.

## API

| Metode | URL | Beskrivelse | Statuskoder |
| --- | --- | --- | --- |
| GET | `/health` | Tjekker at serveren kører | 200 |
| GET | `/api/menu` | Hele menuen med navn, pris, kategori og allergener | 200 |
| POST | `/api/orders` | Opretter en bestilling til et bord (kræver login) | 201, 400, 401, 404 |
| POST | `/api/orders/:id/send` | Sender bestillingen til køkkenet | 200, 400, 404, 409 |
| PATCH | `/api/orders/:id` | Ændrer retter eller noter i en bestilling | 200, 400, 404, 409 |
| POST | `/api/orders/:id/close` | Markerer bestillingen som betalt | 200, 404, 409 |
| POST | `/api/orders/:id/cancel` | Annullerer bestillingen (status `cancelled`) og giver køkkenet besked | 200, 404, 409 |
| POST | `/api/orders/:id/split` | Deler regningen op i flere regninger | 201, 400, 404, 409 |
| POST | `/api/bills/:billId/close` | Markerer én regning som betalt | 200, 404, 409 |
| GET | `/api/orders` | Historik over bestillinger, kan filtreres med `date` og `waiter` (kun ejeren) | 200, 401, 403 |
| GET | `/api/orders/mine` | Tjenerens egne bestillinger (kræver login) | 200, 401 |
| GET | `/api/orders/:id` | Én bestilling (kun ejeren) | 200, 401, 403, 404 |
| GET | `/api/receipts` | Kvitteringer, kan filtreres med `date` og `table` (kun ejeren) | 200, 401, 403 |
| GET | `/api/revenue/today` | Dagens omsætning (kun ejeren) | 200, 401, 403 |
| GET | `/api/kitchen/orders` | Køkkenets liste over sendte bestillinger, i den rækkefølge de blev sendt, med tidsbaseret `indicator` | 200 |
| GET | `/api/kitchen/notifications` | Køkkenets notifikationer om annullerede bestillinger og fjernede retter | 200 |
| POST | `/api/kitchen/orders/:id/start` | Starter tilberedning af en bestilling | 200, 404, 409 |
| POST | `/api/kitchen/orders/:id/ready` | Marker en bestilling klar | 200, 404, 409 |
| POST | `/api/kitchen/orders/:id/pickup` | Markerer en klar bestilling som `picked_up` og fjerner den fra køkkenlisten | 200, 404, 409 |
| POST | `/api/login` | Logger ind med en firecifret adgangskode | 200, 400, 401, 423 |
| GET | `/api/session` | Viser rollen for den, der er logget ind | 200, 401 |
| POST | `/api/logout` | Logger ud | 200, 401 |
| POST | `/api/register` | Opretter en ny bruger, kun for ejeren | 201, 400, 401, 403, 409 |
| GET | `/api/weather` | Aktuelt vejr og prognose for 7 dage | 200, 400, 500 |
| GET | `/api/users` | Liste over tjenere (kun ejeren) | 200, 401, 403 |
| DELETE | `/api/users/:id` | Fjerner en bruger (kun ejeren) | 204, 401, 403, 404 |
| POST | `/api/menu` | Tilføjer ret til menukort (kun ejeren) | 201, 400, 401, 403 |
| PUT | `/api/menu/:id` | Opdaterer en eksisterende ret på menukortet (kun ejeren) | 200, 400, 401, 403, 404 |
| DELETE | `/api/menu/:id` | Fjerner en ret fra menukortet (kun ejeren) | 204, 401, 403, 404 |

Eksempel på at oprette en bestilling:

```http
POST /api/orders
{ "table": 3, "dishIds": [1, 3], "notes": ["No onions", "Extra cheese"] }
```

Svar (201):

```json
{
  "id": "1",
  "table": 3,
  "dishIds": ["1", "3"],
  "items": [
    { "id": "1", "name": "Burger", "price": 145, "category": "Food" },
    { "id": "3", "name": "Dagens suppe", "price": 85, "category": "Food" }
  ],
  "notes": ["No onions", "Extra cheese"],
  "total": 230,
  "price": 230,
  "waiterId": "2",
  "date": "2026-11-25T15:21:23.083Z",
  "createdAt": "2026-11-25T15:21:23.083Z",
  "paid": false
}
```

Eksempel på at dele en regning:

```http
POST /api/orders/1/split
{ "bills": [[1], [3]] }
```

Svar (201):

```json
{
  "bills": [
    {
      "id": "1", "table": 3, "dishIds": ["1"],
      "items": [{ "id": "1", "name": "Burger", "price": 145, "category": "Food" }],
      "price": 145, "paid": false
    },
    {
      "id": "2", "table": 3, "dishIds": ["3"],
      "items": [{ "id": "3", "name": "Dagens suppe", "price": 85, "category": "Food" }],
      "price": 85, "paid": false
    }
  ]
}
```

### Regler i API'et

1. Totalprisen beregnes på serveren ud fra menuen. Klienten kan ikke sende den selv.
2. `createdAt` sættes af serveren, og en `createdAt` fra klienten ignoreres.
3. En betalt eller annulleret bestilling kan ikke ændres, lukkes, annulleres eller sendes til køkkenet (409).
4. En bestilling kan kun deles op én gang (409). Ved opdeling skal alle retter fra bestillingen fordeles, og hver ret kun på én regning, ellers får man 400.
5. En regning kan kun betales én gang (409).
6. Når en bestilling annulleres, oprettes der en notifikation af typen `ORDER_CANCELLED`. Fjernes en ret fra en bestilling med `PATCH`, oprettes der en `DISH_REMOVED` for hver fjernet ret.
7. Køkkenets `indicator` er grøn indtil 15 minutters ventetid, gul fra 15 minutter og rød fra 30 minutter. Annullerede bestillinger har ingen indikator (`null`). En afhentet bestilling har status `picked_up`, kan stadig betales, men kan ikke annulleres.
8. Køkkenets liste viser kun mad (kategorien `Food`). Drikkevarer (`Beverage`) og desserter (`Dessert`) vises ikke, og en bestilling uden mad kan ikke sendes til køkkenet (400).
9. `status` er `new`, når bestillingen er sendt til køkkenet, og går derefter til `in_progress`, `ready` og `picked_up`. En annulleret bestilling har `cancelled`.
10. Ved oprettelse skal `table` være et helt tal over 0, `dishIds` skal være en liste af tal eller tekst med mindst én ret, og `notes` skal være en liste af tekster med lige så mange noter som retter. `notes` er valgfri. Ved `PATCH` skal mindst `dishIds` eller `notes` være med. Ved opdeling skal der være mindst to regninger, og ingen må være tomme.

### Fejl

Fejl returneres som `{ "error": "..." }` med en fast tekst på engelsk. Selve fejlen skrives til serverens log med `console.error`, så der aldrig sendes en stacktrace til klienten.

| Situation | Status | Tekst |
| --- | --- | --- |
| Ugyldigt input | 400 | fx `Invalid order`, `Invalid bills` |
| Ugyldig JSON | 400 | `Invalid JSON` |
| Bestilling uden mad sendes til køkkenet | 400 | `Order confirmed not sent to kitchen` |
| Forespørgslen er over 100 kB | 413 | `Payload too large` |
| Ukendt ret, bestilling, regning eller URL | 404 | fx `Bill not found` |
| Bestilling eller regning er allerede betalt, annulleret eller delt | 409 | fx `Bill already paid`, `Order already cancelled` |
| Alt andet | 500 | `Internal server error` |

## Annullering og notifikationer til køkkenet

Med `POST /api/orders/:id/cancel` får en bestilling status `cancelled`. En bestilling, der er betalt eller allerede annulleret, giver 409, og et ukendt id giver 404. Samtidig gemmes en notifikation til køkkenet. Køkkenet henter dem med `GET /api/kitchen/notifications`, i den rækkefølge de blev oprettet.

Der findes to slags notifikationer.

1. `ORDER_CANCELLED` oprettes, når en bestilling annulleres, og har `orderId`, `table` og `dishIds`.
2. `DISH_REMOVED` oprettes, når en ret fjernes fra en bestilling med `PATCH`, og har `orderId`, `table` og `dishId`. Fjernes flere retter, kommer der én notifikation pr. ret.

```json
[
  { "type": "ORDER_CANCELLED", "orderId": "1", "table": 3, "dishIds": ["1", "2"] },
  { "type": "DISH_REMOVED", "orderId": "2", "table": 5, "dishId": "4" }
]
```

Med `MONGODB_URI` gemmes notifikationerne i MongoDB (modellen `KitchenNotification`), og statussen `cancelled` gemmes på bestillingen (`Order.js`). Uden bruges hukommelsen. Mongo laget testes med `npm run test:mongo`.

Tjenersiden har en knap, Annuller ordre, som spørger om bekræftelse, før bestillingen annulleres.

## Køkkenskærmen

`/kitchen` viser bestillingerne i tre kolonner: Ny, I gang og Klar. Hver bestilling har en knap til næste trin, og farven følger køkkenets `indicator`. Skærmen henter bestillinger og notifikationer hvert 3. sekund og har et ur. Notifikationerne vises i en liste, som køkkenet kan kvittere for.

## Mine bestillinger

`/my-orders` viser tjenerens egne bestillinger (`GET /api/orders/mine`), de nyeste først, delt i aktive og afsluttede. Tjeneren kan afslutte en regning (`POST /api/orders/:id/close`) og fjerne én ret ad gangen (`PATCH /api/orders/:id`).

## Login

Man logger ind på `/login` med en firecifret adgangskode. Der er tre roller: ejer (`admin`), tjener (`waiter`) og køkken (`chef`), og forsiden viser, hvilken rolle man har. Ved login sætter serveren en `httpOnly` cookie med navnet `session`. Samme token kan også sendes som `Authorization: Bearer ...`. Efter login sendes ejeren til `/`, tjeneren til `/waiter` og køkkenet til `/kitchen`.

1. Alle sider undtagen `/login` kræver login. Uden login sendes man videre til `/login` (302).
2. De gamle adresser `/login.html`, `/kitchen.html`, `/waiter.html` og `/my-orders.html` sendes videre til de nye adresser (301).
3. `/`, `/index.html` og `/revenue.html` er kun for ejeren. Andre roller sendes til deres egen forside (302), ikke 403. Forsiden er `/waiter` for tjeneren og `/kitchen` for køkkenet.
4. `/kitchen`, `/waiter`, `/my-orders` og `/weather` kræver kun login, ikke en bestemt rolle.
5. En bruger, der allerede er logget ind og åbner `/login`, sendes videre til sin egen forside (302).
6. Log ud sker med `POST /api/logout`. Knappen sender brugeren til `/login`, og fejler det, vises "Kunne ikke logge ud. Prøv igen." Knappen findes på siderne `/`, `/waiter`, `/kitchen` og `/my-orders`.
7. Kun ejeren kan oprette en ny bruger (`admin`, `waiter` eller `chef`) med `POST /api/register`. Udelades `accessCode`, vælges en ledig kode automatisk. Andre får 401 eller 403.
8. Efter 5 forkerte koder i træk fra samme IP adresse låses login i 5 minutter og giver 423. Antallet kan sættes med `MAX_LOGIN_ATTEMPTS`, og hvert nyt forsøg i låsetiden forlænger låsen.
9. `createApp` har parameteren `authEnabled`. Den er til, når serveren starter, og fra som standard i tests, så de ikke skal logge ind.
10. Svar fra login endpoints har formen `{ "message": "..." }` og ikke `{ "error": "..." }` som resten af API'et.

## Vejr (tredjepartsservice)

`GET /api/weather` kalder Open-Meteo to gange: én gang for vejr og prognose, og én gang for luftkvalitet (US AQI). Uden parametre bruges koordinaterne for København. Med `?latitude=...&longitude=...` kan et andet sted vælges. Breddegrad skal ligge fra -90 til 90 og længdegrad fra -180 til 180, ellers giver API'et 400. `/api/weather` kræver ikke login, men siden `/weather` gør.

Svaret indeholder aktuel temperatur, vindhastighed, vindretning, regn, følt temperatur, luftfugtighed, luftkvalitet og en prognose for 7 dage med en enkel tilstand (`clear`, `rain` eller `snow`). Hvis kaldet om luftkvalitet fejler, vises vejret alligevel, og frontenden skriver "Ikke tilgængelig" ved luftkvaliteten. Fejler selve vejrkaldet, får klienten 500.

## Ordrehistorik

`GET /api/orders` viser tidligere bestillinger og kan filtreres med `date` (fx `2026-12-08`) og `waiter` (tjenerens id). `GET /api/orders/:id` viser én bestilling. Begge ruter kræver, at brugeren er logget ind som ejer.

## Kvitteringer og omsætning

Når en bestilling eller en regning lukkes, gemmes der en kvittering med bestillingens id, dato, bord, retternes id'er, pris og tjenerens id. Der er ingen oplysninger om gæsten. Kvitteringen gemmes, før bestillingen eller regningen lukkes. Kan den ikke gemmes, svarer serveren 500, og bestillingen eller regningen forbliver åben.

`GET /api/receipts` viser kvitteringerne og kan filtreres med `date` og `table`. `GET /api/revenue/today` svarer med `{ "total": ... }`: summen af de bestillinger og regninger, der er betalt og lukket i dag efter dansk tid. Annullerede bestillinger tæller ikke med, og prisen er den, der er gemt på bestillingen eller regningen, også hvis menuprisen er ændret bagefter. Begge ruter er kun for ejeren, og omsætningen vises på `/revenue.html`.

## Administration af tjenere og menu

`GET /api/users` viser tjenerne, og `DELETE /api/users/:id` fjerner en bruger. Kun ejeren har adgang; sidste ejer kan ikke fjernes (403), og et ukendt bruger-id giver 404.

Ejeren kan oprette, opdatere og fjerne menuretter med `POST /api/menu`, `PUT /api/menu/:id` og `DELETE /api/menu/:id`. Ugyldigt input giver 400, og et ukendt menuid ved opdatering eller sletning giver 404. Ordrer gemmer et øjebliksbillede af rettens id, navn og pris, så tidligere ordrer og regninger bevarer oplysningerne, når en ret fjernes fra menuen.

## Test

Testene ligger i `test/integration` (endpoints med supertest, så serveren ikke behøver køre), `test/unit` (med falske afhængigheder) og `test/mongo`. De er skrevet som Arrange, Act, Assert og navngivet efter mønstret `ting_scenarie_forventet`, fx `closeBill_alreadyPaidBill_returns409`. Fejltilfælde (400, 404, 409) testes sammen med det, der går godt.

Mongo testene kører mod en rigtig database i Docker (`cafeguf_test`) med `npm run test:mongo`. De er ikke med i `npm test` og `npm run check`, så CI ikke behøver en database.

Postman collectionen ligger i `docs/postman`. Den dækker de stories, der er lavet, og kan køres uden Postman, mens serveren kører i en anden terminal:

```bash
npm start                # i den første terminal
npm run postman         # i en anden terminal, mens serveren kører
npm run postman:weather  # vejr, kalder Open-Meteo udefra
```

Vejr requests kræver internet, fordi de kalder det rigtige Open-Meteo.

### Kodekvalitet

ESLint kører med disse grænser, og tests er undtaget fra dem:

1. Højst 40 linjer pr. funktion og 120 linjer pr. fil.
2. Højst 4 parametre pr. funktion.
3. Kompleksitet højst 6.
4. `var` er forbudt, og ubrugte variable giver fejl.

## Afgrænsninger i dag

1. Uden `MONGODB_URI` forsvinder data ved genstart. Brugerne gemmes i MongoDB, når `MONGODB_URI` er sat.
2. Sessioner og låsning af login ligger kun i hukommelsen og forsvinder ved genstart, så man skal logge ind igen.
3. Køkkenets endpoints (`/api/kitchen`) kræver ikke login (#133). Det samme gælder `send`, `close`, `cancel`, `split` og `PATCH` på bestillinger samt `POST /api/bills/:billId/close`.
4. Desserter er ikke en egen gruppe i menuen i frontenden endnu (#121).
5. `Bill.js` og `Staff.js` er stadig markeret `TODO`.