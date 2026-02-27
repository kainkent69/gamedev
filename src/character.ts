import {
  Assets,
  Rectangle,
  Texture,
  AnimatedSprite,
  Spritesheet,
} from "pixi.js";
import charsheet from "./charsheet.json";
import { Hit } from "./hitbox/hit";
import { keys } from "./keys";
import { ContainerEntity } from "./entity/container";
import type { Camera } from "./camera/camera";
import { Snapshot } from "./snapshot/snapshot";

export type IDirection = "down" | "right" | "up" | "left";
export type IIdle = "idle" | "idleleft" | "idleright" | "idleup";
export type I8dir = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type IState = IDirection | IIdle | I8dir;
export class Character extends ContainerEntity {
  source: string;
  sprite!: AnimatedSprite;
  animations: Record<string, Texture[]> = {};
  state: IState = "idle";
  prev: IState = "idle";
  speed: number = 2;
  nidle: IIdle = "idle";
  states: IState[] = [];
  active = true;
  camera: Camera = undefined as any;
  collision: Hit<"rect">;
  snap: Snapshot;
  snap1: Snapshot;

  constructor(opts: any, source: string, name?: string, variant?: string) {
    super(opts, name, variant);
    this.source = source;
    // Apply position from Engine options
    if (opts.x !== undefined) this.x = opts.x;
    if (opts.y !== undefined) this.y = opts.y;
    // this.collision = new Collision("rect", { y: this.y, x: this.x, h: 16 * 5, w: 16 * 5 } as RectData,
    //   { offset: { x: 85, y: 35 }, push: { x: 0, y: 5.3 } })
    this.collision = new Hit<"rect">("rect", {
      offset: { x: 42, y: 17 },
      push: { x: 0, y: 5.3 },
    });
    this.collision.rect(0, 0, 80, 80);
    this.collision.onCollision = () => {
      console.log("collide");
    };
    this.snap = new Snapshot(this.collision, 100);
    this.snap1 = new Snapshot(this, 100);
  }

  async load() {
    const source = await Assets.load(this.source);
    source.source.scaleMode = "nearest";
    const sheet = new Spritesheet(source, charsheet);
    await sheet.parse();
    const animations = sheet.animations;
    console.log({ animations, sheet });

    this.animations = {
      down: animations["down"],
      left: animations["left"],
      right: animations["right"],
      up: animations["up"],
      "top-left": animations["left"],
      "top-right": animations["right"],
      "bottom-left": animations["left"],
      "bottom-right": animations["right"],
      // idles
      idle: animations["idle_down"],
      idleleft: animations["idle_left"],
      idleright: animations["idle_right"],
      idleup: animations["idle_up"],
    };
    // 2. Start with 'down' (0)
    this.sprite = new AnimatedSprite(this.animations.idle);
    this.sprite.animationSpeed = 0.15;
    this.sprite.x = 0;
    this.sprite.y = 0;
    this.sprite.scale.set(5);
    this.sprite.play();
  }

  // Slices 3 frames from a specific vertical row
  cutRow(asset: any, cols: number, rowY: number) {
    const frames = [];
    for (let i = 0; i < cols; i++) {
      frames.push(
        new Texture({
          source: asset.source,
          // x moves right (0, 16, 32) | y stays on the specific animation row
          frame: new Rectangle(rowY * 16, i * 16, 16, 16),
        }),
      );
    }
    return frames;
  }

  // Use this to switch rows
  setAnimation(key: IState) {
    if (this.sprite.textures !== this.animations[key]) {
      this.sprite.textures = this.animations[key];
      this.sprite.play();
    }
  }

  update(dt: number) {
    const moveAmount = dt * this.speed;
    if (this.prev != this.state) {
      console.log("state changed");
      this.prev = this.state;
      this.setAnimation(this.state);
    }

    if (this.active) {
      this.snap.record();
      this.snap1.record();
      if (this.state === "down") {
        this.y += moveAmount;
        if (this.camera) this.camera.toBottom();
        this.nidle = "idle";
      } else if (this.state === "right") {
        this.x += moveAmount;
        this.nidle = "idleright";
        if (this.camera) this.camera.toRight();
      } else if (this.state === "up") {
        this.y -= moveAmount;
        this.nidle = "idleup";
        if (this.camera) this.camera.toUp();
      } else if (this.state === "left") {
        this.nidle = "idleleft";
        this.x -= moveAmount;
        if (this.camera) this.camera.toLeft();
      } else if (this.state === "top-left") {
        this.y -= moveAmount;
        this.x -= moveAmount;
        if (this.camera) this.camera.toLeft();
        if (this.camera) this.camera.toUp();
        this.nidle = "idleleft";
      } else if (this.state === "top-right") {
        this.y -= moveAmount;
        this.x += moveAmount;
        if (this.camera) this.camera.toRight();
        if (this.camera) this.camera.toUp();
        this.nidle = "idleright";
      } else if (this.state === "bottom-left") {
        this.y += moveAmount;
        this.x -= moveAmount;
        if (this.camera) this.camera.toLeft();
        if (this.camera) this.camera.toBottom();
        this.nidle = "idleleft";
      } else if (this.state === "bottom-right") {
        this.y += moveAmount;
        this.x += moveAmount;
        this.nidle = "idleright";
        if (this.camera) this.camera.toRight();
        if (this.camera) this.camera.toBottom();
      }
      this.collision.updateParent(this);
    }
  }

  keyDown() {
    const self = this;
    if (keys.has("ArrowUp", "ArrowLeft")) {
      self.state = "top-left";
    } else if (keys.has("ArrowUp", "ArrowRight")) {
      self.state = "top-right";
    } else if (keys.has("ArrowDown", "ArrowLeft")) {
      self.state = "bottom-left";
    } else if (keys.has("ArrowDown", "ArrowRight")) {
      self.state = "bottom-right";
    } else if (keys.has("ArrowUp")) {
      self.state = "up";
    } else if (keys.has("ArrowDown")) {
      self.state = "down";
    } else if (keys.has("ArrowLeft")) {
      self.state = "left";
    } else if (keys.has("ArrowRight")) {
      self.state = "right";
    } else {
      self.state = "idle";
    }
  }

  keyUp() {
    if (
      keys.has("ArrowUp") ||
      keys.has("ArrowDown") ||
      keys.has("ArrowLeft") ||
      keys.has("ArrowRight")
    ) {
      this.keyDown();
    } else {
      this.state = this.nidle;
    }
  }
  init() {
    keys.onkeydown = this.keyDown.bind(this);
    keys.onkeyup = this.keyUp.bind(this);
    if (this.sprite) {
      this.addChild(this.sprite);
    }
  }

  debug(d: boolean) {
    if (d) {
      this.collision.visible = true;
    } else {
      this.collision.visible = false;
    }
  }
}
