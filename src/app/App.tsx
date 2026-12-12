import "./bootstrap";
import { Toolbar } from "./Toolbar";
import { Hero } from "./Hero";
import { Statement } from "./Statement";
import { Platforms } from "./Platforms";
import { Journey } from "./Journey";
import { Proof } from "./Proof";
import { Finale } from "./Finale";

export default function App() {
  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Toolbar />
      <main id="main">
        <Hero />
        <Statement />
        <Platforms />
        <Journey />
        <Proof />
        <Finale />
      </main>
    </div>
  );
}
