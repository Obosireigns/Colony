# Colony

A project management and client workspace for founders and small teams, designed and built by Rejoice Obosi, product designer.

- **The website** (`/`): a landing page with a 3D ring of gold dots, stacking cards and sections that move with each swipe.
- **The product** (`/app`): turn a rough idea into a project plan, run it on a board, see your day on the dashboard, balance the team's work and follow clients through a sales pipeline.

## Good to know

- Accounts work, but there is no server or database for them. An account, its workspaces and what you do there stay in the browser they were made in. Of the password only a scrambled form (a salted hash) is kept, and nothing about the account is sent anywhere.
- To only look around, press the button on the sign-in page without typing anything. It opens a ready account.
- Napkin's AI is real. The brief and answers you give it are sent to Google's Gemini to write the plan, so leave private information out.
- The projects, people, clients and quotes are made up.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

For Napkin's AI, make a file called `.env.local` with your own Gemini key in it:

```
GEMINI_API_KEY=your-key
```

Without a key, Napkin's three ready-made ideas still work.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Three.js with React Three Fiber, GSAP, Framer Motion and dnd kit.

The orb's 3D code loads after the text. Less powerful devices, and visitors who turn motion off or save data, get a still image instead.
