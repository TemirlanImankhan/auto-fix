#!/usr/bin/env node
import { spawn } from "node:child_process";
import { join } from "node:path";
import { exitStatusFromChild, isMainModule, projectRoot } from "./with-app-env.mjs";

function main() {
  const root = projectRoot();
  const extraArgs = process.argv.slice(2);
  const env = { ...process.env };
  const children = [];
  let stopping = false;

  function stop(exitCode) {
    if (stopping) return;
    stopping = true;
    process.exitCode = exitCode;
    for (const child of children) {
      if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
    }
  }

  function start(command, args, childEnv) {
    const child = spawn(command, args, { cwd: root, env: childEnv, stdio: "inherit" });
    children.push(child);
    child.on("error", (error) => {
      console.error(`[dev] failed to start ${command}:`, error.message);
      stop(1);
    });
    child.on("exit", (code, signal) => {
      if (!stopping) stop(exitStatusFromChild(code, signal));
    });
    return child;
  }

  if (!env.DIAGNOSTICS_SERVICE_URL?.trim()) {
    env.DIAGNOSTICS_SERVICE_URL = "http://127.0.0.1:3100";
    start(process.execPath, [join(root, "services", "diagnostics", "server.mjs")], env);
  }

  const viteArgs = ["dev", "--host", "0.0.0.0"];
  if (!extraArgs.some((arg) => arg === "--port" || arg.startsWith("--port="))) {
    viteArgs.push("--port", "8080");
  }
  viteArgs.push(...extraArgs);
  start(process.execPath, [join(root, "scripts", "with-app-env.mjs"), "vite", ...viteArgs], env);

  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(signal, () => stop(0));
  }
}

if (isMainModule(import.meta.url)) main();
