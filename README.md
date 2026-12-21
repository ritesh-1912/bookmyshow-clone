# BookMyShow Clone

A full-stack clone of [BookMyShow](https://www.bookmyshow.com/) — India's largest ticket booking platform for movies, plays, and live events. Browse movies, view details, and make payments with Razorpay API integration within the application.

**Live Demo:** [bookmyshow-clone-rust.vercel.app](https://bookmyshow-clone-rust.vercel.app)

---

## Features

- **Movie Discovery** — Browse popular, top-rated, and upcoming movies via TMDB API
- **Movie Details** — View synopsis, cast & crew, similar movies, and recommendations
- **Plays & Events** — Browse live events and plays with filters (date, language)
- **Razorpay Payments** — Secure payment flow for buying/renting movies (test mode)
- **Responsive UI** — Mobile-friendly design with Tailwind CSS
- **Hero Carousel** — Featured movies with slick carousel
- **Premiers Section** — New releases every Friday
- **Online Stream Events** — Discover streaming events

---

## Tech Stack

| Category | Technologies |
|----------|--------------|
| **Frontend** | React 19, React Router v7 |
| **Backend** | Node.js, Express |
| **Styling** | Tailwind CSS, Bootstrap |
| **UI Components** | Headless UI, React Slick |
| **HTTP** | Axios |
| **Payments** | Razorpay Checkout & Server Verification |
| **Data** | TMDB API (The Movie Database) |

---

## Project Structure

```
bookmyshow-clone/
├── public/
│   └── index.html          # Entry HTML with embedded icon
├── server/
│   ├── routes/
│   │   ├── movies.js       # TMDB proxy endpoints
│   │   └── payments.js     # Razorpay order & signature verification
│   ├── .env.example        # Backend environment variables template
│   ├── index.js            # Express app entry point (Render Web Service)
│   └── package.json
├── src/
│   ├── components/         # Reusable components
│   │   ├── Cast/           # Cast & crew display
│   │   ├── Entertainment/  # Entertainment cards
│   │   ├── HeroCarousel/   # Hero slider with arrows
│   │   ├── MovieHero/      # Movie hero section
│   │   ├── Navbar/         # Navigation
│   │   ├── PaymentModal/   # Razorpay payment modal
│   │   ├── PlayFilter/     # Event filters
│   │   ├── Poster/         # Movie/event poster
│   │   └── PosterSlider/   # Poster carousel
│   ├── Context/
│   │   └── Movie.Context.jsx  # Global movie state
│   ├── layouts/
│   │   ├── Default.layout.jsx  # Default page layout
│   │   └── Movie.layout.jsx    # Movie page layout
│   ├── pages/
│   │   ├── Home.page.jsx       # Homepage
│   │   ├── Movie.page.jsx      # Movie detail page
│   │   └── Play.page.jsx       # Plays & events
│   ├── App.js
│   └── index.js
├── .env.example             # Environment variables template
├── tailwind.config.js
└── package.json
```

---

## Getting Started

Use Node.js 22 or 24 with npm. Run `npm ci` in the project root and
`npm ci --prefix server` to install the Express dependencies.

1. The server defaults to four demo movies when `TMDB_API_KEY` is absent.
   Artwork still loads directly from TMDB. For optional live listings, set
   `TMDB_API_KEY` only in the backend environment.
   For optional test checkout set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
   Only Razorpay test keys are accepted. Keep secrets out of frontend files.
2. Run `npm start --prefix server` in one terminal and `npm start` in another.
   Development defaults to http://localhost:5000 for the API. The frontend
   accepts a separate origin in `REACT_APP_API_URL` as shown in `.env.example`.
3. Run `npm test -- --watchAll=false --runInBand`, `npm test --prefix server`,
   and `npm run build`. Tests use mocked services. The build outputs static
   files under `build/`. Keep the development server local.

## Before bringing the demo back online

- Revoke the old TMDB credential that appeared in public source history.
  No replacement is needed for demo mode. Remove stale environment keys.
- Render runs `npm start` from `server/`. Set `CLIENT_URL` for any additional
  allowed frontend origins. The server ignores the old TMDB variable
  and accepts the previous Razorpay variable name for migration. Confirm Render supplies the expected proxy hop
  before relying on IP limits. API traffic is capped at 90 requests per IP per
  minute with additional limits of 5 order attempts and 15 verifications.
- This is a single-process test demo. Movie cache entries, IP counters and
  pending orders live in memory. Restarts clear them. Orders expire after
  30 minutes. Live payments and persistent entitlements are unsupported.
- Vercel serves the React build. Set `REACT_APP_API_URL` to the HTTPS Render
  origin (default https://bookmyshow-clone-sjlg.onrender.com). Confirm the
  backend belongs to you before release. Release the updated backend before
  the frontend because checkout now sends a movie ID and purchase type.
- Verify fresh loads at `/`, `/plays`, and a numeric movie URL. Unknown paths
  should return 404. Check that hashed assets have a one-year browser lifetime
  and HTML remains revalidatable. The demo opts out of crawling and indexing.
  Remove those directives if search visibility becomes important.

## Free-plan traffic controls

The [team allowance](https://vercel.com/ritesh-gargs-projects/~/usage/networking-edge-requests?view=Projects)
covers every project. A public static site cannot enforce a hard request cap.
Browser caches help returning visitors. Render limits protect the API only.
A crawler can ignore robots.txt and request Vercel files without running React.

1. Before reopening, use the project's Firewall to review available free
   controls. For this browser-only demo, challenge suspicious non-browser
   traffic and deny confirmed junk paths with free custom rules. Check
   [WAF pricing](https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing)
   before enabling any add-on. Test navigation and checkout after rule changes.
2. During the first 12 hours check Firewall traffic and Observability by path,
   status, request source and user agent. Save a breakdown before it expires.
   Investigate sustained traffic above 1,000 requests/day for this demo.
3. Use 10,000 requests/day across the team as a conservative planning target
   (300,000 per 30 days). At 500,000 rolling requests investigate immediately.
   If traffic keeps accelerating, take the public demo offline before the
   team reaches its limit. These are manual thresholds. No automated pause,
   monitoring jobs or paid services are configured.

## API References

- [TMDB API](https://developers.themoviedb.org/3) — Movie and TV data
- [Razorpay Docs](https://razorpay.com/docs/) — Payment integration

---

## License

This project is for educational purposes. BookMyShow is a trademark of Bigtree Entertainment Pvt. Ltd.
