# Smart Farming

This project contains:
- A React frontend for the smart farming dashboard and AI features.
- A Node.js backend for authentication and OTP-based account flows.
- A FastAPI Python service for soil suitability, disease detection, yield prediction, growth monitoring, and weather advisory.

## Local development

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Node backend
```bash
cd backend
npm install
cp .env.example .env
npm start
```

### Python backend
```bash
cd backend/Python
# On Ubuntu/Codespaces, install OpenCV's system library first:
sudo apt-get update && sudo apt-get install -y libgl1
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8001
```

## Deployment notes
- GitHub Pages serves only the built frontend; deploy the Node.js and Python APIs separately.
- The Node backend uses the port from the `PORT` environment variable.
- The Python backend should be exposed on the same `PORT` or via a separate process depending on the hosting platform.
- The Render Python service pins Python and CPU-only PyTorch to reduce deployment memory use. Disease detection loads YOLO on its first request; if that request exceeds the service's memory limit, use a larger Render instance.

## MongoDB setup
The Node authentication API stores users and OTPs in MongoDB. Configure `MONGODB_URI` in `backend/.env` for local development and in the Node service's environment settings for deployment.

For MongoDB Atlas:
1. Create a cluster and a database user with a strong password.
2. Configure Atlas Network Access to allow connections from your backend host. Prefer the host's outbound IP ranges when available.
3. In Atlas, choose **Connect > Drivers** and copy the Node.js connection string. Replace the password placeholder and include a database name, for example:
   `mongodb+srv://<db-user>:<url-encoded-password>@<cluster-host>/smart_farming?retryWrites=true&w=majority`
4. Put the complete URI in `MONGODB_URI`. URL-encode special characters in the database user's password. Never commit the URI or put it in frontend environment variables.

For local development, install/run MongoDB locally and use the example URI in `backend/.env.example` (`mongodb://127.0.0.1:27017/smart_farming`). The backend will not start if `MONGODB_URI` is missing or MongoDB cannot be reached.

Existing Loki JSON files are not automatically imported into MongoDB. New registrations and OTPs are stored in the `users` and `otps` collections; existing accounts need to be migrated separately or registered again.

## GitHub Pages deployment
The GitHub Actions workflow builds the frontend with relative asset paths, so it works at the project URL `/Smart_Farming/`.

Deploy the Node.js and Python services from `render.yaml` first. In the repository's **Settings > Secrets and variables > Actions > Variables**, set:
- `VITE_NODE_API_URL` to the public Node service URL (for example, `https://smart-farming-node.onrender.com`).
- `VITE_PYTHON_API_URL` to the public Python service URL (for example, `https://smart-farming-python.onrender.com`).

The workflow uses those Render URLs as defaults. If your Render service URLs differ, set the variables and rerun the **Deploy frontend to GitHub Pages** workflow so Vite embeds the correct URLs.

## Render deployment
1. Create a Render Blueprint from this repository's `render.yaml`.
2. Deploy the two services:
   - `smart-farming-node` using `backend` as `rootDir`, `npm install` and `npm start`.
   - `smart-farming-python` using `backend/Python` as `rootDir`, `pip install -r requirements.txt` and `uvicorn main:app --host 0.0.0.0 --port $PORT`.
3. Add `MONGODB_URI`, `EMAIL_USER`, and `EMAIL_PASS` to the Node Render service as environment variables. `render.yaml` marks these values as secrets to be entered in Render. For Gmail, `EMAIL_PASS` must be an App Password, not the normal account password.

## Vercel deployment
1. Deploy the `frontend` folder to Vercel.
2. Set `VITE_NODE_API_URL` to the Node backend URL and `VITE_PYTHON_API_URL` to the Python backend URL.
3. Add `vercel.json` in `frontend` with static build settings.

## Netlify deployment
1. Deploy both backend services first using `render.yaml`.
2. Confirm the Node service responds to `/login` and the Python service responds to `/docs`.
3. Create a Netlify site from this repository.
4. Netlify will use `netlify.toml`, build from `frontend`, and publish `frontend/dist`.
5. In **Site configuration > Environment variables**, add the actual public backend URLs:
  - `VITE_NODE_API_URL=https://<your-node-service>.onrender.com`
  - `VITE_PYTHON_API_URL=https://<your-python-service>.onrender.com`
6. Add `EMAIL_USER` and `EMAIL_PASS` to the Node Render service. For Gmail, `EMAIL_PASS` must be an App Password, not the normal account password.
7. Redeploy Netlify after changing environment variables because Vite injects them during the build.

The frontend uses `HashRouter`, so the Netlify SPA redirect is included for direct route access. Never commit `frontend/.env` or `backend/.env`; use the example files as templates only.
