# Ward round Ghana

A history-taking simulator with 35 patients on Ghanaian wards. Nobody needs an account to use it.

## Put it online

1. **GitHub**: sign in at github.com, press **New repository**, name it `ward-round-ghana`, and create it. Press **uploading an existing file**. Open this folder on your computer, select everything inside it (`public`, `api`, `vercel.json`, `README.md`) and drag it in. Press **Commit changes**. `vercel.json` must be at the top level of the repository, not inside another folder.
2. **AI key**: go to aistudio.google.com, sign in, and create an API key. Copy it. Never put the key in GitHub or send it to anyone.
3. **Vercel**: sign in at vercel.com with GitHub, press **Add New, Project**, and import `ward-round-ghana`. Leave the settings as they are (Framework: Other).
4. Open **Environment Variables**, add the name `GEMINI_API_KEY`, paste the key as the value, and press **Deploy**.
5. Open the link Vercel gives you and talk to one patient.

If you add or change the key after deploying, open **Deployments** and press **Redeploy**.

## Settings (environment variables)

| Name | Use |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini key. Used first if present. |
| `ANTHROPIC_API_KEY` | Claude API key, if you prefer Claude. Paid. Used when there is no Gemini key. |
| `AI_MODEL` | Optional. Change the model without touching the code. Default `gemini-3.5-flash-lite`, or `claude-haiku-5-5`. |

With no key the app still works, but patients understand only common questions and there is no detailed marking.

## If something is wrong

- **Patients give simple answers**: visit `/api/ask` on your site. It should say `{"ready":true}`. If it says false, the key is missing or you need to redeploy.
- **"The AI is busy"**: the free limit is used up for now. Wait, or turn on billing with a spending limit.
- **No microphone**: use Chrome, Edge or Safari and allow the microphone.

## Change the patients

Edit `public/cases.js` and `public/year4.js` on GitHub. Vercel updates the site by itself after each change.

For practice only. Never type a real patient's details: questions are sent to the AI provider.
