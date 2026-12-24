# Reunião Fácil

[Português](README.md) · **English** &nbsp; | &nbsp; [Download demo](https://github.com/guilhermebrandao1108-cell/Reuniao-Facil/raw/refs/heads/main/docs/index.html) · [View sample minutes](docs/ata-exemplo.png) · [Explore the code](painel/)

Reunião Fácil tracks agenda items in Portuguese-language meetings. It distinguishes between **a passing mention, a discussion and an approval**. Each decision in the minutes links back to the statements that support it.

🏆 **Project origin** — The idea came from a hackathon my team won. This repository shows how the concept evolved into a working pilot with local speech recognition and AI-assisted text analysis.

**JavaScript · Node.js · Whisper · Gemini · PostgreSQL · Google OAuth**

[![Product launch demo with three of five agenda items discussed and a transcript confirming the launch date](docs/previa.png)](docs/ata-exemplo.png)

## When does a proposal become a decision?

Download the [HTML demo](docs/index.html) and open it in a browser. It runs offline without an account, microphone or API key. The meeting is fictional, and the model responses are simulated. The pilot's own code computes the agenda states.

The interface is in Portuguese. Click **Reiniciar** (reset), then **Reproduzir** (play). Follow the first agenda item.

| Time | What happens | What the app records |
| --- | --- | --- |
| 00:24 | Lia introduces a proposed R$30,000 budget cap for the launch. | The team has discussed the budget. |
| 00:32 | Bruno says the team is still waiting for a discount. | Approval is still pending. |
| 00:48 | Lia confirms the studio has replied and the team has approved the budget. | The minutes link the approval to her statement. |

Open **Ata final** (minutes) and click **00:48** to check the source. By the end, the team has discussed four of five topics and reached three decisions. They talked about who would coordinate the launch but never assigned an owner.

<details>
<summary>View the full sample minutes in Portuguese</summary>

![Meeting minutes showing decisions, supporting statements and timestamps](docs/ata-exemplo.png)

</details>

## How the pilot handles a decision

1. **Capture and transcription.** The [audio module](painel/audio.js) runs Whisper in the browser to transcribe microphone input and optional audio from a shared tab.
2. **Context analysis.** With the user's permission, the [Node.js server](painel/servidor.cjs) sends text to Gemini to match statements to agenda items. It also handles Google sign-in and PostgreSQL storage.
3. **Validation.** The [decision logic](painel/decision.cjs) checks evidence and confidence. A question about approval can count as discussion. An approval that depends on a condition gets a separate status.
4. **Review.** The [meeting room](painel/sala.js) preserves manual corrections. The [minutes](painel/ata.js) collect decisions, action items and links to the original statements.

## Reproducing the tests

Run `npm test` from the repository root with **Node.js 24**. No credentials or package installation are required. **All 19 tests passed** on version 0.9.2.

The [replay test](tests/replay-original.mjs) processes [18 statements across five topics](tests/reuniao-simulada.json). After each statement, it checks whether each topic has been discussed and whether it has been approved.

| Simulated scenario | Topic and time pairs | Discussion errors | Approval errors |
| --- | ---: | ---: | ---: |
| Reference responses | 90 | 0 | 0 |
| Injected classification errors | 90 | 0 | 0 |
| Same errors with remote speakers grouped under Meet | 90 | 0 | 0 |

All three scenarios reuse one development script. These results measure the local rules on that script. Gemini's accuracy on unseen meetings and transcription quality on real audio still require evaluation.

[Checklist tests](tests/checklist.test.mjs) · [Analysis frequency simulation](docs/benchmark-gemini.md)

## Running the full pilot

<details>
<summary>Windows setup, privacy and development commands</summary>

1. Install Node.js 24 and set up a test PostgreSQL database with permission to create tables.
2. Create a Google OAuth web client with the redirect URI `http://127.0.0.1:4317/auth/google/callback`.
3. Create a private `.env` file in the project root and supply your own credentials.
4. Run `Abrir-Reuniao.cmd`, keep the terminal open and visit the [local meeting room](http://127.0.0.1:4317).

```dotenv
DATABASE_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GEMINI_API_KEY=
```

Use fictional data and obtain consent from everyone before capturing audio. The first transcription downloads the model. Remote Meet participants share one speaker label. Online analysis consumes API quota and can incur charges without a hard spending cap. The offline demo makes no external requests.

### Development

Version 0.9.2 uses [painel/](painel/). Run `npm run painel` to rebuild the launcher with its bundled PostgreSQL client and `npm run demo` to regenerate [docs/index.html](docs/index.html). The demo can be hosted as a static page from `docs/`.

The [earlier version](docs/versao-0.8.md) contains the Next.js experiment in `app/` and the voice pilot in `piloto/`. The command `npm run dev` starts that earlier version.

</details>
