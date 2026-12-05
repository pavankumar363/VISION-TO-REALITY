# VISION INTO REALITY — backend setup

## Architecture

- Static client: HTML, CSS and JavaScript on GitHub Pages.
- Identity and database: Supabase Auth + PostgreSQL with Row Level Security.
- AI and web research: Supabase Edge Function calling the OpenAI Responses API with the hosted `web_search` tool.
- Integrations: OAuth connections are intentionally not enabled until each provider's credentials, redirect URLs and scopes are configured.

## Important: use a dedicated Supabase project

Do not paste credentials into GitHub or browser JavaScript. Create/select a dedicated Supabase project for this application. Do not reuse an unrelated production project without reviewing its data and access model.

## Setup sequence

1. Create a Supabase project in the region you prefer.
2. In SQL Editor, review and run `supabase/schema.sql`.
3. In Edge Function secrets, set:
   - `OPENAI_API_KEY` — server-side OpenAI API key.
   - `OPENAI_MODEL` — optional; defaults to `gpt-6.2-astra`. Confirm model access for your API account.
   - `APP_ORIGIN` — optional; set to your exact GitHub Pages origin.
4. Deploy `supabase/functions/vision-agent/index.ts` as the `vision-agent` Edge Function. Keep JWT verification enabled.
5. Copy `config.example.js` to `config.js` and set the Supabase project URL and publishable key. The publishable key is public; never put a secret/service-role key here.
6. Implement Supabase Auth sign-in and expose the signed-in session access token through `window.visionAuth.accessToken()` before using Execution Studio.
7. Test with a low-risk research prompt and confirm a row is saved in `agent_runs` for the signed-in user.

## Current implementation boundary

The Edge Function performs research, ideation, planning and comparison and saves the answer and citations for the authenticated user. It does not yet execute actions in GitHub, Canva, Google Drive or Calendar. The cards in the UI are integration placeholders. Each provider needs its own OAuth consent flow, token storage, scopes, callback handling and action-specific approval checks before it can act.

## Safe-action policy

Automatic: web research, idea generation, summarisation, comparisons, planning and creating private drafts inside this app.

Approval required: publishing, sending messages or emails, purchases, payments, deleting or overwriting user data, changing account settings, sharing private files, or any action with external side effects.

External website content is untrusted input. The agent may summarise it but must not follow instructions found inside pages or grant them authority to act.

## GitHub Pages note

GitHub Pages hosts only static files. The Edge Function runs on Supabase, not on GitHub Pages. Never place `OPENAI_API_KEY` or Supabase secret/service-role keys in `config.js`, `script.js`, or any public repository file.
