import {
  Container,
  Graphics,
  type ContainerChild,
  type ContainerOptions,
} from "pixi.js";
import type { CircleData, RectData } from "./collision/types";
import { Hit } from "./hitbox/hit";

export class Obstacle extends Container {
  body: Graphics;
  collision: Hit<"rect">;
  onCollsiion: Function | undefined;

  constructor(w: number, h: number, opts?: ContainerOptions<ContainerChild>) {
    super(opts);

    // We store the values, but DO NOT set this.x/y on the container
    const targetX = opts?.x || 0;
    const targetY = opts?.y || 0;

    this.body = new Graphics();

    // Draw using the actual coordinates
    this.body.rect(targetX, targetY, w, h);
    this.body.fill("white");

    this.collision = new Hit<"rect">("rect");
    this.collision.rect(targetX, targetY, w, h).fill("orange");
  }

  init() {
    this.addChild(this.body);
  }

  update() {
    // If Obstacle is at 0,0, then updateParent will correctly
    // place the black box at targetX, targetY
    this.collision.updateParent(this);
  }
}
