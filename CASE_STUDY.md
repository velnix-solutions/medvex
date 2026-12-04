# MEDVEX: A Unified Healthcare Operations Experience

## Project overview

MEDVEX is an interactive healthcare information management prototype for clinical and hospital operations. It brings patient-facing and staff workflows into one interface, with an optional Gemini-powered assistant designed to support clinician review.

| | |
| --- | --- |
| **Domain** | Healthcare operations |
| **Format** | Web application prototype |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS |
| **Server** | Express and Node.js |
| **AI integration** | Google Gemini API |
| **Live demo** | [medvex-sand.vercel.app](https://medvex-sand.vercel.app/) |

## The challenge

Healthcare teams coordinate work across patient records, appointments, clinical documentation, diagnostics, prescriptions, inpatient care, billing, and administration. When these activities are presented in disconnected tools, staff can face unnecessary context switching and have difficulty seeing the broader workflow.

MEDVEX explores how a shared workspace could make these operational areas easier to navigate. The project is a product and interface prototype; it does not claim measured improvements in clinical outcomes or staff efficiency.

## Goals

- Bring common clinical and administrative workflows into a consistent interface.
- Make major modules easy to reach from a central dashboard.
- Present patient and operational information in structured, readable views.
- Treat AI as a clinician-support feature, not an autonomous decision-maker.
- Keep the experience demonstrable without requiring a configured AI service.

## The solution

The application combines a public landing experience with a modular dashboard and workflow views.

### Key features

- **Central dashboard:** a shared starting point for navigating operational modules.
- **Patient lifecycle:** patient directory, profiles, and registration views.
- **Clinical workspace:** appointments, doctor workspace, clinical documentation, lab and imaging, and e-prescriptions.
- **Hospital operations:** inpatient management, billing, and reports and analytics.
- **Administration:** user management and configurable settings views.
- **AI clinical assistant:** optional Gemini-powered drafts with clinician-review guidance.
- **Product experience:** a public landing page, feature showcases, login and signup screens, and demo flows.

The app maps URL hash values to major views, allowing key screens to be opened directly and navigation state to follow browser history. The dashboard receives an initial module and patient subview, while individual workflow components keep the interface organized by domain.

## AI assistant and clinical boundaries

The optional AI assistant sends requests to the Express API, which calls Gemini when `GEMINI_API_KEY` is configured. The server instruction frames responses as unverified drafts for clinician review, prohibits fabricated patient measurements and results, and asks for concise responses with sources when available.

The current API also contains a request-level restriction for the `Patient` and `Receptionist` roles when patient context is attached. This is a prototype safeguard, not identity-backed authorization. It should not be treated as sufficient protection for real patient data or production clinical use.

## Technical approach

- **Client:** React and TypeScript components, bundled with Vite and styled with Tailwind CSS.
- **Application structure:** separate components for landing, authentication, dashboard, clinical, operational, patient, and administrative areas.
- **Server:** Express provides a health endpoint and the AI assistant endpoint, and serves the production build.
- **Data:** the interface includes local application data and does not connect to a persistent clinical database.
- **Configuration:** the Gemini API key is read from the server environment; the main application can run without it.

## Validation and current status

The project builds with `npm run build`, and `npm run lint` runs the TypeScript check. The repository also contains focused utility test files for several workflow areas.

The live demo shows the current interactive experience. No adoption, usability, efficiency, or clinical outcome metrics are available, so none are claimed here.

## Production considerations and next steps

Before any real clinical deployment, the prototype would need, at minimum:

1. Identity-backed authentication and server-enforced authorization.
2. A secure, persistent data layer with access controls and audit trails.
3. Privacy, security, and regulatory review appropriate to the deployment region.
4. Clinical validation and human-factors testing with intended users.
5. Integration, automated test, monitoring, backup, and incident-response plans.
6. Verification that the deployed environment securely configures and operates the server-side AI integration.

These are future requirements, not capabilities established by the current prototype.

## Related resources

- [Project README](./README.md)
- [Project Initiation & Planning](https://app.notion.com/p/velnixsoultions/MEDVEX-42b3828029648037ad53ea14aa2334b3?source=copy_link)
- [System Design & Architecture](https://app.notion.com/p/03-System-Design-Architecture-42b38280296480aa8059d86286b1c130?pvs=21)
- [Development & Implementation](https://app.notion.com/p/04-Development-Implementation-42b38280296480199382c6e16d5cc475?pvs=21)
