<div align="center">

# GitHub Profile Trophy

**Minecraft-themed GitHub stat trophies for your README.**

[![stars](https://img.shields.io/github/stars/nishur31/github-profile-trophy)](https://github.com/nishur31/github-profile-trophy/stargazers)
[![issues](https://img.shields.io/github/issues/nishur31/github-profile-trophy)](https://github.com/nishur31/github-profile-trophy/issues)
[![license](https://img.shields.io/github/license/nishur31/github-profile-trophy)](./LICENSE)

<img src="./assets/trophy.svg" alt="Minecraft trophy cards for a GitHub profile" width="100%">

</div>

A small SVG service that turns public GitHub activity into a row of Minecraft
advancement cards. Every category has its own eight-step item progression, from
a wooden pickaxe at C to a command block at SSS, on frames that match the rank
tier.

| Tier       | Frame         | Example item                     |
| ---------- | ------------- | -------------------------------- |
| C, B, A    | square        | wooden/stone/iron pickaxe        |
| AA, AAA    | rounded       | golden/diamond pickaxe           |
| S, SS, SSS | spiked        | netherite pickaxe, command block |
| SECRET     | spiked purple | hidden category rewards          |

## Quick start

Paste this into your profile README and replace `YOUR_NAME`:

```md
[![GitHub trophies](https://github-profile-trophy.vercel.app/?username=YOUR_NAME)](https://github.com/nishur31/github-profile-trophy)
```

The web page at the same URL has a live preview. Type a username, adjust the
options, then copy the Markdown or HTML snippet from the result panel.

### How to use

There are three ways to get the SVG:

| Route                 | Best for                                  |
| --------------------- | ----------------------------------------- |
| Hosted URL            | An image in a README with no setup        |
| GitHub Action         | Generating and committing the SVG from CI |
| Local script / Docker | Your own instance or offline generation   |

## Options

All options are query parameters; only `username` is required.

| Parameter  | Default     | Description                                                              |
| ---------- | ----------- | ------------------------------------------------------------------------ |
| `username` | —           | GitHub login to render.                                                  |
| `column`   | `8`         | Trophies per row, 1–64. Use `-1` for adaptive width.                     |
| `row`      | `3`         | Maximum rows before extra trophies are hidden.                           |
| `title`    | all         | Comma-separated titles to include; prefix `-` to exclude.                |
| `rank`     | all         | Comma-separated ranks to include; prefix `-` to exclude.                 |
| `theme`    | `minecraft` | Legacy selector. Only `minecraft` ships; unknown values fall back to it. |
| `margin-w` | `0`         | Horizontal gap between panels, in pixels.                                |
| `margin-h` | `0`         | Vertical gap between panels, in pixels.                                  |
| `no-bg`    | `false`     | `true` removes the panel background.                                     |
| `no-frame` | `false`     | `true` removes the advancement outline.                                  |

Examples:

```text
?username=ryo-ma&column=4
?username=ryo-ma&column=10&rank=S,SS,SSS
?username=ryo-ma&title=-Issues,-Reviews
?username=ryo-ma&margin-w=8&margin-h=8
?username=ryo-ma&no-bg=true
```

The web page also accepts `?mode=light` or `?mode=dark` to pin its own theme;
the header toggle writes the same value back into the URL.

## Ranks

`SSS` `SS` `S` `AAA` `AA` `A` `B` `C` `UNKNOWN` `SECRET`

| Rank          | Meaning                                      |
| ------------- | -------------------------------------------- |
| SSS, SS, S    | Hard to reach; the top tiers.                |
| AAA, AA, A    | The first serious goals.                     |
| B, C          | Early progress.                              |
| UNKNOWN (`?`) | No activity recorded for that category yet.  |
| SECRET        | Hidden trophies with undisclosed conditions. |

## Generate the SVG in GitHub Actions

The composite action runs `render_svg.ts` and writes the SVG into the
checked-out repository. The complete template lives in
[`.githubaction.example`](./.githubaction.example); copy it to
`.github/workflows/trophy.yml` and replace the `YOUR_*` placeholders.

Inputs:

| Input         | Required | Default      | Description                                                        |
| ------------- | -------- | ------------ | ------------------------------------------------------------------ |
| `username`    | yes      | —            | GitHub login to render.                                            |
| `output_path` | no       | `trophy.svg` | Output path relative to the repository.                            |
| `token`       | yes      | —            | `${{ secrets.GITHUB_TOKEN }}`, or a PAT for private contributions. |
| `theme`       | no       | `minecraft`  | Only `minecraft` ships.                                            |

Minimal commit-back workflow:

```yaml
name: Update trophy

on:
  schedule:
    - cron: "17 4 * * *"
  workflow_dispatch:

permissions:
  contents: write

jobs:
  trophy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Generate trophy
        uses: nishur31/github-profile-trophy@main
        with:
          username: ${{ github.repository_owner }}
          output_path: trophy.svg
          token: ${{ secrets.GITHUB_TOKEN }}

      - name: Commit trophy
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add trophy.svg
          git commit -m "chore: update trophy" || exit 0
          git push
```

Then embed the committed file:

```md
![GitHub trophies](./trophy.svg)
```

To download the SVG instead of committing it, replace the commit step with
`actions/upload-artifact@v4` and `path: trophy.svg`.

## Run locally

Requirements: Node.js 22.18+, or Bun, or Deno.

```bash
npm ci
cp env-example .env       # set GITHUB_TOKEN1
npm start                 # http://localhost:8080
```

The `.env` file is loaded automatically. `GITHUB_TOKEN1` and the optional
`GITHUB_TOKEN2` raise the GitHub API budget. Optional Redis:

```bash
ENABLE_REDIS=true
REDIS_HOST=localhost
REDIS_PORT=6379
```

Health check and tests:

```bash
curl http://localhost:8080/healthz

npm test          # Node
npm run test:bun  # Bun
npm run test:deno # Deno
```

### Generate an SVG file directly

```bash
node render_svg.ts USERNAME OUTPUT_PATH THEME
```

`THEME` defaults to `minecraft`. The same script runs under Bun
(`bun render_svg.ts ...`) and Deno (`deno run -A render_svg.ts ...`).

### Docker

```bash
docker build -t github-profile-trophy .
docker run --rm --name trophy -p 8080:8080 \
  -e GITHUB_TOKEN1=ghp_your_token \
  github-profile-trophy
```

Check the container:

```bash
curl http://localhost:8080/healthz
docker inspect --format '{{.State.Health.Status}}' trophy
```

The image runs as the non-root `node` user, installs production dependencies
only, and its health check follows `PORT`. `docker-compose.yml` is the
development setup (bind mount + `node --watch`), not the production image.

## Self-host on Vercel

1. Fork this repository and import it in Vercel.
2. Create a GitHub token with access to public profile data. Add `repo` scope
   only if you want private contributions counted.
3. Add `GITHUB_TOKEN1` (and optionally `GITHUB_TOKEN2`) to the Vercel project's
   environment variables.
4. Deploy. Your card URL is
   `https://your-project.vercel.app/?username=YOUR_NAME`.

For Docker or a VPS, pass the same token as `GITHUB_TOKEN1`.

## Production notes

- `/healthz` returns `ok` and is safe to poll; it does not call GitHub.
- SVG responses are cached on disk under `/tmp` and sent with `Cache-Control`,
  `s-maxage`, and `stale-while-revalidate` headers.
- The home page and error pages are HTML; the card route is always
  `image/svg+xml`.
- GitHub API rate limits are shared by the configured tokens. When they run out
  the card URL returns a status page instead of an SVG error image.
- Only public GitHub data is read, so a private or brand-new account can still
  resolve as “user not found”.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Run `npm test`, `deno fmt --check`,
and `deno lint` before opening a pull request.

## License

MIT. This project is based on
[ryo-ma/github-profile-trophy](https://github.com/ryo-ma/github-profile-trophy);
see [LICENSE](./LICENSE).
