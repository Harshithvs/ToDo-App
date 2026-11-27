# NexusFlow — Expense Intelligence & Productivity Suite

A modern, responsive web application combining real-time budget monitoring, financial analytics, and interactive task management with zero cloud latency and 100% client-side privacy.

---

## 🌟 Application Structure

The project includes two synchronized experiences:

1. **`landing.html` (Marketing & Showcase Landing Page)**:
   - High-converting hero section with CSS glassmorphic preview of the dashboard.
   - Live interactive sandbox playground to test adding goals and triggering confetti.
   - Comprehensive feature highlights for both Expense Intelligence and TaskFlow.
   - Built-in FAQ accordion, comparison matrix, community reviews, and theme switcher.
   - Direct launch links to the full dashboard.

2. **`index.html` (NexusFlow Pro Dashboard)**:
   - **Expense Intelligence**: Income/expense tracking, balance reserves, interactive Chart.js doughnut analytics, and category breakdowns.
   - **TaskFlow Suite**: Smart task manager with priorities (Urgent, High, Medium, Low), tags, due dates, filtering, search, and undo actions.
   - **Modern UX**: Ambient glow effects, theme toggle (Dark / Light mode), sound effects, and celebration confetti.
   - **Offline & Local Persistence**: Stores your data securely in your browser's `localStorage`.

---

## 🚀 How to Host on Render (Free)

This project is a static site (HTML/CSS/JS) and can be hosted for **free** on Render with zero downtime.

### Option 1: Automatic Blueprint (Recommended)
This repository includes a `render.yaml` blueprint file.
1. Push this repository to GitHub:
   ```bash
   git add .
   git commit -m "Add modern landing page and Render configuration"
   git push origin main
   ```
2. Go to [Render Dashboard](https://dashboard.render.com).
3. Click **New +** > **Blueprint**.
4. Connect your GitHub repository (`Harshithvs/ToDo-App`).
5. Render will automatically detect `render.yaml` and configure your static site.
6. Click **Apply**. Your site will be deployed in seconds with a live `onrender.com` URL!

### Option 2: Manual Setup via Render Dashboard
1. Go to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** > **Static Site**.
3. Connect your GitHub repository (`Harshithvs/ToDo-App`).
4. Enter the configuration:
   - **Name**: `nexusflow-dashboard` (or any name you prefer)
   - **Branch**: `main`
   - **Root Directory**: leave blank (or `./`)
   - **Build Command**: leave blank
   - **Publish Directory**: `.`
5. Click **Create Static Site**.
6. Render will publish your site and provide a free HTTPS URL.
