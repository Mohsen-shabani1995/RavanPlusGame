import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// Pages loads this entry after its existing password screen.
if (new URLSearchParams(location.search).get("review") === "priority") {
  location.replace("./campaign/review.html");
} else {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
