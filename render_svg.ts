import "./src/runtime/load_env.ts";

import process from "node:process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { GithubApiService } from "./src/Services/GithubApiService.ts";
import { Card } from "./src/card.ts";
import { COLORS, type Theme } from "./src/theme.ts";
import type { UserInfo } from "./src/user_info.ts";
import { ServiceError } from "./src/Types/index.ts";

const [username, outputPath = "./assets/trophy.svg", themeName = "minecraft"] =
  process.argv.slice(2);

if (!username) {
  console.error(
    "Usage: node render_svg.ts USERNAME [OUTPUT_PATH] [THEME]",
  );
  process.exit(1);
}

async function main() {
  console.log("Starting trophy render...");
  console.log("Username:", username);
  console.log("Output path:", outputPath);
  console.log("Theme:", themeName);

  const svc = new GithubApiService();

  const userInfoOrError = await svc.requestUserInfo(username);

  if (userInfoOrError instanceof ServiceError) {
    console.error(
      `Failed to fetch user info. Check token, username and rate limits. (${userInfoOrError.message})`,
    );
    process.exit(2);
  }

  const userInfo: UserInfo = userInfoOrError;

  const panelSize = 115;
  const maxRow = 10;
  const maxColumn = -1; // auto
  const marginWidth = 10;
  const marginHeight = 10;
  const noBackground = false;
  const noFrame = false;

  const card = new Card(
    [],
    [],
    maxColumn,
    maxRow,
    panelSize,
    marginWidth,
    marginHeight,
    noBackground,
    noFrame,
  );
  const theme: Theme = COLORS[themeName] ?? COLORS.minecraft;
  const svg = card.render(userInfo, theme);

  try {
    const dir = dirname(outputPath);
    if (dir) await mkdir(dir, { recursive: true });
  } catch {
    console.error("Failed to create directory. No permission?");
    process.exit(3);
  }

  await writeFile(outputPath, svg);
  console.log(`Wrote ${outputPath}`);
}

await main();
