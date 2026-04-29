## TBC Disenchanting Profitability Tool

Front-end only Next.js dashboard that fetches live market prices and calculates expected disenchant values for WoW Classic / TBC item level brackets.

### Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Atomic Design components (`components/atoms`, `molecules`, `organisms`, `templates`)

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
```

### Data Sources

- Prices JSON:
  - [Thunderstrike Alliance prices](https://raw.githubusercontent.com/MalteNilsson/WoWCraft/refs/heads/main/src/data/prices/Thunderstrike_alliance.json)
- Last updated timestamp:
  - [GitHub commits API](https://api.github.com/repos/MalteNilsson/WoWCraft/commits?path=src/data/prices/Thunderstrike_alliance.json&per_page=1)

### Deploy

Deploy on Vercel with default Next.js settings.

```bash
npm run build
```

Then import the repository in Vercel and deploy.
