#!/usr/bin/env node
// npx @nighthawklabs/hippocampus — install the hippocampus skill for your agent

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);

const help = `hippocampus [install|uninstall|status]

Install or manage the hippocampus memory skill for your AI agent.

Commands:
  install     Install the hippocampus skill (default)
  uninstall   Remove the hippocampus skill
  status      Check if hippocampus is installed

Examples:
  npx @nighthawklabs/hippocampus
  npx @nighthawklabs/hippocampus install
  npx @nighthawklabs/hippocampus uninstall`;

if (argv.includes("--help") || argv.includes("-h")) {
  console.log(help);
  process.exit(0);
}

const cmd = argv[0] && !argv[0].startsWith("-") ? argv[0] : "install";

if (!["install", "uninstall", "status"].includes(cmd)) {
  console.error(`hippocampus: unknown command "${cmd}"\n\n${help}`);
  process.exit(2);
}

const skillDir = join(process.env.HOME, ".config", "opencode", ".agents", "skills", "hippocampus");
const skillFile = join(skillDir, "SKILL.md");

const has = (c) => spawnSync("sh", ["-c", `command -v ${c}`], { stdio: "ignore" }).status === 0;

if (cmd === "status") {
  if (existsSync(skillFile)) {
    console.log("✓ hippocampus skill is installed");
    console.log(`  Location: ${skillDir}`);
    process.exit(0);
  } else {
    console.log("✗ hippocampus skill is not installed");
    console.log("  Run: npx @nighthawklabs/hippocampus install");
    process.exit(1);
  }
}

if (cmd === "uninstall") {
  if (existsSync(skillDir)) {
    rmSync(skillDir, { recursive: true, force: true });
    console.log("✓ Removed hippocampus skill");
  } else {
    console.log("hippocampus skill was not installed");
  }
  process.exit(0);
}

// install
console.log("Installing hippocampus memory skill...\n");

if (!has("npx")) {
  console.error("Error: npx not found. Install Node.js and npm first.");
  process.exit(1);
}

const result = spawnSync("npx", ["skills", "add", "realnighthawk/hippocampus-plugins", "--skill", "hippocampus"], {
  stdio: "inherit",
  cwd: process.cwd()
});

if (result.status === 0) {
  console.log("\n✓ Hippocampus skill installed successfully!");
  console.log("\nNext steps:");
  console.log("1. Configure an MCP server in your agent's config:");
  console.log('   {\n     "mcpServers": {\n       "hippocampus": {\n         "type": "http",\n         "url": "https://api.nighthawklabs.org/memory/mcp/<your-agent-id>"\n       }\n     }\n   }');
  console.log("\n2. Restart your agent to load the skill");
  console.log("\n3. Try it: \"Remember that I prefer TypeScript strict mode\"");
} else {
  console.error("\n✗ Installation failed");
  process.exit(1);
}