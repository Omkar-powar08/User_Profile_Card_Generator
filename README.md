# User Profile Card Generator

A form-based web application built with **Node.js** and **Express**. Users submit their name, bio, skills and social links. The server processes the submitted values, generates a dynamic HTML profile card and saves the profile in a JSON file database.

## Features

- HTML form for name, bio, skills, LinkedIn and GitHub links
- Server-side form processing with Express
- String trimming and whitespace cleanup
- Dynamic profile card rendering
- HTML escaping to protect against injected markup
- URL validation for social links
- Persistent profile records in `data/profiles.json`
- Saved profile directory at `/profiles`
- Responsive layout

## Requirements

- Node.js 18 or later
- npm

## Run locally

1. Extract the ZIP file.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

For development with automatic restart:

```bash
npm run dev
```

## Routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | Display the profile form |
| POST | `/create-profile` | Process form data, create the card and save the record |
| GET | `/profiles` | Display all saved profile cards |

## Database

Profile records are stored in `data/profiles.json`. The application creates the file automatically if it does not exist. This JSON file is used as a lightweight file-based database for this project.

**Deployment note:** Many free hosting services use temporary filesystems. Profiles saved to this JSON file may be lost when the service restarts or redeploys. Use a managed database or persistent disk if records must survive deployments.

## Deploy on Render

1. Push this project to a GitHub repository.
2. In Render, create a **New Web Service** and connect the repository.
3. Set **Build Command** to `npm install`.
4. Set **Start Command** to `npm start`.
5. Deploy the service. Render provides the live URL after deployment.

No environment variables are required. The server uses the `PORT` value supplied by the hosting platform.

## Project structure

```text
user-profile-card-generator/
├── data/
│   └── profiles.json
├── public/
│   └── style.css
├── .gitignore
├── package.json
├── README.md
└── server.js
```
