import { Hit } from "../hitbox/hit";
import type { Scene } from "../scene/scene";
import { Snapshot } from "../snapshot/snapshot";

export class Camera {
  world: Scene;
  hit: Hit;
  point: Hit;
  speed = 2;
  active = true;
  snap0: Snapshot;
  snap1: Snapshot;
  constructor(scene: Scene) {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    const width = canvas.width;
    const height = canvas.height;
    const targetWidth = width - (width / 100) * 5;
    const targetHeight = height - (height / 100) * 5;
    const withPaddingX = ((width / 100) * 5) / 2;
    const withPaddingY = ((height / 100) * 3) / 2;
    this.hit = new Hit("rect", { name: "camera" });
    this.point = new Hit("rect", { name: "camera" });
    this.hit
      .rect(withPaddingX, withPaddingY, targetWidth, targetHeight)
      .fill({ color: "red", alpha: 0.5 });
    this.point
      .rect(
        this.hit.x + this.hit.width / 2 - 25,
        this.hit.y + this.hit.height / 2 - 25,
        50,
        50,
      )
      .fill({ color: "green", alpha: 0.5 });
    this.world = scene;
    this.snap0 = new Snapshot(this.hit, 300);
    this.snap1 = new Snapshot(this.world, 300);
  }

  update() {
    this.point.x = this.hit.x + this.hit.width / 2 - 25;
    this.point.y = this.hit.y + this.hit.height / 2 - 25;
  }
  // the entity is moving forward
  toRight() {
    if (this.active) {
      this.record();
      this.world.x -= this.speed;
      this.point.x += this.speed;
      this.hit.x += this.speed;
      this.update();
    }
  }
  toLeft() {
    if (this.active) {
      const speed = this.speed;
      this.record();
      this.world.x += speed;
      this.point.x -= speed;
      this.hit.x -= speed;
      this.update();
    }
  }
  toBottom() {
    if (this.active) {
      const speed = this.speed;
      this.record();
      this.world.y -= speed;
      this.hit.y += speed;
      this.point.y += speed;
      this.update();
    }
  }
  toUp() {
    if (this.active) {
      const speed = this.speed;
      this.record();
      this.world.y += speed;
      this.hit.y -= speed;
      this.point.y -= speed;
      this.update();
    }
  }

  render() {
    this.world.addChild(this.hit);
    this.world.addChild(this.point);
  }

  record() {
    this.snap0.record();
    this.snap1.record();
  }

  goback() {
    this.snap0.revert();
    this.snap1.revert();
    this.update();
  }
}

// camera
// [world [camera [pov]]]
// move the world separate  or oposite to the world
// do the  collision  to some fences, instead of calculating from pov

// up next do entity
// have a name
// give it an id
// why because i notice that i can have a quadtree, that checks if you collide to a map
// and then wait you to getout of it
// but then there are multiple actions you have to do hit.test() // checks collision
// but then yes you dont know what you gonna do, and on collision
//
// so when you collide to because i need to make an intity
// and use a variation for all
// sprite => intitySprite
// graphic => intityGraphic or intityShape
// container => intityContainer
// use this also the hit boxes will be an intity that will inhiret a name,
//
// the base property for intity
// name => the name
// id => self gen or provided
// variant => default to variants.base
// properties => alias p and a getter that you is used to add few properties
// all of it will be an intity if it is going to be on screen
// hit boxes intiy inhiret the name of the parent
