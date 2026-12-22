# AP Quantum Route Optimizer

Interactive route-planning dashboard for Andhra Pradesh. The React frontend
uses the Flask API for route optimization, quantum simulation, and weather.

## Run locally

Start the backend from the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
python -m backend.app
```

In a second terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).
Vite forwards `/api` requests to `http://127.0.0.1:5000`; the dashboard shows
the backend connection state and offers a retry if Flask is unavailable.

To use another backend host in development, set `VITE_BACKEND_URL` before
starting Vite. To call a separately hosted API directly, set `VITE_API_URL`
to its `/api` URL.

## Deploy to Render

The repository includes a Render Blueprint in `render.yaml` for the Flask
API. Push the repository to GitHub, create a new Blueprint in Render, and
select this repository. Configure the API CORS origin for the GitHub Pages
site after deployment.

The browser's live GPS tracking requires the user's permission and a secure
HTTPS connection. Coordinates stay in the browser and are not sent to the
backend. The displayed distance to the nearest selected stop is a
straight-line estimate, not a road route.

The Blueprint uses Render's free API service, which may sleep when idle and
take longer to answer the first request after inactivity. An always-on API
requires selecting a paid Render instance.

## Deploy the frontend with GitHub Pages

The [Pages workflow](.github/workflows/deploy-pages.yml) builds the React
application and publishes `frontend/dist` on every push to `main`.

1. In GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Deploy the Flask API on Render using `render.yaml`.
3. In GitHub, open **Settings > Secrets and variables > Actions > Variables**
   and create `BACKEND_API_URL`, for example:
   `https://your-service-name.onrender.com/api`.
4. Re-run the Pages workflow.
5. Add the exact GitHub Pages origin
   `https://garlapatinagalakshmi09-rgb.github.io` to the Render
   `CORS_ORIGINS` environment variable.

GitHub Pages is only static hosting. It cannot run Flask, Qiskit, or the
weather/OSRM backend. The frontend can be hosted on GitHub Pages only while
the API is hosted separately on a server platform.