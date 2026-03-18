# Interrogation Room

A browser-based detective interrogation game built with Next.js, TypeScript, and Tailwind CSS. Solve "The Ashcroft Gallery Theft" by interrogating suspects, presenting evidence, and uncovering contradictions.

## Features

- **Cinematic UI**: Dark, moody interface designed for immersive detective work
- **Smart AI Integration**: Uses Groq for natural suspect dialogue and behavior
- **Deterministic Game Logic**: Core gameplay remains consistent regardless of AI availability
- **Mock Mode**: Fully playable without API keys for quick testing
- **Modern Tech Stack**: Next.js App Router, TypeScript, Tailwind CSS

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Groq SDK** (for AI inference)
- **Zod** (for schema validation)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/interrogation-room.git
cd interrogation-room
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Configuration

The game works out of the box with mock mode. For AI-powered interactions, create a `.env.local` file:

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama3-70b-8192
USE_MOCK_AI=false
```

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | No | - | Your Groq API key for AI responses |
| `GROQ_MODEL` | No | `llama3-70b-8192` | Groq model to use |
| `USE_MOCK_AI` | No | `false` | Set to `true` to force mock mode |

## Game Mechanics

### Gameplay Flow

1. **Title Screen**: Start your investigation
2. **Interrogation Dashboard**: Question suspects, review evidence
3. **Evidence & Clues**: Build your case file
4. **Final Accusation**: Make your decision

### Quick Actions

- **Timeline**: Ask about suspect's whereabouts
- **Victim**: Inquire about the victim
- **Motive**: Explore potential reasons
- **Pressure**: Apply psychological pressure
- **Present Evidence**: Show discovered clues

### Win Conditions

The game unlocks the final accusation when you meet any of these criteria:

- Find 2 contradictions
- Unlock 3 clues
- Reach 10 turns

## Project Structure

```
game/
├── app/
│   ├── api/
│   │   ├── interrogate/route.ts
│   │   └── accuse/route.ts
│   ├── game/
│   │   └── page.tsx
│   └── page.tsx
├── components/
│   ├── game/
│   │   ├── SuspectList.tsx
│   │   ├── InterrogationChat.tsx
│   │   ├── CaseNotes.tsx
│   │   ├── EvidencePanel.tsx
│   │   └── StatusMonitor.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Card.tsx
│       └── Badge.tsx
├── lib/
│   ├── ai.ts
│   ├── game-engine.ts
│   ├── fallback-ai.ts
│   ├── schema.ts
│   ├── types.ts
│   └── utils.ts
├── data/
│   └── case.ts
├── public/
└── styles/
```

## Architecture Highlights

### AI Integration

- **Server-side only**: All AI calls happen on the server via route handlers
- **Mock fallback**: Works without API keys using deterministic responses
- **Validation**: Zod schemas ensure reliable AI output parsing
- **Fallback generation**: Safe fallbacks if AI parsing fails

### Game Engine

- **Deterministic logic**: Core game state evolves predictably
- **State management**: React context + reducer pattern
- **No external dependencies**: Clean, lightweight architecture

### UI Components

- **Dark theme**: Cinematic interrogation room aesthetic
- **Responsive design**: Desktop-first, mobile-friendly
- **Accessibility**: Keyboard navigation, semantic HTML

## Deployment

### Vercel

1. Push your code to a GitHub repository
2. Import the project into Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Manual Deployment

```bash
npm run build
npm start
```

## Development

### Linting

```bash
npm run lint
```

### Building for Production

```bash
npm run build
```

## License

MIT License - See LICENSE file for details.

## Acknowledgments

- Built as a production-ready MVP for detective game enthusiasts
- Designed with clean architecture principles
- Demoable on Vercel without API keys
```
