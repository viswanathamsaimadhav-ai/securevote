# Base44 App
# SecureVote

A modern, web-based voting and election management application built with **React**, **Vite**, **Tailwind CSS**, and **Base44**. SecureVote provides a streamlined experience for voters to participate in elections and verify their ballots, while giving administrators full control over elections, candidates, and real-time analytics.

**Live Demo:** [https://securevote-pi.vercel.app](https://securevote-pi.vercel.app)

---

## Features

- **Voter Experience:** Browse active elections, cast ballots securely, and verify submitted votes.
- **Results & Analytics:** View live election outcomes, turnout charts, trend analysis, performance metrics, and exportable reports.
- **Admin Dashboard:** Create and manage elections, configure candidates, and monitor admin-level analytics.
- **Authentication & Access Control:** Integrated user authentication flow and OAuth consent handling.
- **Voting Assistant:** Built-in chat widget to guide voters through the platform.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, shadcn/ui (`components.json`)
- **Backend / Platform:** Base44 (`base44/`)
- **Tooling & Config:** ESLint (`eslint.config.js`), PostCSS (`postcss.config.js`), jsconfig (`jsconfig.json`)
- **Deployment:** Vercel

---

## Project Structure

```text
securevote/
├── base44/              # Base44 schemas, entities, and platform config
├── src/                 # React source code (pages, components, hooks, utils)
├── .gitignore           # Ignored files (node_modules, .env, build output)
├── components.json      # shadcn/ui component configuration
├── eslint.config.js     # ESLint configuration
├── index.html           # Vite HTML entry point
├── jsconfig.json        # Path aliases and JS tooling config
├── package.json         # Dependencies and npm scripts
├── postcss.config.js    # PostCSS configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── vite.config.js       # Vite build configuration
└── README.md            # Project documentation
