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

**Vurdering:** To af testene til `findNewOrders` (ekstra ordre og tom liste) var grønne uden at have været røde, fordi agenten havde skrevet koden foran testene. Vi satte funktionen tilbage til `return [];`, så begge tests blev røde, og agenten implementerede filteret bagefter. Det dynamiske `import()` var en omvej, så vi tilføjede en lint regel for `public/js/pages`, flyttede siden dertil og brugte et almindeligt `import`. Vi kørte selv `npm run check` (138 tests og lint grøn) og testede siden manuelt: en ordre med note dukkede op inden for 3 sekunder med noten i rødt, og fejlbeskeden kom og forsvandt igen, da serveren blev stoppet og startet. En Vitest worker crashede en enkelt gang, næste kørsel var grøn, og årsagen er ukendt. `findNewOrders` bruges ikke af siden endnu, den er til lyd ved nye ordrer i #30.