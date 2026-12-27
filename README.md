# Color Vote — Black vs White

## Try it immediately

Extract the ZIP and double-click public/index.html. The DEMO badge identifies the offline preview. Its sample totals and leaderboard are fictional. Your choice stays in that browser. This mode never contacts a server.

## Run the full game locally

Use Node.js 24 and npm. From the folder containing package.json run

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000 in a browser. Use a separate browser profile for a second voter. Local mode uses the PostgreSQL-compatible PGlite engine and persists data in .local-db. It starts at zero, independently of the demo. No country is inferred locally. To test country totals, put TEST_COUNTRY=IN in .env.local and restart the server.

Run `npm test` to check duplicate handling, country rankings and two competing votes at the finish line.

## Host on Vercel

1. Put this folder in a Git repository. Import the repository into Vercel and select the directory containing package.json as the project root. Use the Other preset. The supplied vercel.json serves public/ and the Node function at /api/vote.
2. Connect a PostgreSQL database such as Neon using the project's Storage tab or supply a pooled PostgreSQL connection string as DATABASE_URL in Vercel's environment settings. POSTGRES_URL also works. Use the provider's TLS settings. The database role needs permission to create tables. Use a separate database for previews so preview votes cannot change production results.
3. Deploy or redeploy after adding the variable. The first request creates the tables. There is no manual SQL setup. The LIVE badge and a zero count indicate an empty game. If the game stays offline, check the function logs, connection string, and database permissions.
4. Share your production URL. Test on a preview environment first. A production vote is permanent.

Alternatively, with the project linked and its database configured, run `npx vercel --prod` from the project root. Never commit credentials. Do not deploy just public/ for live voting.

Useful documentation
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
- [PostgreSQL on Vercel](https://vercel.com/docs/postgres)
- [Request country header](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country)

## Rules and limits

- A random token in local storage identifies a browser profile. PostgreSQL stores its hash and the chosen side. A unique key prevents the same token from voting twice. Clearing storage, using another profile or generating new tokens allows additional votes. For a high-stakes public competition add verified sign-in, abuse controls, and rate limits before launch.
- A transaction locks the score while recording each ballot. It also updates the top-country counts using Vercel's approximate country code when present. No raw IP address is stored by this application.
- Visible pages refresh every four seconds. The percentages show the actual share to one decimal place. Movement of the center seam is limited to keep both buttons visible. Voting ends at exactly 1,000,000, including a possible draw.
- The target is a vote cap, not a load-test result. Monitor database capacity, connection limits, and function usage as traffic grows. At high concurrency consider sharing a cached public tally and separating voter status from the poll.
- The game uses local vector animation, optional synthesized click effects, and bundled fonts. Font licenses are in public/fonts/.
