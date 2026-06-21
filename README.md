# 🚀 Telegram Resume Adapter Bot

An AI-powered Telegram Bot designed to optimize your resume for specific job descriptions. By feeding the bot a job description, it queries state-of-the-art LLMs (like DeepSeek via OpenRouter) to dynamically adapt your professional summary, highlight the most relevant achievements using the STAR method, filter relevant skills, and compile a professionally styled PDF—all in real-time, delivered directly to your Telegram chat.

---

## 🌟 Features

- **Automated ATS Optimization:** Tailors your resume based on "Golden Keywords" identified from the job description.
- **Dynamic Translation & Localization:** Supports exporting your adapted resume in either **English 🇺🇸** or **Portuguese 🇧🇷**.
- **Professional PDF Generation:** Uses Puppeteer to generate high-quality, print-ready A4 PDFs.
- **AI-Powered Personalization:** Connects seamlessly with OpenRouter to leverage cutting-edge language models like DeepSeek.

---

## 🛠️ Prerequisites

Before getting started, make sure you have the following installed on your machine:

- **Node.js** (v18 or higher recommended)
- **npm** (comes packaged with Node.js)
- **Chrome/Chromium dependencies** (Puppeteer downloads its own browser, but Linux/Windows systems must have standard graphic libraries available)

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

Navigate to the project root directory and install the required npm packages:

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory (you can copy `.env.example` as a starting point) and add your API tokens:

```env
# Telegram Bot Token (obtained from Telegram's @BotFather)
TELEGRAM_TOKEN=your_telegram_bot_token_here

# OpenRouter Config (for index.ts)
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=deepseek/deepseek-v4-flash # or choose any other OpenRouter model
```

---

## 👤 Configuring Your Own Data

The bot compiles the resume using the file **`myResume.json`** in the root directory. To avoid committing your private information to the repository, `myResume.json` is ignored in Git.

To configure your own data:

1. Copy the mock reference template [baseResume.json](file:///C:/Users/renan/programs/bot-telegram-curriculo/baseResume.json) and save it as `myResume.json` in the project root:
   ```bash
   cp baseResume.json myResume.json
   ```
2. Open `myResume.json` in your editor and replace the mock details with your own personal info, experience, and projects:

```json
{
  "personalInfo": {
    "name": "Your Full Name",
    "role": "Your Main Headline / Professional Title",
    "location": "Your Location (City, Country)",
    "email": "your.email@example.com",
    "phone": "+XX (XX) XXXXX-XXXX",
    "linkedin": "linkedin.com/in/yourprofile",
    "github": "github.com/yourusername"
  },
  "summary": "A short, impact-oriented summary of your technical background.",
  "experiences": [
    {
      "company": "Company Name",
      "role": "Job Title",
      "period": "Start Date - End Date (or Present)",
      "achievements": [
        "Action-oriented achievement bullet point 1 using metrics.",
        "Action-oriented achievement bullet point 2 using metrics."
      ]
    }
  ],
  "skills": [
    "TypeScript", "React", "Node.js", "Docker", "etc."
  ],
  "education": [
    {
      "institution": "University / School Name",
      "course": "Degree or Course Name",
      "graduation": "Start Year - End Year"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "period": "Year",
      "description": "Short summary of what you built and the technologies used."
    }
  ]
}
```

> [!TIP]
> Make sure to list all your actual experiences and achievements in `myResume.json`. The AI will automatically filter, rewrite, and format this information dynamically based on the target job requirements, but it will **never** invent new jobs or credentials.

---

## 🏃 Running the App

To run the bot in development mode using `tsx`:

```bash
npx tsx index.ts
```

To compile the TypeScript project and run the compiled JavaScript:

```bash
# Compile TypeScript to the /dist folder
npm run build

# Run the compiled JavaScript
npm run start
```

---

## 💬 How to Use

1. **Start the Bot:** Open Telegram, search for your bot, and click `/start`.
2. **Submit a Job Post:** Paste the job description using the `/adapt` command:
   ```text
   /adapt Senior Backend Engineer with Node.js, SQL, and Docker experience...
   ```
3. **Select Language:** The bot will prompt you to select the language of the output resume (English 🇺🇸 or Portuguese 🇧🇷).
4. **Processing:** The bot will interact with the AI to tailor your resume and invoke Puppeteer to structure the A4 layout.
5. **Get Your PDF:** In a few seconds, the bot will send you the tailored PDF document (`Your Name - Tailored Job Title.pdf`) ready for download!

---

## 📁 Project Structure

- `baseResume.json` — Reference template with mock resume data.
- `myResume.json` — Your personal master resume details (ignored by git, copied from `baseResume.json`).
- `index.ts` — Main bot loader entry point in TypeScript.
- `tsconfig.json` — TypeScript compiler configuration.
- `src/` — Main source files:
  - `src/types.ts` — Shared TypeScript type definitions.
  - `src/config.ts` — Configuration constants (env vars) and class instances.
  - `src/utils/skills.ts` — Skills parsing/categorization utilities.
  - `src/services/ai.ts` — Integration with OpenRouter / DeepSeek AI.
  - `src/services/pdf.ts` — Puppeteer PDF layout compile engine.
  - `src/handlers/botHandlers.ts` — Commands and event handler callbacks.
- `dist/` — Compiled JavaScript output files.
