<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/2bce6e12-8e86-497d-9a6c-372bf2ee28e4

## Run Locally

**Prerequisites:** Node.js

1. Install frontend dependencies:
   `npm install`
2. Install backend dependencies:
   `cd server && npm install`
3. Create a backend `.env` file in the `server` folder with:
   `GEMINI_API_KEY=your-gemini-api-key`
   `ALLOWED_ORIGIN=http://localhost:5173`
4. Create a frontend `.env.local` file in the repo root with:
   `VITE_API_BASE_URL=http://localhost:3001`
5. Start the backend in one terminal:
   `cd server && npm start`
6. Start the frontend in another terminal:
   `npm run dev`

The frontend will call the backend via the `VITE_API_BASE_URL` environment variable.

## Deploy

### Frontend (Vercel)

1. Push this repository to GitHub.
2. Create a new Vercel project pointing at the repo.
3. Set the root project folder to the repository root.
4. Set the build command to:
   `npm run build`
5. Set the output directory to:
   `dist`
6. Set `VITE_API_BASE_URL` in Vercel Environment Variables to the Render backend URL, e.g.:
   `https://your-backend.onrender.com`

### Backend (Render)

1. Create a new Render Web Service.
2. Connect to the same repository and set the service root to `server`.
3. Set the Start Command to:
   `npm start`
4. Add the environment variable:
   `GEMINI_API_KEY=your-gemini-api-key`
5. (Optional) Set `ALLOWED_ORIGIN` to your Vercel app URL if you want to restrict CORS.

If you use `render.yaml`, Render can automatically configure the backend service from this repository. 

After deploy, the frontend will call the Render backend for all Gemini AI requests, keeping your API key secure.
