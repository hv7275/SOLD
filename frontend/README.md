# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Mobile‑First Responsive UI Updates

The UI has been refactored to be fully responsive across mobile (<768px) and desktop (≥768px) using Tailwind CSS and shadcn/ui components. Key changes:
- Added `BottomNav` component for persistent mobile navigation.
- Updated grid layouts to use `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Replaced fixed widths with fluid containers (`w-full`, `max-w-7xl mx-auto`).
- Made tables horizontally scrollable with `overflow-x-auto`.
- Ensured all interactive elements meet the 44 px touch‑target guideline.
- Updated product image containers and hero sections for fluid scaling.

Run the app (`npm run dev`) and test on mobile breakpoints (375‑430px) to verify no horizontal overflow.
