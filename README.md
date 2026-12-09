# Smart Farming

This project contains:
- A React frontend for the smart farming dashboard and AI features.
- A Node.js backend for authentication and OTP-based account flows.
- A FastAPI Python service for soil suitability, disease detection, yield prediction, growth monitoring, and weather advisory specialy for Egg plant farming.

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
sudo apt-get update && sudo apt-get install -y libgl1
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8001
```

## Deployment notes
- GitHub Pages serves only the built frontend; deploy the Node.js and Python APIs separately.
- The Node backend uses the port from the `PORT` environment variable.
- The Python backend should be exposed on the same `PORT` or via a separate process depending on the hosting platform.
- Configure `BREVO_API_KEY`, the verified `BREVO_SENDER_EMAIL`, and the destination `CONTACT_RECEIVER_EMAIL` in the Node service environment. Use the same variables in `backend/.env` for local testing.

## MongoDB setup
The Node authentication API stores users and OTPs in MongoDB. Configure `MONGODB_URI` in `backend/.env` for local development and in the Node service's environment settings for deployment.

For MongoDB Atlas:
1. Create a cluster and a database user
2. Configure Atlas Network Access to allow connections from your backend host. Prefer the host's outbound IP ranges when available.