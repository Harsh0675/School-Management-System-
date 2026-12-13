# School Management System

A modern **React + TypeScript** web application for organizing school operations through a responsive, component-driven interface. The project uses Vite for development/build tooling and includes an AI integration layer for Gemini-powered features.

## ✨ Highlights

- School operations management interface
- React 19 + TypeScript frontend
- Responsive Tailwind CSS styling
- Lucide React icons
- Motion-based interactions and visual effects
- Gemini AI integration capability
- Vite development and production workflow
- npm and Bun-compatible commands

## 🧩 Architecture

```text
React + TypeScript application
          ↓
Reusable UI components
          ↓
Client-side application logic
          ↓
Vite production build
          ↓
Static web deployment
```

The repository is primarily a frontend application. AI/API credentials should be handled through appropriate environment or server-side configuration rather than exposed as public client secrets.

## 🛠️ Technology Stack

| Technology | Role |
| --- | --- |
| React 19 | UI architecture |
| TypeScript | Type-safe development |
| Vite 6 | Development server and bundling |
| Tailwind CSS 4 | Styling |
| Lucide React | Icons |
| Motion | Interface animation |
| Canvas Confetti | Visual feedback |
| `@google/genai` | Gemini AI integration |
| Express | Server-side capability included by the project dependencies |

## 🚀 Getting Started

### Requirements

- Node.js 18+
- npm or Bun
- Gemini API credentials if AI features are enabled

### 1. Clone

```bash
git clone https://github.com/Harsh0675/School-Management-System-.git
cd School-Management-System-
```

### 2. Install

```bash
npm install
```

Or:

```bash
bun install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Add the required local configuration to `.env` rather than committing real credentials.

### 4. Start development

```bash
npm run dev
```

The configured Vite development server runs on **port 3000**.

## 📦 Production workflow

Build the application:

```bash
npm run build
```

Preview the production output:

```bash
npm run preview
```

Type-check the project:

```bash
npm run lint
```

Clean generated build artifacts:

```bash
npm run clean
```

## 📁 Project Structure

```text
School-Management-System-/
├── src/                # React + TypeScript source
├── public/             # Static assets
├── index.html          # Application entry document
├── package.json        # Scripts and dependencies
├── vite.config.ts      # Vite configuration
├── tsconfig.json       # TypeScript configuration
├── .env.example        # Environment template
└── README.md           # Documentation
```

## 🔐 Security notes

- Keep API keys out of Git history.
- Use `.env` for local development configuration.
- Treat browser-visible environment values as public.
- For production AI integrations, prefer a server-side proxy when a provider credential must remain private.

## 🎯 Portfolio value

This project demonstrates modern frontend engineering with React, TypeScript, utility-first CSS, animation, AI SDK integration, environment configuration, and a production-oriented Vite workflow.

## 📄 License

The repository currently describes the project as available for educational and commercial use. Review the repository's license terms before redistribution.

## 👤 Author

**Harsh0675** — https://github.com/Harsh0675

## Using the portal

- **Ctrl K** finds any student, page or action.
- The home screen shows the welcome banner. To show a real photo to every visitor, save it as `public/banner.jpg`. The **Add banner photo** button changes it only in the current browser.
- Records are saved in the browser. Use **Insights & Data → Download backup** regularly.
- The role switcher is a demo view, not a login. Do not put real student data on a public deployment.
- Do not set `VITE_GEMINI_API_KEY` for a public build: the key would be readable by any visitor.

## Real logins and a shared database

Without the two Supabase settings below, the portal is a demo that keeps data in one browser.
With them, people sign in, records are shared, and `supabase/schema.sql` enforces who can see and change what.

### One-time setup

1. Create a project at [supabase.com](https://supabase.com). Choose a region near India, such as Mumbai.
2. In **SQL Editor**, paste all of `supabase/schema.sql` and press **Run**.
3. In **Authentication**, open the Email sign-in settings and turn **Confirm email** off. New accounts still get no access until the principal approves them.
4. Copy the **Project URL** and the **anon (publishable) key**. Never use the `service_role` or secret key here.
5. On GitHub: **Settings → Secrets and variables → Actions → Variables**. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then run the deploy workflow again.
6. Open the site and create the principal's account. Then run this once in the SQL Editor, with that email:

   ```sql
   update public.profiles set role = 'principal' where email = 'principal@yourschool.example';
   ```

Everyone else creates an account and waits. The principal approves them under **Accounts**, and links each student or parent account to one student. Confirm who the person is first: the email address is not verified.

### Roles

| Role | Can do |
| --- | --- |
| Principal | Everything, including admissions, staff, accounts, backup and restore |
| Teacher | Attendance, marks, student details (not fees), notices |
| Accountant | Fees and invoices |
| Student / Parent | Their own record, marks, invoices and notices (read only) |

### Limits to know

- The database starts empty. It does not contain the demo's sample students.
- There is no "forgot password" screen; that needs email sending configured in Supabase.
- If two people edit the same record at the same moment, the later save wins. Other people's changes appear within about a minute.
- Check the current Supabase free-plan limits on backups and pausing before relying on it, and download a backup regularly.
- The welcome banner photo is still saved only in the browser that added it.
- These are children's records: get parents' consent and limit who has access.
