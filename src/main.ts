import { Application } from "pixi.js";
import { Character } from "./character";
import sprite from "./asset/char/Females/F_01.png";
import "./debug/debugger";
import { Hit } from "./hitbox/hit";
import { keys } from "./keys";
import { Block, Tree } from "./tree/block";
import type { RectData } from "./collision/types";
async function Engine() {
  const app = new Application();

  // 1. Initialize
  await app.init({
    background: "black",
    resizeTo: window,
  });
  // 3. Append to body
  document.body.appendChild(app.canvas);

  const char = new Character(
    {
      height: 32,
      width: 32,
      x: 130,
      y: 100,
    },
    sprite,
  );
  window.registerDebuggable(char);

  await char.load();
  char.init();
  char.collision.fill({ color: "blue", alpha: 0.3 });

  const obs = new Hit<"rect">("rect", {});
  obs.rect(130, 100, 80, 80).fill("orange");

  const tree = new Tree();
  const positions: RectData[] = [];
  positions[0] = { x: 355, y: 115, w: 90, h: 90 };
  positions[1] = { x: 450, y: 210, w: 180, h: 100 };
  const b = new Block();
  b.hit = new Hit<"rect">("rect");
  b.hit.rect(350, 100, 400, 400).fill("violet");
  app.stage.addChild(b.hit);
  tree.register(b);
  positions.forEach((d) => {
    const n = new Block();
    n.hit = new Hit<"rect">("rect");
    n.settings.enterFully = true;
    b.register(n);
    n.hit.rect(d.x, d.y, d.w, d.h).fill("green");
    app.stage.addChild(n.hit);
  });

  app.stage.addChild(obs);
  app.stage.addChild(char);
  app.stage.addChild(char.collision);
  app.ticker.add((tick) => {
    char.update(tick.deltaTime);
    console.log(char.collision.test(obs));

    // console.log(char.collision.x, char.collision.y);
    // const global = char.getGlobalPosition();
    // console.log(global.x, global.y);
    // console.log(obs.x, obs.y);
    tree.process(char.collision);
  });
}

keys.onkeydown = function (e: KeyboardEvent) {
  if (keys.has("a", "b")) window.alert("hello world");
};
// Ensure the DOM is fully loaded before running
if (document.readyState === "complete") {
  Engine();
} else {
  window.addEventListener("load", Engine);
}
