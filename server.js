const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "profiles.json");

app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

function ensureDatabase() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

function readProfiles() {
  ensureDatabase();
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveProfiles(profiles) {
  ensureDatabase();
  fs.writeFileSync(DATA_FILE, JSON.stringify(profiles, null, 2), "utf8");
}

// Escape user input before placing it inside HTML.
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function cleanText(value, maxLength) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

function safeUrl(value) {
  const input = cleanText(value, 300);
  if (!input) return "";
  try {
    const url = new URL(input);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2)
    .map(part => part[0].toUpperCase()).join("") || "U";
}

function renderProfile(profile) {
  const skills = profile.skills.map(skill =>
    `<span class="skill">${escapeHtml(skill)}</span>`
  ).join("");

  const social = profile.socialLinks.map(link =>
    `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label)}</a>`
  ).join("");

  return `
    <article class="profile-card">
      <div class="avatar">${escapeHtml(profile.initials)}</div>
      <h2>${escapeHtml(profile.name)}</h2>
      <p class="bio">${escapeHtml(profile.bio)}</p>
      <div class="skills">${skills || '<span class="muted">No skills added</span>'}</div>
      ${social ? `<div class="social-links">${social}</div>` : ""}
      <p class="created">Created ${escapeHtml(profile.createdAt)}</p>
    </article>`;
}

function page(content, title = "Profile Card Generator") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="topbar"><a href="/">Profile Studio</a><span>Server-side profile generator</span></header>
  <main>${content}</main>
  <footer>Built with Node.js and Express</footer>
</body>
</html>`;
}

app.get("/", (req, res) => {
  const content = `
    <section class="hero">
      <p class="eyebrow">CREATE YOUR DIGITAL IDENTITY</p>
      <h1>User Profile Card Generator</h1>
      <p class="intro">Enter your details and the server will create a personalized profile card.</p>
    </section>
    <section class="layout">
      <form class="form-panel" action="/create-profile" method="POST">
        <h2>Your details</h2>
        <label for="name">Full name <span>*</span></label>
        <input id="name" name="name" type="text" maxlength="60" placeholder="e.g. Alex Morgan" required>
        <label for="bio">Short bio <span>*</span></label>
        <textarea id="bio" name="bio" rows="4" maxlength="240" placeholder="Tell us a little about yourself..." required></textarea>
        <label for="skills">Skills <small>(comma-separated)</small></label>
        <input id="skills" name="skills" type="text" maxlength="250" placeholder="HTML, CSS, JavaScript">
        <label for="linkedin">LinkedIn URL</label>
        <input id="linkedin" name="linkedin" type="url" placeholder="https://www.linkedin.com/in/yourname">
        <label for="github">GitHub URL</label>
        <input id="github" name="github" type="url" placeholder="https://github.com/yourname">
        <button type="submit">Generate profile card</button>
      </form>
      <aside class="info-panel">
        <div class="info-icon">✦</div>
        <h2>How it works</h2>
        <ol>
          <li>Fill in the profile form.</li>
          <li>Express receives and processes the form data.</li>
          <li>The server creates a dynamic HTML profile card.</li>
          <li>Your profile is saved in the local JSON database.</li>
        </ol>
        <a class="text-link" href="/profiles">View saved profiles →</a>
      </aside>
    </section>`;
  res.send(page(content));
});

app.post("/create-profile", (req, res) => {
  const name = cleanText(req.body.name, 60);
  const bio = cleanText(req.body.bio, 240);
  const skills = cleanText(req.body.skills, 250)
    .split(",").map(skill => skill.trim()).filter(Boolean).slice(0, 12);

  if (!name || !bio) {
    return res.status(400).send(page(`
      <section class="message-panel">
        <h1>Missing required information</h1>
        <p>Please provide your name and a short bio.</p>
        <a class="button-link" href="/">Go back</a>
      </section>`, "Form error"));
  }

  const socialLinks = [];
  const linkedin = safeUrl(req.body.linkedin);
  const github = safeUrl(req.body.github);
  if (linkedin) socialLinks.push({ label: "LinkedIn", url: linkedin });
  if (github) socialLinks.push({ label: "GitHub", url: github });

  const profile = {
    id: Date.now().toString(),
    name,
    bio,
    skills,
    socialLinks,
    initials: initials(name),
    createdAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  };

  const profiles = readProfiles();
  profiles.unshift(profile);
  saveProfiles(profiles);

  const content = `
    <section class="result-heading">
      <p class="eyebrow">PROFILE GENERATED</p>
      <h1>Your profile card is ready!</h1>
      <p>The server processed your information and saved this profile.</p>
    </section>
    <section class="single-card">${renderProfile(profile)}</section>
    <div class="actions">
      <a class="button-link" href="/">Create another</a>
      <a class="secondary-link" href="/profiles">View all profiles</a>
    </div>`;
  res.send(page(content, "Your Profile Card"));
});

app.get("/profiles", (req, res) => {
  const profiles = readProfiles();
  const cards = profiles.length
    ? profiles.map(renderProfile).join("")
    : '<p class="empty">No profiles have been created yet.</p>';

  res.send(page(`
    <section class="result-heading">
      <p class="eyebrow">PROFILE DIRECTORY</p>
      <h1>Saved profiles</h1>
      <p>${profiles.length} profile(s) stored in the database.</p>
    </section>
    <section class="profile-grid">${cards}</section>
    <div class="actions"><a class="button-link" href="/">Create a profile</a></div>`,
    "Saved Profiles"));
});

app.use((req, res) => {
  res.status(404).send(page(`
    <section class="message-panel">
      <h1>404 — Page not found</h1>
      <p>The page you requested does not exist.</p>
      <a class="button-link" href="/">Return home</a>
    </section>`, "Page Not Found"));
});

app.listen(PORT, () => {
  ensureDatabase();
  console.log(`Profile Card Generator running at http://localhost:${PORT}`);
});