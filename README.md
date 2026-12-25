# BCA Conversational Assistant

A student prototype of a support assistant for a mobile banking app, in European Portuguese. It is designed around Banco Comercial do Atlântico (BCA) in Cabo Verde and will be proposed to the bank.

> **This is not an official BCA app.** All customers, accounts, cards and transactions are invented. It does not connect to any BCA system.

## Status

| Part | State |
| --- | --- |
| Intent definitions (12 intents, 2 safety routes) | First draft |
| Mobile app interface | Working, with built-in mock data |
| Mock banking API | Not started |
| Intent classifier and assistant API | Not started |

The assistant does not understand typed messages yet. In the chat, shortcut buttons each trigger one fixed intent.

## Run the app

You need [Node.js](https://nodejs.org) 22 or later.

```powershell
cd mobile
npm install
npm run web
```

This opens the app in your browser. If it doesn't, go to http://localhost:8081.

To run it on a phone, install **Expo Go**, run `npm start` in `mobile`, and scan the QR code. The phone and computer must be on the same Wi-Fi network.

## Project structure

```
BCA AI Assistant Project Plan.md   Scope, architecture, evaluation and timeline
data/intents.yaml                  Intents, response templates and draft API fields
scripts/build_intents.py           Copies the templates into the app
mobile/                            Expo (React Native) app
  src/app/                         Screens
  src/components/                  Shared interface parts
  src/data/                        Mock data and generated templates
  src/lib/assistant.ts             Stand-in for the assistant API
```

## Change the assistant's answers

Edit `data/intents.yaml`, not `mobile/src/data/intents.json`, which is generated. Then run this from the project root:

```powershell
pip install pyyaml
python scripts/build_intents.py
```

## Check the code

From `mobile`:

```powershell
npx tsc --noEmit
npm run lint
```

## Design rules

- Figures come from the banking API, never from a model.
- If data is missing, the assistant says the service is unavailable instead of giving a partial answer.
- Blocking a card is the only action that changes anything, and it asks for confirmation first.
- The assistant does not move money or give financial advice.
