# Papertrail PDF Reader

Papertrail is a PDF question-answering app. The FastAPI backend extracts PDF text, indexes it with Sentence Transformers and ChromaDB, and uses Gemini to answer questions. The React frontend is a Firebase Hosting-ready interface.

## Local development

Install backend dependencies from the repository root:

```bash
python -m pip install -r backend/requirements.txt
```

Set the Gemini key in your shell. Never put this key in React or commit it to Git:

```bash
export GEMINI_API_KEY="your-gemini-api-key"
```

Start the API:

```bash
uvicorn backend.app.main:app --reload
```

Start the React app in a second terminal:

```bash
cd frontend-react
npm install
npm run dev
```

The React app uses `http://127.0.0.1:8000` by default. For a deployed API, create `frontend-react/.env.local` with:

```bash
VITE_API_URL=https://your-api.example.com
```

## Firebase Hosting

Firebase Hosting serves the built React files; it does not run the Python API. Deploy the backend separately on a service that supports FastAPI, then set `VITE_API_URL` to its HTTPS URL.

```bash
cd frontend-react
npm run build
cd ..
firebase login
firebase use YOUR_FIREBASE_PROJECT_ID
firebase deploy --only hosting
```

Set `FRONTEND_ORIGIN` on the backend to the Firebase Hosting URL, for example `https://YOUR_PROJECT_ID.web.app`, so CORS permits the hosted frontend.

For Gemini, store `GEMINI_API_KEY` as a secret in the backend deployment platform. Firebase Hosting client-side environment variables are public, so only `VITE_API_URL` belongs in the frontend build.

## Existing Streamlit UI

The original interface remains available:

```bash
streamlit run frontend/chat.py
```
