import "./styles.css";
import { mount } from "svelte";
import { inject } from "@vercel/analytics";
import App from "./App.svelte";

const app = mount(App, {
  target: document.getElementById("app") as HTMLElement
});

inject({ framework: "svelte" });

export default app;
