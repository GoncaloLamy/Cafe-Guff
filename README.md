# Café Guf

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)
![Postman](https://img.shields.io/badge/API-Postman-FF6C37?logo=postman&logoColor=white)
![Check](https://github.com/GoncaloLamy/Cafe-Guff/actions/workflows/check.yml/badge.svg)

Bestillingssystem til en café i det centrale København. Tjenerne opretter bestillinger pr. bord, retter dem, deler regningen op og lukker den. Systemet er lavet med Extreme Programming (XP) som eksamensprojekt på 3. semester, Datamatiker, Zealand Næstved.

## Hvad kan systemet i dag

| Funktion | Beskrivelse |
| --- | --- |
| Menu | Hele menuen med pris og allergener |
| Bestilling | Opret en bestilling til et bord, med noter pr. ret og tidsstempel |
| Ret bestilling | Tilføj eller fjern retter og ret noter, så længe den ikke er betalt |
| Samlet pris | Totalprisen regnes på serveren ud fra menuen |
| Betaling | Luk en bestilling som betalt |
| Del regningen | Del en bestilling op i flere regninger, og betal dem hver for sig |
| Køkken | Køkkenordrer har en `indicator`: grøn indtil 15 minutter, gul fra 15 minutter og rød fra 30 minutter. Klare ordrer kan markeres `picked_up` med pickup |
| Køkkenskærm | Siden `/kitchen` viser de sendte ordrer i tre sektioner (Ny, I gang og Klar) med bord, retter og noter i rødt. Hver ordre har én knap: Sæt i gang, Klar og Hentet. Hentet fjerner ordren fra skærmen. Siden henter nye ordrer hvert 3. sekund, så den ikke skal genindlæses |
| Tjenerside | Siden `/waiter`: tjeneren skriver et bordnummer, vælger retter fra menuen (samme ret kan vælges flere gange), skriver en note pr. ret og sender bestillingen til køkkenet. Bagefter vises bord, retter og samlet pris. Knappen er kun aktiv, når der er et bord og mindst en ret |
| Mine bestillinger | Siden `/my-orders` viser kun den indloggede tjeners egne åbne bestillinger. Tjeneren kan fjerne en ret fra en bestilling og afslutte den, når gæsten har betalt. Siden kræver login og har et link fra tjenersiden |
| Annullering | Annuller en bestilling, så længe den ikke er betalt eller allerede annulleret |
| Notifikationer til køkkenet | Køkkenet får besked, når en bestilling annulleres, eller en ret fjernes fra den. Beskeden står som en tekstlinje på køkkenskærmen, til køkkenet trykker Kvitter. Beskeder fra mens siden var lukket vises ikke |
| Login | Log ind med en firecifret adgangskode som ejer, tjener eller køkken. Forsiden, vejrsiden, tjenersiden, Mine bestillinger og køkkenskærmen kræver login. Køkkenets API kræver ikke login endnu (issue #133) |
| Vejr | Aktuelt vejr og 7 dages prognose fra Open-Meteo, vist på en vejrside |
| Sikring af API'et | Tydelige fejlsvar, grænse på forespørgslens størrelse og et health check |
| Database | Bestillinger og notifikationer til køkkenet gemmes i MongoDB, når `MONGODB_URI` er sat |

Uden `MONGODB_URI` ligger data i hukommelsen og forsvinder, når serveren genstartes. Login og brugere ligger altid i hukommelsen, så man skal logge ind igen efter en genstart.

## Kom i gang

Du skal bruge Git og en nyere Node.js (projektet er udviklet med Node 24). Alle kommandoer herunder skriver du i et terminalvindue.

### Åbn et terminalvindue

* Windows: tryk på Windows tasten, skriv `PowerShell` og tryk Enter.
* Mac: tryk Cmd og mellemrum, skriv `Terminal` og tryk Enter.
* Linux: åbn Terminal fra programmenuen.
* I VS Code og WebStorm kan du i stedet bruge editorens egen terminal.

Tjek, at begge programmer er installeret. Begge kommandoer skal vise et versionsnummer:

```bash
git --version
node -v
```

### 1. Hent koden

```bash
git clone https://github.com/GoncaloLamy/Cafe-Guff.git
cd Cafe-Guff
npm install
```

### 2. Opret filen .env

Åbn mappen `Cafe-Guff` i en teksteditor (fx VS Code, WebStorm eller Notesblok) og opret en ny fil, der hedder `.env` (punktum foran og ingen endelse som `.txt`). Skriv én linje i den:

```
OWNER_ACCESS_CODE=4821
```

Tallet er den firecifrede kode, du logger ind med som ejer. Vælg selv en anden kode. Serveren opretter ejeren med den kode ved opstart, hvis der ikke findes en ejer, og starter ikke uden den.

### 3. Start serveren

Skriv i terminalvinduet, hvor du står i mappen `Cafe-Guff`:

```bash
npm start
```

Lad vinduet stå åbent. Serveren kører, så længe det er åbent, og du stopper den med Ctrl og C.

### 4. Åbn systemet i browseren

Skriv `http://localhost:3000` i en browser på den samme computer og log ind med ejerkoden. Vejrsiden ligger på `http://localhost:3000/weather`, køkkenskærmen på `http://localhost:3000/kitchen`, tjenersiden på `http://localhost:3000/waiter` og Mine bestillinger på `http://localhost:3000/my-orders`. De gamle `.html`-adresser viderestiller til de nye. En anden port kan sættes med miljøvariablen `PORT`.

Når appen bruger MongoDB, er menuen tom første gang. Log ind som ejer og opret retter med `POST /api/menu`, se API i overblik.

### Åbn systemet fra iPad'en

iPad'en og computeren med serveren skal være på samme Wi-Fi, og serveren skal køre (trin 3).

1. Åbn et ekstra terminalvindue, for det første bruges af serveren.
2. Find computerens IP adresse. Den ligner fx `192.168.1.23` eller `10.200.1.5`:
  * Windows: kør `ipconfig` og se efter "IPv4 Address" under Wi-Fi.
  * Mac: kør `ipconfig getifaddr en0`.
  * Linux: kør `hostname -I` og brug den adresse, der hører til Wi-Fi.
3. Skriv `http://<IP adressen>:3000` i iPad'ens browser, fx `http://192.168.1.23:3000`.

Kan siden ikke åbnes, er det som regel firewallen på computeren. På Windows skal du tillade Node.js på private netværk, når Windows spørger. På Linux med ufw kører du `sudo ufw allow 3000/tcp`. Tjek også, at begge enheder er på samme netværk.

## Database (MongoDB i Docker)

Bestillinger gemmes i MongoDB via Mongoose, når `MONGODB_URI` er sat. Uden den kører appen med data i hukommelsen, så den kan stadig startes uden Docker. Du skal have Docker installeret for at bruge databasen.

```bash
docker compose up -d     # start databasen
docker compose stop      # stop den, data bliver gemt
docker compose down      # fjern containeren, data bliver stadig gemt
```

Databasen kan nås på `localhost:27017`. Tilføj linjen `MONGODB_URI` fra `.env.example` til din `.env` for at få appen til at bruge databasen, og start den med `npm start`. Uden `MONGODB_URI` i `.env` kører appen med data i hukommelsen. Brug ikke `docker compose down -v`, medmindre du vil slette al data.
Hvis port 27017 er optaget, så ret det første tal i `ports` i `docker-compose.yml`, fx til `127.0.0.1:27018:27017`, og brug den samme port i adressen i `.env`.

## Test

```bash
npm test          # Vitest og supertest, kører uden at starte serveren
npm run lint      # ESLint
npm run check     # begge dele, skal være grøn før noget merges
npm run test:mongo  # tester Mongo laget mod en rigtig database, kræver docker compose up -d
```

API'et kan også testes med Postman. Samlingen ligger i `docs/postman`. Start serveren med `npm start` i én terminal, og kør samlingen i en anden:

```bash
npm run postman
```

## API i overblik

| Metode | URL | Hvad den gør |
| --- | --- | --- |
| GET | `/health` | Tjekker at serveren kører |
| GET | `/api/menu` | Hele menuen |
| GET | `/api/orders` | Historik over ordre |
| POST | `/api/orders` | Opretter en bestilling |
| PATCH | `/api/orders/:id` | Ændrer retter eller noter |
| POST | `/api/orders/:id/close` | Markerer bestillingen som betalt |
| POST | `/api/orders/:id/cancel` | Annullerer bestillingen og giver køkkenet besked |
| POST | `/api/orders/:id/split` | Deler regningen op |
| POST| `/api/orders/:id/send`| Sender en bestilling til køkkenet |
| POST | `/api/bills/:billId/close` | Markerer én regning som betalt |
| GET | `/api/kitchen/orders` | Køkkenets sendte bestillinger med en tidsbaseret `indicator` |
| GET | `/api/orders/mine` | Den indloggede tjeners egne bestillinger |
| POST | `/api/kitchen/orders/:id/start` | Starter tilberedning af en bestilling |
| POST | `/api/kitchen/orders/:id/ready` | Marker bestillingen klar |
| POST | `/api/kitchen/orders/:id/pickup` | Markerer en klar bestilling som `picked_up` og fjerner den fra køkkenlisten |
| GET | `/api/kitchen/notifications` | Køkkenets notifikationer om annulleringer og fjernede retter |
| POST | `/api/login` | Logger ind med en firecifret adgangskode |
| POST| `/api/register`| Admin registrerer en ny bruger|
| GET| `/api/session`| Henter den nuværende session|
| POST| `/api/logout`| Logger brugeren ud|
| GET | `/api/weather` | Aktuelt vejr og prognose |
| GET | `/api/users` | Liste over tjenere|
| DELETE| `/api/users/:id` | Fjerner en tjener|
| POST | `/api/menu` | Tilføjer ret til menukort|
| PUT | `/api/menu/:id` | Opdaterer en eksisterende ret på menukortet|
| DELETE | `/api/menu/:id` | Fjerner en ret fra menukortet|

Statuskoder, eksempler på request og svar og reglerne bag står i [teknisk beskrivelse](docs/technical-description.md).

## Sådan er koden bygget

```text
public/        frontend (HTML, CSS og JavaScript med fetch)
src/
  routes/        kobler URL'er til controllers
  controllers/   læser forespørgslen og vælger statuskode
  services/      forretningsregler (pris, regning, vejr)
  repositories/  data (MongoDB, eller hukommelsen uden MONGODB_URI)
  middleware/    logger, validering, fejlhåndtering
test/          tests med Vitest og supertest
docs/          teknisk beskrivelse, Postman samling og AI log
```

Hvert lag kender kun laget under sig. Afhængigheder gives ind som parametre i `createApp()`, så tests kan bruge falske repositories og en falsk `fetch`, uden database og uden internet.

## Arbejdsmetode

Vi arbejder i ugentlige cyklusser med XP.

1. Hver user story er et issue på boardet Café Guf Kanban.
2. Test først (TDD): en rød test, der passer til et acceptkriterium, og så koden der gør den grøn.
3. Én branch og én pull request pr. issue, med `Closes #` og issue nummeret.
4. Parprogrammering, og `Co-authored-by` i commits, når vi har arbejdet sammen.
5. `npm run check` skal være grøn før en pull request.
6. Hver pull request skriver, hvad AI agenten blev bedt om, hvad den ændrede, og hvad vi selv har tjekket. Reviewer skriver mindst ét spørgsmål, og forfatteren svarer med egne ord.

Reglerne for AI agenter står i [AGENTS.md](AGENTS.md), og vores prompts og vurdering af agenterne står i [docs/ai-log.md](docs/ai-log.md).

## Hvor finder jeg hvad

| Jeg vil se | Gå hen her |
| --- | --- |
| Hvad der er planlagt og lavet | Boardet Café Guf Kanban og issues |
| Hvordan koden hænger sammen | [docs/technical-description.md](docs/technical-description.md) |
| API'et i praksis | [docs/postman](docs/postman) |
| Hvordan vi bruger AI | [AGENTS.md](AGENTS.md) og [docs/ai-log.md](docs/ai-log.md) |
| Hvordan vi arbejder sammen | Pull requests, med review og svar |

## Gruppen

| Navn | GitHub |
| --- | --- |
| Nicki | Rheedocs |
| Goncalo | GoncaloLamy |
| Mattias | MatthFPS |
| Jannik | jannikwk |
| Nicklas | nicky4gun |

## Mappestruktur

- `src` er serverens kode. Den er delt i lag, der hver har ét ansvar.
  - `config` indstillinger som port og databaseforbindelse
  - `routes` URL'erne i API'et, som peger videre til controllers
  - `controllers` tager imod en request og sender svaret tilbage
  - `middleware` login, rettigheder og validering af input
  - `services` reglerne bag bestillinger, regninger og kvitteringer
  - `repositories` gemmer og henter data, enten i hukommelsen eller i MongoDB
  - `models` datamodellerne
  - `utils` små hjælpefunktioner
- `public` er frontenden, altså siderne i browseren med tilhørende `css` og `js`.
- `test` er testene, som kører med `npm test`.
- `docs` er dokumentationen: [teknisk beskrivelse](docs/technical-description.md), Postman samlingen i `docs/postman` og AI loggen.
- `.github` er GitHub opsætningen til repoet.
