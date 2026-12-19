# Who's Ready for Zero-Emission Trucks?

_Interactive truck-choice simulator and survey results from California heavy-duty fleet operators_

**Live site:** https://youngeunbae.github.io/zero-emission-truck-survey/

> 🚧 Under construction. The site shell is in place; data, charts and the simulator
> arrive in later milestones (see [SPEC.md](SPEC.md) §11).

A static dashboard of a 2023–2024 survey of California drayage fleet operators: an
"At a glance" summary, then four tabs (Fleet overview, Choice simulator, Policy &
technologies, Charging behavior). Built with Vite, TypeScript and React; charts with
Observable Plot and D3. Only aggregated numbers are published; no respondent-level data
is in this repository.

## Run it on your computer

You need [Node.js](https://nodejs.org) (the LTS version; see `.nvmrc`) and Git.

```bash
npm ci        # install exact dependency versions
npm run dev   # open the printed http://localhost:5173/... link; Ctrl+C to stop
```

Other commands (tests, checks, build) are listed in [AGENTS.md](AGENTS.md) §6.

## Project documents

- [SPEC.md](SPEC.md): what is being built and how it is checked
- [AGENTS.md](AGENTS.md): rules for AI coding agents working in this repo

## License

Code: [MIT](LICENSE). Visualizations and text: [CC BY 4.0](LICENSE-content.md).
© 2026 Youngeun Bae
