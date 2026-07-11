import Demo from "./lib/template";

const app = document.getElementById("app");

app?.appendChild(Demo({ initialCount: 10 }));
