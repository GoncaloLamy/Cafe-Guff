<!-- TODO: prompts, answers and our assessment of the agents -->
## 24/11 Read only kodereview af main

**Prompt:** Review the code in src for architecture problems, security problems and missing error handling. Do not change any file. For each finding, give the file, what goes wrong, a request that shows it, and a suggested fix. Also list which acceptance criteria and status codes have no test. Follow AGENTS.md.

**Hvad agenten gjorde:** Læste koden og issues uden at ændre filer. Den kunne ikke køre kode eller tests.

**Vurdering af fund:**
- Rettes i hardening issue: errorHandler (413 bliver 500), manglende tests for 404, ugyldig JSON, health og 500, fejltests for Story 2.
- Afklares med kunden: dubletter i dishIds, om create også skal returnere total.
- Afvist: manglende MongoDB (bevidst KISS valg), TODO routes og models (kommende stories), try/catch i controllers (Express 5 videresender fejl, ville være overengineering).
- Senere: auth middleware (Story 18).

**Kritisk vurdering:** Agenten behandlede ikke implementerede stories og kommende stories forskelligt, så over halvdelen af fundene var støj. Eksemplerne på requests er ikke afprøvet. Agenten fandt ikke de fund, vi selv fandt med en probe (413, grænser på table og dishIds, X-Powered-By).

## 24/11 Postman collection lavet med Postman AI

**Prompt:** Create a Postman collection named "Cafe Guf API" for a REST API running at http://localhost:3000 ... exactly these folders and requests, no others ... Tests script checks status code and fields ... (hele prompten ligger i bilag).

**Resultat:** 5 mapper og 19 requests (Story 2 og 12, 11, 14, 20, 13). Alle 38 tests grønne i Collection Runner mod serveren.

**Vurdering:** Vi tjekkede mapper, requests og statuskoder mod vores liste. Postman AI skrev i sin opsummering 18 requests, men der er 19, så opsummeringen var forkert, ikke samlingen. Fejl requests tjekker kun, at der er et error felt, ikke teksten.

## 30/11 Agent skriver createOrderRepository (U3, MongoDB)

**Prompt (opsummeret):** Agenten fik de røde tests i `test/unit/createOrderRepository.test.js`, én ad gangen, og skulle skrive den mindst mulige kode, der gør dem grønne. Den skulle følge AGENTS.md, ikke ændre testene, først lave en kort plan og vente på OK og til sidst køre `npm run check`.

**Opfølgende prompt:** Agenten spurgte, hvilken Node version den måtte bruge, fordi Vitest ikke kunne starte på dens egen. Jeg svarede, at den skulle bruge den Node version, vi bruger i repoet.

**Hvad agenten gjorde:** Skrev `src/repositories/createOrderRepository.js`, så begge tests blev grønne, uden at ændre testene. Den rettede også `src/server.js`, så den lokale funktion med samme navn blev erstattet af den nye fil, og afhængighederne gives ind som parametre. Før jeg svarede, forsøgte den på egen hånd at hente en anden Node version med `npx node@22`. Det stoppede jeg, og den skiftede i stedet til Node 24 fra nvm.

**Vurdering:** Koden er kort og følger AGENTS.md (afhængigheder som parametre, ingen ændringer i tests). Jeg kørte selv `npm run check` bagefter, og den var grøn med 92 tests. Agenten forsøgte at ændre miljøet uden at spørge, så den skal have et klart "stop og spørg", når noget mangler.

## 30/11 LLM i chat som hjælp til Mongo laget (U3)

**Brug:** Jeg brugte en LLM i chat til at forstå Mongoose, Docker og Mongo testene, og den skrev det meste af Mongo laget sammen med mig. Jeg afgrænsede ikke rollerne godt nok, så den fik lavet mere, end den burde.

**Vurdering:** Mongo testene blev skrevet samlet og ikke én ad gangen, så det var ikke rigtig TDD. Det rettede vi ved at lave `createOrderRepository` med rød og grøn for hver test. Jeg har gennemgået koden og kan forklare den. Til næste gang afgrænser jeg først, hvad AI'en må lave, og hvad jeg selv skriver.

## 30/11 Agent retter Mongo til Story 22 (Mattias' branch)

**Prompt (kort):** Mongo manglede `addKitchenNotification` og `findKitchenNotifications`, så annullering gav 500 med MONGODB_URI sat. Jeg skrev først fem røde Mongo-tests. Agenten skulle derefter skrive minimal kode, der gør dem grønne, uden at ændre tests eller package.json. Plan først, så ok.

**Svar:** Agenten lavede en Mongoose-model og et notifikations-repository, føjede dem til Mongo-ordrerepositoriet og tilføjede `cancelled` i status-enum. Agentens Node var 18, som er for gammel til Vitest 5, så den stoppede og spurgte i stedet for at skifte Node. Jeg valgte, at den skrev koden uden at køre Vitest, og at jeg kørte testene selv.

**Vurdering:** Fire tests var røde og blev grønne, og den femte var grøn med det samme, fordi Mongoose ikke validerer enum ved opdateringer. Enum-ændringen er stadig rigtig, men testen beviser den ikke. Annulleringstesten mod Mongo (tredje commit) blev skrevet efter koden og er derfor en sikring mod fejlen og ikke rød-først. 18 Mongo-tests og 102 i check er grønne.

## 2/12 Agent bygger køkkenskærmen (Story 9, #59)

**Prompt (siden):** Build the kitchen page for issue #59: public/kitchen.html and public/js/kitchen.js. Html and js only, no CSS, no weather, no buttons. Every 3 seconds fetch /api/kitchen/orders and /api/menu. Re-render the whole list in the order the server returns it, with table number and dish names, using buildOrderView from public/js/modules/kitchenOrders.js. Show a note only if it is not null, in red via style.color. Use createElement and textContent, never innerHTML. Load the script as type="module". If a fetch fails, show a short Danish error and keep polling. Don't change existing tests or modules. Run npm run check.

**Prompt (testene, opsummeret):** Agenten skulle gøre testene i `test/unit/kitchenOrders.test.js` grønne en ad gangen med den mindst mulige kode.

**Hvad agenten gjorde:** Skrev `buildOrderView` og `findNewOrders`. Til siden foreslog den en plan, som vi godkendte, og lavede derefter `kitchen.html` og `kitchen.js` uden at ændre eksisterende tests eller moduler. For at få lint grønt brugte den et dynamisk `import()` i stedet for et almindeligt `import`, fordi lint behandlede filen som et almindeligt script.

**Vurdering:** To af testene til `findNewOrders` (ekstra ordre og tom liste) var grønne uden at have været røde, fordi agenten havde skrevet koden foran testene. Vi satte funktionen tilbage til `return [];`, så begge tests blev røde, og agenten implementerede filteret bagefter. Det dynamiske `import()` var en omvej, så vi tilføjede en lint regel for `public/js/pages`, flyttede siden dertil og brugte et almindeligt `import`. Vi kørte selv `npm run check` (138 tests og lint grøn) og testede siden manuelt: en ordre med note dukkede op inden for 3 sekunder med noten i rødt, og fejlbeskeden kom og forsvandt igen, da serveren blev stoppet og startet. Vitest workers crashede flere gange, både under agentens kørsler og under vores egen, og næste kørsel var grøn hver gang. Årsagen er ukendt. `findNewOrders` bruges ikke af siden endnu, den er til lyd ved nye ordrer i #30.
## 1/12 Agent bygger formatWaitingTime (Story 5, #14)

**Prompt (første):** Story 5, issue #14. Jeg har skrevet en rød test i test/unit/formatWaitingTime.test.js (formatWaitingTime_0Seconds_returns0Sek). Lav en plan først og vent på mit OK. Skriv derefter den mindste kode i public/js/waitingTime.js, der gør testen grøn. Du må ikke ændre tests. Hold dig til reglerne i AGENTS.md.

**Opfølgende prompter (opsummeret):** En rød test ad gangen (60 sekunder, 90, 3600, 3720, 25 timer og negative sekunder), hver gang med plan først, OK og uden at røre test/. Til sidst en prompt om at gøre 150 sekunder grøn og refaktorere til en generel løsning for timer, minutter og sekunder, aldrig dage. Til allersidst en prompt om at rette en lint fejl (kompleksitet 7, grænsen er 6) med mindst mulig ændring.

**Hvad agenten gjorde:** Fik 0 sekunder grøn med den mindste kode. Den opdagede selv, at lint fejlede, fordi eslint.config.js behandlede public som scripts, mens waitingTime.js er et ES modul. I stedet for at ændre konfigurationen stoppede den og spurgte, og vi valgte at lade den være. Agenten oprettede derefter issue #77 til lint reglen. Derefter lavede den en hårdkodet særbehandling for hver test (60, 90, 3600, 3720, 25 timer og negative tal, som giver 0 Sek). Ved 60 sekunder i den anden prompt fandt den, at koden allerede var på plads, og kørte kun testen uden at ændre noget. Til sidst erstattede den særbehandlingerne med en generel opdeling og flyttede valget mellem Time og Timer ud i hjælpefunktionen formatHours, så kompleksiteten kom under grænsen.

**Vurdering:**
- Agenten ændrede aldrig test/ eller eslint.config.js og spurgte før hver ændring, som AGENTS.md kræver.
- De hårdkodede særtilfælde var det mindste, der gjorde hver test grøn. Først da 150 sekunder kom, tvang testen en generel løsning, og det var den refaktorering, vi bad om.
- Prompten til 60 sekunder blev overflødig, fordi koden allerede lå i filen, så agenten skulle ikke ændre noget.
- Under arbejdet var `npm run check` rød på lint, indtil #77 og PR #78 er merget. Efter refaktoreringen og kompleksitetsrettelsen var check grøn med 130 tests og lint uden fejl.
- En Vitest worker crashede to gange, i waitingSeconds.test.js og under en check. Begge gange var næste kørsel grøn, og årsagen er ukendt.



## 2/12 Agent bygger login på tjenersiden (#87)

**Prompt (første, opsummeret):** Issue #87. Jeg har skrevet fem røde tests i test/integration/routes/waiterLogin.test.js. Lav en plan først og vent på mit OK. Gør derefter testene grønne med den mindste kode. Du må ikke ændre tests. Hold dig til reglerne i AGENTS.md.

**Vurdering:** Vores egen test havde en tastefejl, `dishId` i stedet for `dishIds`, som vi rettede, før agenten fortsatte. `dishWithoutNote` var grøn fra start, så vi gjorde den strengere ved at fjerne `note` helt fra testdata, og så blev den rød. `tableNotANumber` var også grøn fra start, fordi heltalstjekket allerede afviste tekst. Agentens plan for `canSend` indeholdt bordtjek og retter, før nogen test krævede det, så vi satte den tilbage til `return true` og lod testene drive resten. Vi kørte selv `npm run check` (169 tests og lint grøn). Slutkoden er lidt mere kompliceret end nødvendigt, for `.trim()` på bordet er overflødigt, men testene dækker det, så vi lod det stå. Tomme linjer tæller ikke med i `max-lines`, så agentens oprydning hjalp ikke, og vi bad den dele filen i stedet. `isSending` beholdt vi, fordi den forhindrer to bestillinger ved to hurtige klik. DOM tests og en pæn `/waiter` adresse afviste vi, fordi sidekoden testes manuelt, og logikken ligger i `orderDraft.js` med enhedstests. Vi testede siden manuelt: Efter at have oprettet retter som admin sendte vi bord 1 med tre retter og noter, bekræftelsen viste 285 kr, og køkkenskærmen viste bestillingen med noterne i rødt. Efter afsendelse blev bord og retter tømt, og bestillingen stod en gang på køkkenskærmen. Da vi stoppede serveren, kom den danske fejltekst, og bord og retter blev stående.

## 2/12 Agent bygger orderList (#84)

**Prompt (første forsøg, droppet):** Vi bad agenten om at skrive både testene og koden til `splitOrders` og `buildRemoveDishPayload`, en test ad gangen. Agenten lavede en plan, men vi opdagede, at den skrev testene selv. Det er ikke den måde, vi laver TDD på, så vi slettede de to filer, før noget blev committet, og begyndte forfra.

**Prompt (efter omstart):** Vi skrev selv testene som `it.todo` og lavede dem til rigtige tests én ad gangen. Til agenten sagde vi kun: "Ny rød test i test/unit/orderList.test.js. Skriv den mindste kode i orderList.js, der gør den grøn. Rør ikke testfilen. Vis outputtet og vent." Senere bad vi den også vise `git diff` af `orderList.js`.

**Hvad agenten gjorde:** Agenten skrev den mindste kode for hver rød test: først alt i `active`, så filtrering på betalt, så annullerede udeladt, så fjernelse af en ret på position, så noterne på samme position, og til sidst `RangeError` for negativt index, ikke heltal og index uden for listen. Syv af testene bestod med det samme, fordi koden allerede opfyldte dem (fire på `splitOrders` og tre på `buildRemoveDishPayload`). De er sikkerhedsnet, og der blev ikke ændret kode for dem.

**Vurdering:** Første rød kørsel var en importfejl, fordi filen ikke fandtes. Alle de andre røde tests fejlede på selve resultatet. Én gang sagde agentens tekst, at der ikke var nogen kodeændring, men diffen viste en ændring (`Number.isInteger`), og tallene i testoutputtet passede med diffen. Vi gik derfor ud fra diffen. Vi fik et forslag med `structuredClone` i to af testene, og det fik lint til at fejle (`no-undef`). Vi rettede det med en JSON kopi og rørte ikke ved lintreglerne. Til sidst er der 15 tests i `orderList.test.js`, 184 tests i alt og ingen lintfejl.

**Manuel test:** Jeg testede i browseren mod MongoDB, hvor menuen var tom, så jeg oprettede retter med POST /api/menu fra konsollen. Jeg loggede ind som tjener og landede på /waiter.html, oprettede to bestillinger og så dem på /my-orders.html. Fjern en ret og afslut en bestilling virkede, og listen blev opdateret. Med to tjenere i to vinduer så hver kun sine egne bestillinger. I et privat vindue blev /my-orders.html sendt til login. Da serveren var stoppet, fik jeg en dansk fejltekst. Jeg bemærkede, at der ikke er log ud på tjenersiden, og at /login ikke sender en logget ind bruger videre. Det er samlet i #93 og hører ikke til dette issue.

## 2/12 Agent bygger egne bestillinger (#88)

**Prompt:** Jeg skrev selv fire tests til en ny route for en tjeners egne bestillinger. Agenten fik besked på at skrive den mindste kode, der gør dem grønne, kun i router og controller, og stoppe og spørge, hvis den havde brug for en ny repository metode. Ruten skulle stå før /orders/:id.

**Hvad agenten gjorde:** Den lagde GET /orders/mine ind med kun requireAuth og en lille controller funktion, der bruger det eksisterende getOrderHistory med waiter filteret. Ingen nye metoder og ingen ændring af tests. Tre tests var røde (403) og en var grøn på forhånd, fordi /orders/:id også kræver login. Efter ændringen var alle fire grønne og npm run check var grøn med 180 tests.

**Vurdering:** Diffen var lille og ens med det, vi bad om. Rækkefølgen i routeren er det vigtige, for ellers rammer "mine" id ruten. MongoDB versionen af waiter filteret er ikke dækket af vores tests, så det tjekkede vi ved at læse repository koden.

## 2/12 Agent bygger login på tjenersiden (#87)

**Prompt (første, opsummeret):** Issue #87. Jeg har skrevet fem røde tests i test/integration/routes/waiterLogin.test.js. Lav en plan først og vent på mit OK. Gør derefter testene grønne med den mindste kode. Du må ikke ændre tests. Hold dig til reglerne i AGENTS.md.

**Prompt (anden, opsummeret):** Efter login skal en tjener sendes til /waiter.html og alle andre roller til /. Jeg har skrevet tre røde tests i test/unit/landingPage.test.js. Plan først, derefter den mindste kode i public/js/modules/landingPage.js og login.js. Ingen køkken gren, og du må ikke ændre tests.

**Hvad agenten gjorde:** Foreslog en plan, som vi godkendte. Tjenersiderne /waiter.html og /my-orders.html kræver nu login og sender ikke loggede ind brugere til /login. Bestillinger via API'et kræver login. I app.js samlede den auth middleware i `createAuthMiddleware`, og i orderRouter.js omdøbte den fjerde parameter til `orderAuth`. Da vi kørte hele `npm run check`, fandt agenten, at en eksisterende test i orderRouter.test.js oprettede bestillinger uden login. Den ændrede ikke testen, fordi den ikke må, og spurgte os i stedet. Til landingssiden skrev den `getLandingPage(role)` og brugte den i login.js. Fordi lint læser filer i public/js som almindelige scripts, brugte den et dynamisk `import()` i login.js. Den ændrede også login.html til `type="module"`.

**Vurdering:** Testene var røde først og blev grønne en ad gangen. Konflikten med orderRouter.test.js løste jeg selv ved at lade testen bruge `createApp()` i stedet for standard appen, så adfærden ved login er uændret. Ændringen i login.html var unødvendig, fordi dynamisk import virker i almindelige scripts, så jeg satte filen tilbage. Dynamisk import er stadig en omvej, men en lint ændring kræver sit eget issue. Køkkenrolle, låsning af kitchen.html og skjulte drikkevarer for køkkenet er bevidst ikke med. `npm run check` er grøn med 184 tests og lint uden fejl. Manuel test i browseren: tjenerkode sendte mig til /waiter.html, ejerkode sendte mig til forsiden, en forkert kode gav den danske fejlbesked og blev på login, og uden login blev /waiter.html sendt til login. Tjenerkoden blev oprettet via POST /api/register i konsollen, da der ikke er en side til det.


## 2/12 Agent retter Postman tjekket efter login (#87)

**Prompt:** Jeg gav agenten fejlen fra CI, hvor Postman fik 401 på alle bestillinger, og bad om at rette samlingen, så den logger ind som tjener. Den skulle kun røre Postman filen og lave en plan først.

**Hvad agenten gjorde:** Den læste koden, fandt loginruten og feltet, og satte et login med tjenerkoden 9876 først i samlingen med tjek på status og rolle. Newman genbruger session cookien. Den testede mod en server uden .env, så den bruger hukommelsesbrugerne som i CI. Første forsøg ramte min gamle server på port 3000, og anden gang blev .env alligevel læst, så den startede serveren direkte med `node src/server.js`.

**Vurdering:** Fejlen var vores egen, for #87 gjorde bestillinger login pligtige, og jeg opdagede det først i CI. Efter rettelsen er der 0 fejl i Postman og 184 grønne tests. Jeg tjekkede at kun Postman filen var ændret.

## 3/12 Agent bygger login med talpad og lockout besked (#100)

**Prompt (tests, opsummeret):** Jeg skrev selv de røde tests til `pinEntry` (7) og `loginMessages` (3). Agenten fik besked på at skrive den mindste kode, der gør dem grønne, uden at ændre tests, med plan først og vente på OK. Til `pinEntry` fik den alle testene på en gang for at spare tid, og til `loginMessages` én opgave med kun to filer.

**Hvad agenten gjorde:** Skrev `addDigit`, `removeLastDigit` og `isPinComplete`, og `getLoginErrorMessage(status)`, som giver låsebeskeden ved 423 og den gamle pinkodefejl ellers. Den koblede dem på `login.js`, som ellers kun skulle have talpad og prikker. Første version brugte et dynamisk `import()` med `await` flere steder, fordi lint behandler `public/js` som almindelige scripts. Et forsøg med almindeligt `import` i samme fil fejlede på lint.

**Vurdering:** Det dynamiske `import()` var en omvej, ligesom på køkkenskærmen. Vi flyttede `login.js` til `public/js/pages`, hvor lint allerede kender moduler, og opdaterede script tagget i `login.html`. Så blev `npm run check` grøn med 229 tests, og med `loginMessages` 232. Agenten kører Node 18, så den kørte ikke Vitest, og jeg kørte testene selv. Til `pinEntry` fik agenten alle testene på en gang, så vi så ikke hver test gå fra rød til grøn en ad gangen. Agentens opsummering sagde kun, at Vitest ikke var kørt, så jeg tjekkede diffen og kørte selv testene i stedet for at stole på teksten.

**Manuel test:** Login med ejerkoden virkede først efter jeg genstartede serveren og rettede min `.env`, fordi jeg havde ramt låsen og overskrevet filen ved en fejl. Bagefter testede jeg prikker, slet, knap ved fire cifre, forkert kode, rigtig kode og låsebesked. Grænsen i koden er 5 forkerte forsøg, og så er koden låst i 5 minutter.

## 3/12 Figma Make og LLM i chat til login CSS (#57, #100)

**Brug:** Vi prøvede at bruge CSS'en fra Figma Make mockuppet direkte, men den bygger på et framework, vi ikke kender, og vi kunne ikke få det til at se ens ud. Vi brugte i stedet mockuppets værdier (farver, størrelser, afstande) og skrev vores egen CSS med klasser og BEM navne efter reglerne i #57. En LLM i chat foreslog strukturen og værdierne, og jeg lagde dem ind, testede i browseren og rettede.

**Vurdering:** Første udgave var ikke centreret og så anderledes ud end mockuppet, fordi frameworkets nulstilling manglede, og fordi inputfeltet gjorde kolonnen bredere. Det rettede vi med en lille nulstilling i `base.css` og bredder i login blokken. Nulstillingen bruger elementvælgere, som er en bevidst fortolkning af "kun klasser" i #57. Jeg tjekkede selv, at der ikke er id'er eller `!important` i CSS'en.

## 3/12 Agent laver klasser og struktur til tjenersiden (#57)

**Prompt (opsummeret):** Issue #57. Agenten skulle give tjenersiden klassenavne efter de BEM navne, vi har aftalt ud fra kundens mockup, og kun røre waiter.html, waiter.js, waiterView.js og en ny ordersView.js. Plan først og vent på mit OK. Ingen id'er til styling, ingen ændring af tests og ingen ændring i hvad siden gør.

**Hvad agenten gjorde:** Foreslog en plan, som vi godkendte med tre ændringer: en header og et indholdsområde omkring menu og bestilling, en "+" knap på hver menurække, og at visning af egne bestillinger og bekræftelse flyttes ud i ordersView.js. Derefter byggede den siden med klasserne, og id'erne blev stående til JavaScript. Tests og config er urørt.

**Vurdering:** Jeg læste hele diffen og tjekkede, at kun de fire tilladte filer var ændret. `npm run check` er grøn med 222 tests og lint uden fejl. Jeg testede siden i browseren i iPad bredde, og bestilling, note, send, annuller og egne bestillinger virker som før. Vejrlinket i toppen lagde jeg selv ind i HTML, fordi mockuppen har det. CSS'en i waiter.css skrev jeg selv med hjælp fra en LLM ud fra mockuppens værdier og tjekkede den mod reglerne i issuet: ingen id'er, ingen !important og ingen faste farver uden for variablerne.
## 3/12 Agent kobler køkkenskærmen (#81)

**Opgave:** Køkkenet skal kunne sætte en ordre i gang og markere den klar, tjeneren skal kunne trykke Hentet, og køkkenet skal få en besked, når en ret fjernes, eller en ordre annulleres.

**Arbejdsdeling:** Jeg skrev alle tests selv (`test/unit/kitchenActions.test.js`, 15 tests), og agenten skrev kun den mindste kode, der gjorde hver test grøn. Agenten kunne ikke køre Vitest (Node 18 mangler `styleText`), så jeg kørte testene selv i min egen terminal. Logikken ligger i rene funktioner i `kitchenActions.js`, og siden (`kitchen.js` og `kitchenView.js`) kalder dem.

**Vurdering:**
- Min første `inProgress` test var forkert (`'In progress'` og forkert handling), og agenten byggede kode efter den. Jeg opdagede det, før den blev committet, rettede testen, så den rød, og lod agenten rette koden.
- Agentens første `getKitchenAction` havde en `return null` ud over det, testen krævede. Det er ikke en fejl, men mere end minimalt.
- Min prompt til `advanceOrderRequest` glemte svar med fejl ud over 409 (fx 500), så første udgave svarede `ok: true` på dem. Jeg fangede det ved at læse diffen og skrev en ekstra test.
- Agentens plan for siden havde to fejl, som jeg fangede, før der blev skrevet kode: filerne ville blive for lange til lint, og `seenCount` startede på 0, så gamle notifikationer ville dukke op ved hver sideåbning.
- Agentens første kode til siden havde tre fejl: den røde note var fjernet, fejlteksten forsvandt aldrig, og opdateringen startede ikke, hvis første hentning fejlede. Menuen blev heller ikke hentet igen. Alt blev rettet, før committen.
- Lint fangede en dobbelt `vitest` import i testfilen, som testene selv ikke fangede.

**Manuel test:** Gjort i browseren med tjener og køkkenskærm. Ordre går fra Ny til I gang til Klar og forsvinder ved Hentet. Røde noter vises stadig. En fjernet ret giver en besked inden for 3 sekunder, og den bliver stående, til jeg trykker Kvitter. Annullering giver besked, og ordren forsvinder fra skærmen (testet via API, fordi annulleringsknappen kommer med #69). Efter Kvitter og genindlæsning kommer gamle beskeder ikke tilbage. Når serveren stoppes, vises en fejl, og den forsvinder af sig selv, når den startes igen.
