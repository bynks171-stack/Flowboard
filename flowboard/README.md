# Flowboard

## Description

- A simple web-application to manage and organise tasks using a Kanban board
- Users can add, edit and move tasks between different columns based on the stage of a process

## Languages and Technologies Used

- TypeScript
- HTML
- CSS

## Project requirements

- Node.js & npm
- Python 3 (to run the web server)

## Project folder structure

```text
kanban-board/
├── index.html
├── styles.css
├── package.json
├── tsconfig.json
├── src/
│   ├── board.ts
│   └── main.ts
└── README.md
```

## Installation & setup guide

1. Open a terminal in this folder
2. Install the required dependencies:

   ```powershell
   npm install
   ```

3. Build the project:

   ```powershell
   npm run build
   ```

4. Start a local web server:

   ```powershell
   py -m http.server 8000
   ```

5. Open `http://localhost:8000` in a new web browser
