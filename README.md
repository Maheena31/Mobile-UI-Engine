# Mobile UI Engine

## Project Overview
Mobile UI Engine is a JSON-driven mobile application built using React Native and Expo. It dynamically renders mobile screens using reusable UI components configured through a JSON file.

## Technologies Used
- React Native
- Expo
- TypeScript
- JSON
- VS Code

## Features
- Dynamic screen rendering using JSON configuration
- Reusable UI components
- Welcome screen with username input
- Dashboard with task management
- Add, complete, and delete tasks
- Circular task progress indicator
- Dynamic text using saved username
- Navigation between screens
- Completion screen with a new-day option

## Project Structure
```text
Mobile-UI-Engine/
├── App.tsx
├── screen.json
├── package.json
└── README.md
```

## How to Run the Project

1. Install Node.js.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Install dependencies:

```bash
npm install
```

5. Start the Expo development server:

```bash
npx expo start
```

6. Scan the QR code using Expo Go on an Android device.

## Configuration
The `screen.json` file defines:
- Initial screen
- Screen layouts
- UI components
- Component properties
- Navigation actions
- Application data

The `App.tsx` file reads the JSON configuration and renders the corresponding UI components.

## Sample Application
The project includes a Study/Task Planner sample application with Welcome, Dashboard, and Completed screens.

## Developer
Maheena