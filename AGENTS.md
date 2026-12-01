# Agent instructions: Cafe Guf ordering system

Node.js and Express 5 REST API with a plain HTML frontend. Orders are stored in MongoDB (Mongoose) when `MONGODB_URI` is set, otherwise in memory. Waiters create orders per table, the kitchen sees and marks them, the owner manages menu, receipts and revenue. The stories are the GitHub issues (Story 1 to 22). Work in small steps, one issue at a time. We must be able to explain every line, so keep the code simple.

## Before you say done

1. Run `npm run check`. It must be green (tests and lint).
2. Tell us which files you changed, and anything we did not ask for.
3. If lint fails, fix the code. Limits: 40 lines per function, 120 lines per file (tests are exempt), 4 parameters, complexity 6. Never use `eslint-disable`. If a lint rule does not fit, stop and ask. Changes to `eslint.config.js` need their own issue.

## Working method

1. TDD: we write the failing test. You write only the smallest code that makes that one test pass. Do not add code for tests that do not exist yet. Clean up only after it is green and only if we ask.
2. Make a short plan first and wait for our OK before you change code.
3. Never change a test to make it pass. If a test fails or looks wrong, stop and ask us.
4. Tests use Vitest, Arrange Act Assert, named `thing_scenario_expected`, and cover failure cases (400, 404) too. Services: `test/unit` with fakes. Endpoints: `test/integration` with supertest, `request(createApp())`. Mongo: `test/mongo`.
5. The acceptance criteria in the issue are the definition of done. One branch per issue, named like the issue title.

## Structure

ES modules only, with file extension in imports. Server on port 3000. Each layer only knows the one below it.

1. Only `src/server.js` and `src/app.js` wire things together. Middleware order in `createApp`: `logger`, `express.json()`, `express.static` for `public/`, routes, `notFound`, `errorHandler`.
2. `routes` map URLs to controllers. `controllers` handle `req` and `res`, validate input and choose status codes. `services` have the rules. `repositories` hold the data (MongoDB or memory).
3. `models/` has the Mongoose schemas. Bills are stored inside the order.
4. Dependencies come in as parameters. Tests pass in fakes (fx a fake `fetch`) instead of mocking modules. Use `path.join(import.meta.dirname, ...)` for paths.
5. The database address is `MONGODB_URI` in `.env`. `npm run check` must not need a running database. Mongo tests (`npm run test:mongo`, need Docker) are not part of `npm run check`.
6. A new repository method needs a Mongo version and a test in `test/mongo`.

## API

1. Status codes: 200 read, 201 create, 204 delete (no body), 400 invalid input, 404 unknown id or route, 409 order already paid, 500 other errors.
2. Invalid JSON and wrong types give 400, never a crash. Trim text on the server.
3. Errors are `{ "error": "..." }` with a fixed text, never `err.message` or a stack trace. Log the real error with `console.error`. API errors are in English, frontend messages in Danish.
4. Only add the endpoints the issues ask for.

## Frontend

Plain JavaScript with `fetch` (POST needs `Content-Type: application/json` and `JSON.stringify`). Never call `response.json()` on DELETE. Use `createElement` and `textContent`, never `innerHTML`. Check `response.ok` and show an error. Semantic HTML and a clear layout (CRAP).

## Rules

1. Code, comments and commit messages are in English (order, table, dish, bill, receipt, waiter, kitchen).
2. async/await only. No new packages without asking. Never change versions in `package.json`. If tests will not run in your environment, say so instead of fixing it.
3. Only edit the files in the issue, on its branch. Merge `main` in before a PR. The PR says `Closes #` and the issue number.
4. If something looks wrong or there is a merge conflict, stop and tell us.
5. Every PR describes what the agent was asked, what it changed and what we checked in the diff. The reviewer writes at least one question and the author answers in their own words.
6. The README reflection answers and the report text are ours. Do not write them.