# Agri Solution AI
One app for Bangladeshi farmers: disease identification (step by step, photo, text, voice), disease map, weather advisory, crop profit and loss, farm records, machine booking, market, loans and schemes, community, and an AI agent desk. No login.

## Run
    npm install
    cp .env.example .env.local   # add GEMINI_API_KEY
    npm run dev

## Deploy
Import the repo in Vercel and add `GEMINI_API_KEY` under Environment Variables. Without a key, text-based disease matching still works offline; photo analysis and the agent desk need the key.

## Data
`lib/data/*` and `lib/kb.json` come from the team's AgriPulse AI project (loans, government schemes, banks, machines, 24 crops, prices, districts, disease knowledge base). Prices and rates are indicative: verify before relying on them.
Farm records, bookings and outbreak reports are stored in the browser (localStorage), not a server.

License: MIT
