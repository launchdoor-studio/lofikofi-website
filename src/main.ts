import "./styles.css";
import { inject } from "@vercel/analytics";
import App from "./App.svelte";

const app = new App({
  target: document.getElementById("app") as HTMLElement
});

inject({ framework: "svelte" });

export default app;
