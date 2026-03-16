#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const readline = require("readline");

const templatePath = path.join(__dirname, "index.html");
const outDir = __dirname;

function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "signature";
}

function toPhoneRaw(phone) {
  const trimmed = String(phone || "").trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return "";
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

async function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    const name = await ask(rl, "Full name: ");
    const title = await ask(rl, "Title: ");
    const phone = await ask(rl, "Phone (display, e.g. +36 20 499 9815): ");
    const email = await ask(rl, "Email: ");
    const phoneRaw = toPhoneRaw(phone);

    const template = fs.readFileSync(templatePath, "utf8");
    const html = template
      .replace(/\{\{name\}\}/g, name)
      .replace(/\{\{title\}\}/g, title)
      .replace(/\{\{phone\}\}/g, phone)
      .replace(/\{\{phone_raw\}\}/g, phoneRaw)
      .replace(/\{\{email\}\}/g, email);

    const fileName = `signature-${slugify(name)}.html`;
    const outPath = path.join(outDir, fileName);

    fs.writeFileSync(outPath, html, "utf8");
    console.log(`Generated ${fileName}`);
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
