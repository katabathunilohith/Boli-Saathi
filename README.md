# Boli Saathi

Boli Saathi helps students and households in India use their voice to understand a notice, ask a classroom question or practise a skill. The interface, activity descriptions and spoken controls support English, हिन्दी, తెలుగు, தமிழ் and ಕನ್ನಡ.

## Evaluate from a fresh checkout

With Node.js 22.13 or newer installed, run these commands from the repository root:

```sh
npm ci
npm start
```

Open [Boli Saathi on localhost](http://localhost:3000). No account, database installation or API key is needed for the built-in activities. To try the main journey:

1. Choose a language or use the speaker button to listen to the language options.
2. Open **Chitthi Saathi**, listen to the sample school notice, and complete its three practice questions. You can speak your answer or choose a button.
3. Open **My progress** to review your score and next practice. In the database-free demo, practice and reminders belong to this browser tab. When session storage is available, they survive a refresh.

To evaluate live questions, uploads, resource searches and personal AI suggestions on your own checkout, copy `.env.example` to `.env`, set **`GROQ_API_KEY`**, and restart the server. On a hosted submission the organiser sets this secret once and evaluators just open the app's URL. Leave `DATABASE_URL` empty for database-free operation.

## Activities

| Tool | Activity |
| --- | --- |
| Chitthi Saathi | Ask who a notice applies to and what it requires. Paste text or attach a photo or PDF, then set an in-app reminder. |
| Ghar Ki Class | Understand an assignment and practise helping a child at home. |
| Sawal Setu | Turn a spoken thought into a classroom question. |
| Book Khojo | Find a section of a supplied text and hear it read aloud. |
| Kaam Se Padhai | Practise reading everyday words, signs and labels. |
| Practical Saathi | Follow and repeat steps in a practical activity. |

Use localhost or HTTPS for microphone access. Speech recognition and the available read-aloud languages depend on the device and browser. Text and button controls are available throughout. Reminders appear when the notice page is open.

## Publish for evaluators after pushing to GitHub

1. Connect the repository to Render as a **Blueprint** using the included `render.yaml`. It defines the Node web app and a private, managed PostgreSQL database. Review the plan prices when creating these resources.
2. Supply `GROQ_API_KEY` as a **Render environment secret**. The Blueprint supplies the cloud database connection through `DATABASE_URL`. Schema migrations run when the server starts. Use the hosting dashboard to update secrets.
3. Once deployment and the `/healthz` check succeed, share the **HTTPS web service URL** with evaluators. They can create a learner account at `/login`, review `/terms`, and use persistent progress across visits and devices.

GitHub stores the source and runs CI. The interactive app needs its Node web service for live Groq requests, sessions and database access. GitHub Pages alone serves static files. To host only the evaluator demo, deploy the same Node service with `GROQ_API_KEY` set and `DATABASE_URL` empty. A single running demo instance allows up to 24 AI attempts per visitor session and 120 total per UTC day. In account mode, PostgreSQL enforces the daily allowance of 24 per account.

The app sends the chosen question and any attached material to Groq when the learner asks for help. Online material searches use a general topic and return links to official educational resources. For personalised suggestions, the app sends aggregate practice scores. Account-mode progress is stored in hosted PostgreSQL. The graph reports accuracy on the app’s scored questions over the most recent 30 days.

## Verification

Run `npx playwright install chromium` once, then `npm run verify`. Alternatively, set `CHROME_PATH` to an installed Chrome executable. The suite runs without credentials or a local database. Tests specific to PostgreSQL run when `TEST_DATABASE_URL` explicitly points to a disposable test database.

GitHub Actions tests changes on pull requests and pushes to `main` using a disposable PostgreSQL service, Playwright and a production Docker build. The Render Blueprint gates automatic deployments on passing CI. Database URLs, API keys, machine-specific data and test artifacts are excluded from Git.
