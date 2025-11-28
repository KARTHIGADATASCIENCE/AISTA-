# ClassSense AI

**ClassSense AI** is a real-time classroom monitoring system that analyzes student engagement using computer vision and Generative AI. It provides live pedagogical suggestions to teachers, generates interactive quizzes when engagement drops, and automatically compiles session notes.

## Features

- **Real-time Video Analysis**: Uses camera feed or uploaded video to monitor student engagement.
- **Engagement Metrics**: Tracks engagement levels for Front, Middle, and Back rows.
- **AI Intervention**: Gemini Flash 2.5 generates instant suggestions or quizzes when engagement is low.
- **Session Notes**: Gemini Pro 3 generates a markdown summary of the class session.
- **Visual Analytics**: Live heatmap and trend charts for classroom dynamics.

## Prerequisites

- **Node.js** (v18 or higher)
- **Google Gemini API Key** (Get one at [aistudio.google.com](https://aistudiocdn.com/))

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/class-sense-ai.git
   cd class-sense-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory and add your API Key:
   ```env
   API_KEY=your_actual_api_key_here
   ```

4. **Run the Application**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS
- **AI/ML**: Google Gemini API (@google/genai)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Build Tool**: Vite

## Project Structure

- `src/App.tsx`: Main application logic.
- `src/components/`: UI components (VideoMonitor, ClassroomGrid, etc.).
- `src/services/geminiService.ts`: AI interaction logic.
- `src/types.ts`: TypeScript definitions.

## License

MIT
