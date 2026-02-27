import { Application } from "pixi.js";
import { Scene } from "./scene/scene";
import { Camera } from "./camera/camera";
import { GraphicsEntity } from "./entity/graphic";
import type { RectData } from "./collision/types";
const application = new Application();
const canvas = document.querySelector("canvas") as HTMLCanvasElement;

await application.init({
  background: "black",
  resizeTo: window,
});

document.body.appendChild(application.canvas);
const scene = new Scene(
  {
    width: 102000,
    height: 100000,
  },
  "scene",
);

const camera = new Camera(scene);
camera.render();
scene.render(application);
const positions: RectData[] = Array.from({ length: 10000 }, () => {
  // Random size between 20 and 100 for small squares
  const size = Math.floor(Math.random() * 80) + 20;

  // Random position within 2000x5000 bounds
  return {
    x: Math.floor(Math.random() * (102000 - size)),
    y: Math.floor(Math.random() * (10000 - size)),
    w: size,
    h: size,
  };
});
positions.forEach((p) => {
  const g = new GraphicsEntity(undefined, "g");
  g.rect(p.x, p.y, p.w, p.h).fill("orange");
  scene.addChild(g);
});

import sprite from "./asset/char/Females/F_01.png";
import { Character } from "./character";
const char = new Character(
  {
    height: 32,
    width: 32,
    x: window.innerWidth / 2 - 40,
    y: window.innerHeight / 2 - 42,
  },
  sprite,
);
window.registerDebuggable(char);

await char.load();
char.init();
char.collision.fill({ color: "blue", alpha: 0.3 });
scene.addChild(char);
scene.addChild(char.collision);
char.camera = camera;

application.ticker.add((tick) => {
  char.update(tick.deltaTime);
  camera.hit.updateParent(camera.hit);
  camera.point.updateParent(camera.point);
  scene.hit.updateParent(scene);
  // for characters
  {
    const result = char.collision.test(camera.hit);
    if (!result?.aInB) {
      console.log("activevate");
      char.active = false;
      char.snap.revert();
      for (let i = 0; i < 10; i++) {
        char.snap1.revert();
      }
      console.info(char.snap.history.length);
    } else {
      char.active = true;
    }
  }
  const result = camera.hit.test(scene.hit);
  if (!result?.aInB) {
    console.log("activevate");
    camera.active = false;
    camera.goback();
  } else {
    camera.active = true;
  }
});
