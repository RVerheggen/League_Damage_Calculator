import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow-condensed/latin-700-italic.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DamageLab } from "@/src/features/calculator/damage-lab";
import "@/app/globals.css";

const root = document.getElementById("root");

if (!root) throw new Error("All In could not find its application root.");

createRoot(root).render(
  <StrictMode>
    <TooltipProvider>
      <DamageLab />
    </TooltipProvider>
  </StrictMode>,
);
