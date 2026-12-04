# MEDVEX

MEDVEX is a healthcare information management application for connected clinical and hospital operations. It combines a React and TypeScript interface with an Express server and an optional Gemini-powered clinical assistant.

**Live application:** [medvex-sand.vercel.app](https://medvex-sand.vercel.app/)

## Features

- Patient records and clinical workflows
- Appointment, laboratory, inpatient, billing, and administrative operations
- Reports and analytics
- Optional AI-assisted clinical workflows powered by Gemini

## Requirements

- Node.js `20.19+` or `22.12+`
- npm

## Getting started

Install dependencies:

```powershell
npm install
```

To enable the AI assistant, create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Keep API keys private and do not commit `.env`. The rest of the application can run without a Gemini key.

Start the development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The server provides the app and its API; a health check is available at [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Build and run

Create a production build, then start the server:

```powershell
npm run build
npm start
```

The production server serves the generated `dist` build. Set the `PORT` environment variable to use a port other than `3000`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Start the server |
| `npm run preview` | Preview the Vite production build |
| `npm run lint` | Run the TypeScript check |

## Project documentation

The project planning and delivery documents are maintained in Notion:

- [Project Initiation & Planning](https://app.notion.com/p/velnixsoultions/MEDVEX-42b3828029648037ad53ea14aa2334b3?source=copy_link)
- [Requirement Analyses](https://app.notion.com/p/Requirement-Analyses-42b382802964809ca29af07510eeb76f?pvs=21)
- [03. System Design & Architecture](https://app.notion.com/p/03-System-Design-Architecture-42b38280296480aa8059d86286b1c130?pvs=21)
- [04. Development & Implementation](https://app.notion.com/p/04-Development-Implementation-42b38280296480199382c6e16d5cc475?pvs=21)
- [05. Testing & Quality Assurance (QA)](https://app.notion.com/p/05-Testing-Quality-Assurance-QA-42b3828029648098a6f0f1ec98d8edc1?pvs=21)
- [06. Deployment & Release](https://app.notion.com/p/06-Deployment-Release-42b38280296480159b19e7fc3ef8e3f1?pvs=21)
- [07. Training & Documentation](https://app.notion.com/p/07-Training-Documentation-42b38280296480adbb57eb4b2aef57b2?pvs=21)
- [08. Maintenance & Support](https://app.notion.com/p/08-Maintenance-Support-42b382802964801298edeb92fdd37358?pvs=21)
