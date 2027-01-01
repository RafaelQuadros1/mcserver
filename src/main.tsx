import { Analytics } from "@vercel/analytics/react";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./app";
import "./index.css";

const root = document.getElementById("root")!;
const page = (
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>
);

// The published page comes with its text already written; in development the root is empty.
if (root.hasChildNodes()) hydrateRoot(root, page);
else createRoot(root).render(page);
