# CIN Checker Pro: Project Details

A complete explanation of what this project does, how it is built, and how data flows through it.

## 1. Purpose

CIN Checker Pro lets a user paste a list of Indian Corporate Identity Numbers (CIN) or LLP Identification Numbers (LLPIN) and instantly see, for each one:

- whether it is valid
- the state, year of incorporation, listing status and company class that are encoded in it
- a plain-English reason when it is invalid

Every check is saved to a History page that can be searched, filtered and exported to CSV.

Important limit: this is **format validation**. A CIN that passes is correctly formed. It is not proof that the company exists or is active on the Ministry of Corporate Affairs (MCA) register.

## 2. Tech stack

| Layer | Technology | Why |
| --- | --- | --- |
| Backend | Python, Flask | Small REST API, easy to read and test |
| Database | SQLite (Python `sqlite3`) | Zero setup, a single file, enough for history |
| CORS | Flask-CORS | Lets the React app on another port call the API |
| Server (production) | Gunicorn | Production-grade WSGI server |
| Frontend | React 18 (Create React App) | Component based UI |
| Routing | React Router | Multiple pages without page reloads |
| HTTP client | Axios | Calls the backend API |
| Styling | Plain CSS | Neon blue theme with glassmorphism |
| Tests | Python `unittest` | No extra dependency |

## 3. Architecture

```
Browser (React app, port 3000)
        |
        |  HTTP + JSON (Axios)
        v
Flask REST API (port 5000)
   |-- /api/validate, /api/validate/single, /api/format   (validation routes)
   |-- /api/history ...                                   (history routes)
   |-- /api/health, /api/status                           (health routes)
        |
        |-- validators/cin_validator.py   (pure validation logic, no I/O)
        |-- utils/company_database.py     (state codes, class codes, sample names)
        |-- database.py                   (SQLite access)
                |
                v
        cin_checker.db (SQLite file)
```

The frontend and backend are separate services. They only talk through the JSON API, so either side can be replaced or deployed independently.

## 4. Folder structure

```
CIN-Checker-Pro/
  README.md                 setup guide
  PROJECT_DETAILS.md        this file
  sample_cins.txt           CINs that return company names (for the Upload button)
  .gitignore
  backend/
    run.py                  starts the Flask server
    requirements.txt        Python dependencies
    Procfile                start command for hosting platforms
    .env / .env.example     backend settings
    app/
      __init__.py           app factory: CORS, database, routes, error handlers
      database.py           SQLite functions
      routes/
        validation.py       validate endpoints
        history.py          history endpoints
        health.py           health endpoints
      validators/
        cin_validator.py    CIN and LLPIN validation logic
      utils/
        company_database.py state codes, company classes, sample company names
    tests/
      test_validator.py     unit and API tests
  frontend/
    package.json            dependencies and scripts
    .env.example            frontend settings
    public/index.html       HTML shell
    src/
      index.js              React entry point
      index.css             global styles, theme variables, glass effects
      api.js                API base URL
      App.jsx               routes, scroll reset, 404 page
      components/
        Navbar.jsx / .css   top navigation with active link
        Footer.jsx / .css   footer
        Icons.jsx           shared SVG icons
      pages/
        Home.jsx / .css     landing page
        Checker.jsx / .css  validation tool
        History.jsx / .css  saved checks
        About.jsx / .css    project and developer info
      assets/               background images and developer photo
```

## 5. What a CIN is and how it is read

A CIN has exactly 21 characters in six parts. Example: `L65110DL1999PTC099999`

| Part | Position | Example | Meaning |
| --- | --- | --- | --- |
| 1 | 1 | `L` | Listing status. L = listed, U = unlisted |
| 2 | 2 to 6 | `65110` | Industry code (5 digits) |
| 3 | 7 to 8 | `DL` | State code (Delhi) |
| 4 | 9 to 12 | `1999` | Year of incorporation |
| 5 | 13 to 15 | `PTC` | Company class (Private Limited Company) |
| 6 | 16 to 21 | `099999` | Registration number (6 digits) |

Company classes recognised: PLC, PTC, OPC, FLC, FTC, GOI, GAP, GAT, SGC, NPL, ULL, ULT.

An LLPIN is simpler: 3 letters, a hyphen and 4 digits, for example `AAA-1234`. It carries no state or year.

Everything except the company name is decoded from the number itself. A CIN does not contain the company name, so the name comes from a lookup (section 8).

## 6. Validation logic, step by step

Implemented in `backend/app/validators/cin_validator.py`.

**Routing** (`validate_entry`): the input is normalised, then:
- if it is 10 characters or fewer and contains a hyphen, or is 3 letters plus 4 digits, it is treated as an LLPIN
- otherwise it is treated as a CIN

**Normalising** (`normalize`): uppercases the text and removes all spaces, tabs and invisible characters, and trims stray quotes, commas and semicolons. So `' l65110 dl1999ptc099999 '` works.

**CIN checks** (`validate_cin`), stopping at the first failure:
1. Length must be exactly 21. Error: "Invalid length: expected 21 characters, got N".
2. Must match the pattern: 1 letter, 5 digits, 2 letters, 4 digits, 3 letters, 6 digits.
3. First letter must be L or U.
4. State code must be a known code.
5. Year must be between 1850 and the current year. The current year is read from the system clock, so it never goes out of date.
6. The 3-letter class must be a known class.

If all checks pass, the result includes state, year, listing status, company class, the decoded parts, and the company name if the CIN is in the lookup list.

**LLPIN checks** (`validate_llpin`): accepts `AAA-1234`, and also `AAA1234` which it rewrites with a hyphen. Anything else is invalid.

**Result shape** for a valid CIN:
```json
{
  "input": "L65110DL1999PTC099999",
  "valid": true,
  "type": "CIN",
  "state": "Delhi",
  "year": "1999",
  "companyInfo": "Infosys Limited (sample)",
  "listedStatus": "Listed",
  "companyClass": "Private Limited Company",
  "details": { "listingCode": "L", "industryCode": "65110", "stateCode": "DL", "classCode": "PTC", "registrationNumber": "099999" }
}
```
For an invalid entry: `{ "input": "...", "valid": false, "type": "CIN", "error": "reason" }`.

## 7. Backend API

Base URL: `http://localhost:5000/api`

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/validate` | Validate a batch. Body: `{"entries": ["...", "..."]}` |
| POST | `/validate/single` | Validate one. Body: `{"entry": "..."}` |
| GET | `/format` | Describes the CIN and LLPIN formats and limits |
| GET | `/history` | Saved checks, newest first. Query: `q`, `status` (`valid` or `invalid`), `limit` |
| GET | `/history/export` | History as CSV text. Accepts the same `q` and `status` |
| DELETE | `/history/<id>` | Delete one entry |
| DELETE | `/history/clear` | Delete all entries |
| GET | `/health` | Health check |
| GET | `/status` | Lists available endpoints |

**`POST /validate` behaviour** (`routes/validation.py`):
1. Body must be a JSON object, otherwise 400.
2. `entries` may be a list or a string separated by newlines, commas, semicolons or tabs.
3. Each entry is normalised. Blank entries are skipped and repeated entries are removed (the count is returned as `duplicatesRemoved`).
4. With no entries left the API returns 400. With more than 500 it returns 413.
5. Each entry is validated and all results are saved to the database in one transaction.
6. The response contains `results` and a `summary` with `total`, `valid`, `invalid` and `duplicatesRemoved`.

A failure to save history never breaks validation. The user still gets results.

**Errors** are always JSON in the form `{"success": false, "error": "message", "code": "CODE"}`. Unknown paths return 404 JSON, wrong methods 405, and unexpected failures 500.

## 8. Company names

`utils/company_database.py` holds a small list of sample CINs and company names. When a CIN passes validation and is in the list, the name is added to the result. Otherwise the Details column shows decoded information only, for example "Unlisted, Private Limited Company".

Entries marked "(sample)" are made-up examples for demonstration. A few real CINs are included without that mark. A production system would replace this list with a call to an MCA data source or a paid company-data API. Only the lookup step would change.

`sample_cins.txt` contains exactly the CINs in this list, so uploading it shows company names for every row.

## 9. Database

SQLite file `backend/app/cin_checker.db`, created automatically on first start. The path can be changed with the `DB_PATH` environment variable.

Table `validation_history`:

| Column | Type | Notes |
| --- | --- | --- |
| id | integer | primary key, auto increment |
| input | text | the normalised entry |
| valid | boolean | stored as 1 or 0 |
| type | text | `CIN` or `LLPIN` |
| state | text | null if invalid |
| year | text | null if invalid |
| company_info | text | company name if known |
| error | text | reason if invalid |
| created_at | timestamp | set by SQLite in UTC |

An index on `created_at` keeps the newest-first listing fast.

`database.py` opens a connection per operation through a context manager that always commits on success and closes the connection. Searching uses `LIKE` across input, company, state and error. All SQL uses parameters, so user input cannot inject SQL.

**Time handling:** SQLite stores UTC. The API returns `created_at` as an ISO 8601 UTC string ending in `Z`. The browser converts it to the viewer's local time for display. The CSV export converts it to the server's local time.

## 10. Frontend

**Entry and routing.** `index.js` renders `App.jsx`, which sets up React Router with the routes `/`, `/checker`, `/history`, `/about` and a catch-all 404 page. A small component scrolls to the top on every route change. Navbar and Footer appear on every page.

**API access.** `api.js` exports `API_BASE_URL`, taken from `REACT_APP_API_URL`, falling back to `http://localhost:5000/api`. Axios calls use this base.

**Pages**

- **Home:** hero section, feature cards, an interactive breakdown of a CIN, and calls to action. The "How a CIN works" button scrolls to the breakdown.
- **Checker:** the main tool.
  - A textarea accepts entries separated by lines, commas, semicolons or tabs. A live counter shows `n / 500`.
  - Buttons: Try sample, Upload file (.txt or .csv up to 1 MB), Clear. Ctrl or Cmd + Enter runs the check.
  - On submit it POSTs to `/validate`. Results show a summary (total, valid, need attention), a duplicate notice, filter tabs (All, Valid, Invalid) and a table.
  - Copy puts tab-separated rows on the clipboard for pasting into a spreadsheet. CSV downloads the visible rows.
  - Errors are explained: server messages are shown as sent, and a missing server shows "Cannot reach the server".
- **History:** loads `/history` and shows a stats bar, a debounced search box (300 ms), Valid/Invalid filter, a table with per-row delete, CSV download (respecting current filters) and Clear History with an inline confirmation. Empty, loading and error states each have their own message, and errors include a Retry button.
- **About:** project overview, tech stack, features and the developer profile with photo.

**State.** Each page keeps its own state with React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`). There is no global store because pages do not share state; they share data through the API.

**Icons.** `components/Icons.jsx` holds one shared SVG wrapper and named icons, so all icons use the same size, stroke and colour handling.

## 11. End-to-end data flow

1. The user pastes CINs on the Checker page and presses Ctrl + Enter.
2. The page splits the text into entries, checks the 500 limit, and POSTs `{entries: [...]}` to `/api/validate`.
3. Flask cleans and de-duplicates the entries and validates each one.
4. Flask saves all results to SQLite and returns results plus a summary.
5. The page renders the table. The user can filter, copy or download it.
6. Later, the History page calls `GET /api/history`, which reads the saved rows and returns them with overall stats.
7. The user can search, filter, delete, or export. Export calls `/api/history/export`, which returns CSV text and a filename, and the browser downloads it as a file.

## 12. Design system

Defined as CSS variables in `index.css`.

- Colours: neon blue `#00D9FF`, cyan `#00F0FF`, purple `#9D00FF`, dark background `#0a0e27`, success `#00ff88`, danger `#ff0055`.
- Glassmorphism: translucent dark panels with a backdrop blur and a thin cyan border (the `glass` and `glass-card` classes).
- Each page owns its own background image so backgrounds do not bleed between pages: Home and About use `background.png`, Checker and History use `bg-2.png`, each with a dark overlay for readability.
- Responsive: layouts use CSS Grid and Flexbox with breakpoints at 1024 px and 768 px. The navbar stacks on phones, and tables scroll sideways inside their card.

## 12a. Configuration

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | backend | 5000 | Server port |
| `FLASK_DEBUG` | backend | False | Auto reload and debugger when True |
| `CORS_ORIGINS` | backend | `*` | Comma-separated list of allowed frontend origins |
| `DB_PATH` | backend | `app/cin_checker.db` | SQLite file location |
| `REACT_APP_API_URL` | frontend | `http://localhost:5000/api` | Backend API address |

## 13. Testing

`backend/tests/test_validator.py` has 10 tests.

- Validator tests: valid CIN, lowercase and spaces, wrong length, bad year, bad state, bad class, future year, bad listing letter, and LLPIN variants.
- API tests (Flask test client with a temporary database): batch validation with de-duplication, history search and filters, bad request handling, the 500 entry limit, CSV export and single-entry delete.

Run them with `python -m unittest discover -s tests -v` from the `backend` folder.

## 14. Security and robustness

- All database queries are parameterised.
- Input is size-limited (500 entries per request, 1 MB per uploaded file) and type-checked.
- React escapes displayed text, so pasted content cannot inject HTML.
- CORS can be limited to the frontend's address with `CORS_ORIGINS`.
- Debug mode is off unless enabled, so production does not expose the debugger.
- Failures return structured JSON errors rather than stack traces.
