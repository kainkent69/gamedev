import type { Response } from "sat";
import type { Hit } from "../hitbox/hit";
/// the things to be registered
export interface BlockSettings {
  enterFully: boolean;
}
export class Block {
  hit: Hit;
  tree: Tree;
  children: Block[];
  collision = false;
  active = false;
  parent: Block;
  settings: Partial<BlockSettings> = {};

  // for debugging porpose only
  id: string = "";

  constructor(settings?: Partial<BlockSettings>) {
    this.hit = undefined as any;
    this.children = [];
    this.parent = undefined as any;
    this.tree = undefined as any;
    this.settings = settings || {};
  }

  // should be  called by a tree
  init(tree: Tree) {
    this.tree = tree;
  }

  register(b: Block) {
    this.children.push(b);
    b.id = `c${this.id}-o=${this.children.length}`;
    b.parent = this;
  }

  getTree(): Tree {
    if (!this.tree) {
      return this.parent.getTree();
    } else {
      return this.tree;
    }
  }
  cleanup() {}
}

export class Tree {
  activeBlock: Block | null;
  list: Block[] = [];
  /// anything player character or moving object that must take a tree
  constructor() {
    this.activeBlock = null;
  }

  // register them
  register(block: Block) {
    this.list.push(block);
    block.id = `${this.list.length}`;
    block.init(this);
  }

  // run this in a delta or by frame or recursively
  // meant to run even if there is no instances around
  move(block: Block, result?: Response | null) {
    if (result) {
      console.debug(`found block  ${block.settings.enterFully}`);
      if (block.settings.enterFully) {
        console.debug("need to fully enter");
        if (result.bInA) {
          console.debug("has entered");
          this.activeBlock = block;
        }
      } else {
        this.activeBlock = block;
      }
      return;
    }
  }
  process(hit: Hit) {
    // check if there is an active block
    if (!this.activeBlock) {
      console.log("no active block");
      for (let i = 0; i < this.list.length; i++) {
        console.log("looking for things");
        const block = this.list[i];
        // get the first active
        const result = block.hit.test(hit);
        this.move(block, result);
      }
    } else {
      // console.debug(`processing-${this.activeBlock.id}`);
      // find parents like
      let changed = false;
      this.activeBlock.children.forEach((each) => {
        const result = each.hit.test(hit);
        if (result) {
          this.move(each, result);
          changed = true;
        }
      });
      console.log(
        `with block ${this.activeBlock.children.length ? "has children" : ""} ${changed ? "changed" : ""}`,
      );
      // use this block
      if (changed) {
        console.log("has changed");
        return;
      }
      if (!changed) {
        console.log("using the same until get outside");
        // when not changed try processing each it
        if (!this.activeBlock.hit.test(hit)) {
          console.debug(`outside of ${this.activeBlock.id}`);
          if (this.activeBlock instanceof Block) {
            this.activeBlock.cleanup();
          }
          this.activeBlock = this.activeBlock.parent || null;
          return;
        }
      }
    }
  }
}

// for a quad or a schene tree
// Main => [a[a,b, c[a,b]],b, c[a,b,c]]
// all of the main body whould try to  check if collide if it would feed its checlredn its good for map culing handOver
// optimizatin
//
// // tecnique 1. when its colide make it active
// // would only calculate if it it is not collided no more
// // then hand it over to the  parent then parent would feed its chldren and  then match the new one, i can
//
