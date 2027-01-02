# GJ Riverside Raceway Website

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Database

Copy the example environment file and update with your database credentials:
```bash
cp .env.example .env
```

Edit `.env` and set your database credentials:
```
DATABASE_HOST=localhost
DATABASE_USERNAME=your_username
DATABASE_PASSWORD=your_password
DATABASE_NAME=your_database_name
```

#### 3. Setup Database server tunnel:
```bash
ssh -f -N -L 3306:127.0.0.1:3306 user@server
```

### 4. Set Up Database
Generates the prisma client & schema, then seed the database with relevent info.
```bash
npm run prisma:init
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the Hello World page.

## Project Structure

```
├── app/                  # Next.js App Router pages
│   ├── api/              # API used by the app
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page for the app
│   └── globals.css       # Global styles
├── components/           # Various app components
│   ├── schedule/         # Components related to displaying the race schedule
│   ├── site/             # Specific components for this site
│   └── ui/               # Generalized UI components
├── public/               # Static content next.js served by Next.js
├── content/              # Text content/configurations for app components
├── lib/                  # Utility libraries
│   ├── api/              # Frontend API library
│   ├── db/               # Backend database library
│   ├── jobs/             # Periodic backend jobs - Syncing & Scraping
│   ├── utils/            # Generally useful utility classes
│   └── prisma.ts         # Prisma client instance
├── prisma/               # Prisma schema and migrations
│   └── schema.prisma     # Database schema
├── instrumentation.tsx   # Runs on startup, mainly related to @/lib/jobs/
├── build-and-run-prod.sh # For pulling updates, initializing, building, then starting FROM the server.
├── .env                  # Environment variables (not in git)
└── .env.example          # Example environment variables
```

## LiveTime Sync
Races and results come from [LiveTime RC](https://jjsraceway.liverc.com). `lib/jobs/livetime/` keeps the database matching it:

- On startup, and about every 30 minutes, it reads the list of events and requests only what's missing or has changed.
- On race day it checks that day's event about every 5 minutes, starting when doors open.
- Around noon the day after a race it checks the event one last time. After that it only looks again if the event's name, date or entries change.

Requests go through a queue, one at a time, with a random wait in between. It works from an empty database too: all events
show up right away, and results then fill in over several hours, starting with the most recent race. Restarting is safe, since it
picks up where it left off.

Every request adds a row to the `ScrapeLog` table: when it ran, which page, and whether it worked. They show up in the server log too.

Set `LIVETIME_SYNC=off` in `.env` to turn it off, such as when developing against the live database, which the live server already keeps in sync.

Run `npm test` after changing anything here. The tests read trimmed copies of real LiveTime pages in `lib/jobs/livetime/fixtures/`.

## YouTube Live Videos
Every 30 minutes, `lib/jobs/youtube/` goes through the channel's videos and links each live stream to its event in the `LiveVideo`
table. An event can have several, such as when OBS crashes. Regular uploads are ignored, and so are streams under 5 minutes.

Streams are matched by the day they started, never by any title. If there's no event that day, the one from the day before is used,
as long as nothing was streamed on its own day, since LiveTime sometimes has an event a day early.
Streams on days without an event, like open practice, aren't linked.

It needs `GOOGLE_API_KEY` and `YOUTUBE_CHANNEL_ID`. `LIVETIME_SYNC=off` turns this off as well.

## Lap Clubs
A driver gets into a lap club by reaching its lap count once, in any qualifier or main of the season's race length. That also
puts them in every club below it. Members are worked out from the saved LiveTime results, so there's nothing to keep track of by hand.

For now they only show on the home page when its URL has `?preview`, like `/?preview`.

Everything is set up in `content/lap.clubs.tsx`:
- `tracks`: each track, and what LiveTime calls it. Tracks without any seasons aren't shown.
- `seasons`: the dates, race length, and lap counts for each class. Start a new one when the race length changes, or when the
  track changes enough to reset the clubs. The newest goes first. Remove `placeholder` once the lap counts are the real ones.
- `trackCorrections`: events that were created on the wrong track on LiveTime.

Race lengths are worked out from when the leader finished: 4:00 to 4:12 is a 4 minute race. Anything in between, like most
100 lap races, doesn't count.

## Class Rules
The Class Rules section is displayed from JSON files in `content/rules/json/`, which Claude Code creates from the PDFs in `content/rules/pdfs/`. No AI service is used while the site is running.

To add or update a rulebook:
1. Add the PDF to `content/rules/pdfs/`.
2. In Claude Code, run the import skill. The Facebook post URL is optional:
   ```
   /import-track-rules "content/rules/pdfs/<file>.pdf" <facebook post url>
   ```
3. Check the JSON against the schema, the source map & the PDFs, and go through any `REVIEW` notes it prints:
   ```bash
   npm run rules:validate
   ```

Names, active/default flags & Facebook post links are set in `content/rules/rule.source.map.tsx`.

## Build for Production
Clone this repository onto the server & run the command below:
```bash
build-and-run-prod.sh
```

## Race Setups and Scheduling

Edit `content/events.tsx` to manage race details. Database `TrackEvent` records
still determine which races actually exist and whether they are cancelled.
Configuration supplies their times, prices, format, and indoor/outdoor setup;
it does not create races.

- `profiles`: complete, versioned race setups. Venue (`indoor`/`outdoor`) and
  session (`day`/`night`) are independent; each setup has its own times/prices.
- `weekdayRules`: weekday-to-profile assignments, starting on `effectiveFrom`.
- `defaultRules`: dated default profile assignments for unmatched race dates.
- `dateOverrides`: exact `YYYY-MM-DD` dates selecting a complete profile.
- `practice`: independent practice price/details.
- `timezone`: `America/Denver` for track-local current-day and race-status checks.

Resolution order is **date override, then latest applicable weekday rule, then
latest applicable default**. Unmatched races currently assume the Tuesday indoor
night setup ($20 first class, $10 additional; doors 4:00PM, racing 6:30PM).
The sun/moon icon tooltip identifies daytime/night racing and assumed setups;
it is also accessible by keyboard. Invalid configuration produces an explicit
error rather than silently using the default.
Race rows use standard-width weekday chips with their profile's `chipClass`
color, followed by plain, regular-weight details. Icons and tooltips convey the
venue/session. This keeps the same chip-and-text layout as practice and product rows.

### Adding or changing a race day

Add a weekday rule referencing an existing setup, or create a complete profile
if its times, prices, or format differ. Agenda and Pricing automatically show
active recurring weekdays, ordered Monday through Sunday.

For a manual Saturday indoor-to-outdoor change:

1. Add a new complete profile, for example `saturday-outdoor-day-v1`, with the
   actual outdoor times, prices, and format.
2. Add a Saturday rule selecting that profile, effective on the actual switch
   date. Keep the prior indoor rule and profile.

For any price/time change, create a new profile version and add a dated rule
instead of editing a profile already used by older dates. Change default setups
the same way, using a new dated `defaultRules` entry. Shared profiles only change
for the weekdays you explicitly assign to the new version.

To stop advertising a recurring day, append a rule with `profileId: null` and
the effective date. Earlier assignments remain intact. This does not cancel a
database race; such a race uses its date override or assumed default.

### Special dates

Select a setup directly in `dateOverrides`; for example:

```ts
dateOverrides: {
    '2027-01-09': 'indoor-night-v1',
},
```

This changes only that date, including if it falls on an unconfigured weekday.
Overrides are complete-profile selections, not partial field patches.
Cancellations remain managed by the existing database flag.

### Historical and time guarantees

Baseline rules preserve the previously configured Tuesday/Saturday values.
Retained profiles and dated assignments preserve recorded history going forward,
but cannot reconstruct unknown past pricing. Editing an old profile or override
will intentionally change its historical results. There is no automatic season
calculation or database configuration management in this version.

Dates use `YYYY-MM-DD`, times use 24-hour `HH:mm`, and times must be ordered within
the same day. Stored race dates retain their existing UTC calendar-date meaning;
wall-clock times are formatted without timezone shifts. Race-phase comparisons
combine that date with the track timezone, independently of the visitor/server
timezone and with daylight saving time support.
The calendar retains the canonical race date, and race history displays the
resolved setup's racing start time rather than the stored date's midnight time.

Run the focused configuration, history, override, and timezone tests with:

```bash
npx tsx --test lib/utils/race.schedule.test.ts
```

## Site Info Banner

The banner centers its single-line content items vertically and horizontally.
Items share a line when there is room; otherwise whole items move to the next
line without wrapping their text. An individual item that is wider than the
screen scrolls horizontally, with keyboard-focusable scrollable content.
These layout rules are scoped to the banner and do not change other site rows.

The banner sits on a dark ribbon whose decoration builds as the race gets
closer: a thin accent for later races, a wider one the day before, checkered
ends on race day, and a pulsing Live badge while racing. The accent is red for
day races and blue for night races. Small screens show it along the top edge.