# Data Analyst Journey

A comprehensive learning platform for data analysts featuring interactive quizzes, curriculum tracking, and progress monitoring.

## Features

- **AI-Powered Quizzes**: Generate personalized questions using Gemini (primary) and Grok (fallback)
- **Curriculum Tracking**: Dynamic module progression based on learning start date
- **Progress Monitoring**: Real-time completion tracking and weekly goals
- **Streak System**: Daily learning streak maintenance
- **Roadmap Upload**: Parse and process curriculum documents

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your API keys:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   VITE_GROQ_API_KEY=your_groq_api_key_here
   ```

   ### Getting API Keys

   - **Gemini API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **Groq API Key**: Get from [Groq Console](https://console.groq.com/)

4. Start the development server:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## AI Service Configuration

The application uses a fallback system for AI-powered quiz generation:
1. **Primary**: Google Gemini API
2. **Fallback**: Groq API

If Gemini fails, the system automatically falls back to Groq. If both fail, the quiz generation will be disabled.

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: CSS Modules
- **Backend**: Firebase (Firestore, Authentication)
- **AI Services**: Google Gemini, xAI Grok
