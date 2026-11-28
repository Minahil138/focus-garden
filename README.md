# Focus Garden

A React single page application for building gentle focus habits. Organize tasks,
complete focus sessions, and watch a personal garden grow.

## How to run
1. Install Node.js (version 20.19 or newer).
2. Open this folder in VS Code and open the terminal.
3. Run:

       npm install
       npm run dev

4. Open http://localhost:5173

Tip: choose "Quick test" to test the timer quickly.

## Files
- server/server.js : backend (Express), saves tasks in server/data.json
- src/App.jsx : single-page navigation and shared layout
- src/context/TaskContext.jsx : shared task data and API requests
- src/components/ : Overview, Timer, Tasks, Garden, and Navbar

## Hooks used
useState, useEffect, useContext, useRef, useMemo, and useCallback

## Features
- Overview dashboard with live focus and task statistics
- Focus timer with selectable session lengths and task tracking
- Searchable task list with active/completed filters
- Persistent task completion and delete actions
- A garden that visualizes progress for every task
