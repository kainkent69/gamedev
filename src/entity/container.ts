import { Container, type ContainerChild, type ContainerOptions } from "pixi.js";
import { BaseEntity } from "./entity";

export class ContainerEntity<
  T extends ContainerChild = ContainerChild,
> extends Container<T> {
  base: BaseEntity;

  constructor(options?: ContainerOptions<T>, name?: string, variant?: string) {
    super(options);
    this.base = new BaseEntity(name, variant);
  }

  // entity
  get id() {
    return this.base.id;
  }

  get name() {
    return this.base.name;
  }

  get variant() {
    return this.base.variant;
  }

  // for the propertie
  get properties() {
    return this.base.properties;
  }
  set properties(property: object) {
    this.base.properties = property;
  }
}
