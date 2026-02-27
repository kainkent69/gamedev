import type { Application, ContainerChild, ContainerOptions } from "pixi.js";
import { ContainerEntity } from "../entity/container";
import { Hit } from "../hitbox/hit";
import "../debug/debugger";

export interface Loadable {
  load: (...args: any[]) => Promise<any>;
}

export interface Setupble {
  setup: (...args: any[]) => Promise<any>;
}
// scene to be the the container apart from the application therefore
// to be able to make the schene bigger than any screen
export class Scene<
  C extends ContainerChild = ContainerChild,
> extends ContainerEntity<C> {
  application: Application = null as any;
  toLoad: Loadable[] = [];
  toSetup: Setupble[] = [];
  hit: Hit<"rect"> = undefined as any;
  constructor(opts?: ContainerOptions<C>, name?: string, variant?: string) {
    super(opts);
    this.hit = new Hit<"rect">("rect", {
      name: name || "scene",
      variant: variant || "base",
    });
    if (opts) {
      this.hit.rect(0, 0, opts.width as number, opts.height as number);
      this.hit.fill({ color: "blue", alpha: 0.2 });
    }
  }

  debug(d: boolean) {
    if (d) {
      this.hit.visible = true;
      return;
    }
    this.hit.visible = false;
  }

  // override this for other things
  onloadupdate(loaded: number, toload: number) {
    // do nothing just to have no warning
    loaded + toload;
    return;
  }

  // load everything
  load(): Promise<any> {
    const self = this;
    return new Promise((resolve, reject) => {
      const toload = self.toSetup.length + self.toLoad.length;
      let loaded = 0;
      for (const s of this.toSetup) {
        loaded++;
        s.setup()
          .then(() => self.onloadupdate(loaded, toload))
          .catch((err) => reject(err));
      }

      for (const s of this.toLoad) {
        loaded++;
        s.load()
          .then(() => self.onloadupdate(loaded, toload))
          .catch((err) => reject(err));
      }
      resolve(null);
    });
  }

  // renderer
  render(application: Application) {
    this.application = application;
    this.addChild(this.hit as any);
    application.stage.addChild(this);
    window.registerDebuggable(this);
  }

  // best to call .destroy right after (leaving it so that its controled)
  // race and memory leak is acceptable
  remove() {
    const self = this;
    this.application.stage.removeChild(this);
    queueMicrotask(() => {
      window.debuggables = window.debuggables.filter((d) => d !== self);
    });
  }

  replaceWith(scene: Scene<any>) {
    this.remove();
    scene.render(this.application);
  }
}
