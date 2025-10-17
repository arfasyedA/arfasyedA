AI Interior Designer — analyze rooms and generate styled concepts with OpenAI.

### Setup
- Copy env file and add your key:
```bash
cp .env.local.example .env.local
# then edit .env.local and set OPENAI_API_KEY=...
```
- Install deps and run dev:
```bash
npm install
npm run dev
```
- Open http://localhost:3000

### Features
- Upload a room photo (drag & drop)
- Get design suggestions powered by GPT-4o-mini vision
- Reimagine the room in selected styles using gpt-image-1
- Download rendered PNG

### Important files
- `src/app/page.tsx` — UI
- `src/app/api/analyze/route.ts` — text suggestions
- `src/app/api/render/route.ts` — image re-style
- `src/lib/openai.ts` — lazy OpenAI client
