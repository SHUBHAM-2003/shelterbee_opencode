How to preview live on Vercel
- You will deploy the app to Vercel using Next.js API routes for admin, and the frontend for guests/owners.
- After you connect this repo to Vercel and set the environment variables, Vercel will create a live preview URL for every push (or PR) you make.
- To see the live preview visually:
  1) Go to the Vercel dashboard (vercel.com) and select your project.
  2) Open the latest deployment (the preview) from the list of recent deployments. It will show the unique URL like https://<project>.vercel.app.
  3) Use the preview URL to test the app as a real user. For admin flows, log in with the admin credentials you configure and access the admin sections.
- Important: For production deployment, set the environment variables in Vercel (e.g., FIREBASE_ADMIN_SA_BASE64, GEMINI_API key if used, SMTP settings) and ensure admin-only endpoints are guarded on the server side.
- Local preview during development can also be started with a local server if you run the backend (if you choose to run the Express server) via npm run dev and visiting http://localhost:3000.

Notes:
- The admin API lives under api/admin and is protected by Firebase ID token verification; you must provide a valid Firebase-authenticated admin user when calling admin endpoints from the frontend.
- The live preview URL is automatically updated by Vercel for each deployment; share it with your team for quick feedback.
