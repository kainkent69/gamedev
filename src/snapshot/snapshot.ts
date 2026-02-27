import type { ContainerEntity } from "../entity/container";
import type { GraphicsEntity } from "../entity/graphic";
import type { SpriteEntity } from "../entity/sprite";

// to record positions and abiltiy to go back
export class Snapshot {
  history: { x: number; y: number }[] = [];
  maxLength: number;
  track: SpriteEntity | ContainerEntity | GraphicsEntity;
  constructor(
    track: SpriteEntity | ContainerEntity | GraphicsEntity,
    max?: number,
  ) {
    this.track = track;
    this.maxLength = max || 50;
  }

  record() {
    if (this.history.length) {
      const last = this.history[this.history.length - 1];
      if (!(last.x === this.track.x && this.track.y === last.y)) {
        this.history.push({ x: this.track.x, y: this.track.y });
        if (this.history.length > this.maxLength) {
          this.history = this.history.slice(1, this.maxLength);
        }
      }
    } else {
      this.history.push({ x: this.track.x, y: this.track.y });
    }
  }

  revert() {
    console.info("reverting.." + this.history.length);
    if (this.history.length) {
      const last = this.history[this.history.length - 1];
      this.track.x = last.x;
      this.track.y = last.y;
      this.history.pop();
    }
  }
}
