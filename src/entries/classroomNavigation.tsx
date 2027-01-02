import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
const host = document.getElementById("classroom-navigation-host");
if (host) createRoot(host).render(<BrowserRouter><Navigation classroom /></BrowserRouter>);
