# Master’s Compass

Master’s Compass is a local tracker for the 2028 master’s admissions cycle. It starts with 50 university and program records. Use it to compare tuition and funding, shortlist programs, track application statuses, and keep personal notes.

## Run locally

1. Install [Node.js 24 LTS](https://nodejs.org/). The minimum supported version is Node.js 22.13.
2. Clone this repository or download and extract its ZIP. Open a terminal in the folder containing `server.mjs`.
3. Start the app.

   ```sh
   node server.mjs
   ```

4. Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Press Ctrl+C in the terminal to stop the server.

The repository includes the compiled frontend in `dist/`, so you can run the app offline with Node.js alone. The server listens only on your computer. Official university links open on the web.

If port 3000 is busy, choose another port and open the URL printed by the server.

| Terminal | Command |
| --- | --- |
| macOS or Linux | `PORT=3001 node server.mjs` |
| Windows PowerShell | `$env:PORT=3001; node server.mjs` |
| Windows Command Prompt | `set PORT=3001&& node server.mjs` |

## Use the tracker

- Search, sort, and filter by country, field, application status, funding, or tuition. Switch between list and card views.
- Open a university profile to read the application details, update its status, or edit notes. Use **Add university** to add a program.
- Use **Export CSV** to download the records in the current filtered view.

## Back up your data

The first launch creates `data/universities.sqlite` and loads the 50 starter records. Changes are saved to this database on your computer. Each installation has its own data, independent of the hosted ChatGPT site.

To back up, stop the server and copy the entire `data/` folder. To restore, stop the server and replace the `data/` folder with your backup. The database is excluded from Git. Keep a backup before resetting it, since the next launch with an empty data folder starts from the original records.

## Develop

From the project root, install the locked dependencies and rebuild the frontend.

```sh
npm ci
npm run typecheck
npm run build
npm start
```

For hot reload, keep `npm start` running on port 3000. In a second terminal, run `npm run dev` and open [http://127.0.0.1:5173](http://127.0.0.1:5173). To update the bundled app after changing the frontend, run `npm run build` again and include the rebuilt `dist/` in your commit.

| Path | Purpose |
| --- | --- |
| `src/` | React dashboard and styles |
| `lib/seed.json` | Starter records for new databases |
| `lib/universities.ts` | Record types and helpers |
| `server.mjs` | Local HTTP server and SQLite storage |
| `dist/` | Compiled frontend served by the local app |

## About the starter records

Rankings use the QS 2027 edition where available. Tuition and scholarship figures are 2026–27 benchmarks, and difficulty scores are subjective estimates. Confirm eligibility, fees, funding, and deadlines with each university for your 2028 application.
