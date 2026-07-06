import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App, { PaymentSuccess } from "./App";

const isPaymentSuccess = window.location.pathname === "/payment-success";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isPaymentSuccess ? <PaymentSuccess /> : <App />}
  </StrictMode>
);
