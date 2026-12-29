# CIN Checker Pro: Setup Guide

This guide takes you from zero to a running copy of the app, starting from the GitHub repository. Follow the steps in order.

## 1. What you need installed

| Tool | Version | Check with |
| --- | --- | --- |
| Git | any recent | `git --version` |
| Python | 3.9 or newer | `python --version` |
| Node.js (includes npm) | 18 or newer | `node --version` and `npm --version` |

If a command is not found, install that tool and open a new terminal window.

## 2. Get the code from GitHub

```bash
git clone https://github.com/<your-username>/CIN-Checker-Pro.git
cd CIN-Checker-Pro
```

Replace `<your-username>` with the GitHub account that owns the repository.

## 3. Start the backend (Terminal 1)

Windows (PowerShell):
```bash
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
python run.py
```

macOS / Linux:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python run.py
```

If PowerShell blocks the activate script, run `Set-ExecutionPolicy -Scope Process Bypass` first and try again.

You should see `Running on http://127.0.0.1:5000`. Leave this terminal open.

Check it works by opening http://localhost:5000/api/health in a browser. You should see `"status": "healthy"`.

## 4. Start the frontend (Terminal 2)

Open a second terminal in the project folder:

```bash
cd frontend
npm install
npm start
```

The app opens at http://localhost:3000. Leave this terminal open too.

## 5. Try it

1. Open the **Checker** page.
2. Click **Try sample**, then **Check Now** (or press Ctrl + Enter).
3. To see company names, click **Upload file** and choose `sample_cins.txt` from the project root. Every CIN in that file returns a company name.
4. Open the **History** page to see saved checks. You can search, filter, delete rows and download a CSV.

## 6. Optional configuration

Copy the example files and edit them if you need different values.

Backend (`backend/.env`):
```
FLASK_DEBUG=False
PORT=5000
CORS_ORIGINS=http://localhost:3000
```

Frontend (`frontend/.env`):
```
REACT_APP_API_URL=http://localhost:5000/api
```

Restart the matching terminal after changing a `.env` file.

Set `FLASK_DEBUG=True` while developing if you want the backend to reload when you edit code.

## 7. Run the tests

```bash
cd backend
python -m unittest discover -s tests -v
```

All tests should pass.

## 8. Troubleshooting

| Problem | Fix |
| --- | --- |
| History page says "Cannot reach the server" | The backend is not running. Start it (step 3). |
| `/api/history` shows "Not Found" after an update | An old backend is still running. Close every backend terminal, then start one fresh. |
| `Address already in use` on port 5000 | Another program is using the port. Stop it, or set a different `PORT` in `backend/.env` and the same port in `REACT_APP_API_URL`. |
| `npm install` fails | Delete `frontend/node_modules` and run `npm install` again. Check Node is version 18 or newer. |
| Browser shows old design or data | Hard refresh with Ctrl + Shift + R. |
| CORS error in the browser console | Set `CORS_ORIGINS` in `backend/.env` to the exact address of the frontend, then restart the backend. |

## 9. Deploy

Backend (for example on Render or Railway):
- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn run:app`
- Environment variable: `CORS_ORIGINS` set to your frontend URL

Frontend (for example on Vercel or Netlify):
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `build`
- Environment variable: `REACT_APP_API_URL` set to `https://<your-backend-url>/api`

Deploy the backend first, then set the frontend variable to the backend URL, then deploy the frontend. Free hosting resets the SQLite file on each redeploy, so history is cleared after a redeploy.

## 10. Publish your own changes to GitHub

```bash
git add .
git commit -m "Describe your change"
git push
```

For the full explanation of how the project works, read `PROJECT_DETAILS.md`.
