---
title: "Springtail"
date: "2026-10-09T00:00:00.000Z"
description: "Follow the logs of a Maven / Spring Boot backend live in the browser. Watch the log file of an app you started yourself, or pipe its console in, and filter the noise away."
technologies: ["TypeScript", "Node.js", "Server-Sent Events"]
logo: "/portfolio/logos/springtail.svg"
github: "https://github.com/equero/springtail"
license: "GPL-3.0"
licenseUrl: "https://www.gnu.org/licenses/gpl-3.0.html"
featured: false
status: "wip"
order: 7
version: "0.1.5"
changelog:
  - version: "0.1.5"
    date: "2026-12-10T00:00:00.000Z"
    changes:
      - "The search toggles have names screen readers can read, and announce whether they are on"
  - version: "0.1.4"
    date: "2026-12-09T00:00:00.000Z"
    changes:
      - "The log area shows a visible focus outline"
  - version: "0.1.3"
    date: "2026-11-25T00:00:00.000Z"
    changes:
      - "The package author is now Enrique Quero, and the repository, issue and clone links point to github.com/equero"
  - version: "0.1.2"
    date: "2026-11-25T00:00:00.000Z"
    changes:
      - "Updated the development tools (Biome 2.6); the app is unchanged"
  - version: "0.1.1"
    date: "2026-10-13T00:00:00.000Z"
    changes:
      - "The repo's own release script and git hooks were replaced by synkro, a CLI that merges develop into master, bumps the version and tags the release in one step"
  - version: "0.1.0"
    date: "2026-10-09T00:00:00.000Z"
    changes:
      - "Live log viewer for Maven / Spring Boot backends started by hand"
      - "springtail watch follows the log file of a running app"
      - "springtail capture records console output piped into it"
      - "One springtail command for PowerShell, cmd, Bash and zsh"
      - "Spring Boot, Hibernate SQL and Maven lines parsed into levels"
      - "Search, logger and level filters, pause, follow and expandable rows"
---
