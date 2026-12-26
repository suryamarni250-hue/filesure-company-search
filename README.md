# FileSure Company Search

A responsive company-directory search built with HTML, CSS and vanilla JavaScript. It uses Papa Parse to read CSV data and Fuse.js for typo-tolerant search.

## 1. Add the real dataset

Download the CSV supplied in the FileSure assignment:

<https://careers.filesure.in/public/data/companies.csv>

Save it as:

`data/companies.csv`

The original 600-row CSV supplied with this project is already included at `data/companies.csv`. The app reads this file at runtime.

The supplied CSV columns are `company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, and `paid_up_capital_inr`. The app maps all seven fields. If you replace the CSV with a different schema, update the candidate lists in `mapRow()` in `app.js`.

## 2. Run locally

Because browsers restrict fetching local files using `file://`, run a small local web server from this folder.

Python:
```bash
python -m http.server 8000
```
Open <http://localhost:8000>.

Or use the VS Code Live Server extension.

## 3. Deploy free with GitHub Pages

1. Create a public GitHub repository, for example `filesure-company-search`.
2. Upload all project files and folders, including `data/companies.csv`.
3. Open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish and open the URL shown there.

You can also import the repository into Vercel or Netlify. This is a static site; no backend or build command is needed.

## 4. Features

- Fuzzy matching for company names, former names and CIN/LLPIN.
- State and status filters.
- Search result cards with identifiers and distinguishing details.
- Empty state with a clear recovery action.
- CSV load/parse error state and retry.
- Pagination, long-query cap, responsive mobile layout.
- HTML escaping for CSV-sourced content.

## 5. Before submitting

- Confirm the page loads all 600 records (or the exact row count in the supplied CSV).
- Test exact name, misspelled name, old name and CIN/LLPIN searches.
- Test each filter and combinations of filters.
- Test no-result searches, long input and mobile layout.
- Confirm the deployed URL is public and the repository is public.
- Export your genuine AI chat history into `ai-chats/`. Do not use an AI-generated reconstruction.

## Technical note

The app uses client-side fuzzy search because the assignment dataset is small (600 records). For a production system with much larger datasets, use a server-side search index and validated authoritative company identifiers.
