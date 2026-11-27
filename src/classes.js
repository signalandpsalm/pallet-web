// Core entity & collision helpers inspired by Chris Courses' classes.js

import { TILE_SIZE } from './sprites.js';

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export class Player {
  constructor(x, y, spriteSheet) {
    this.x = x;
    this.y = y;
    this.width = TILE_SIZE;
    this.height = 60; // 16x20 scaled x3
    this.spriteSheet = spriteSheet;
    this.dir = 'down';
    this.moving = false;
    this.speed = 210; // pixels per second
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.frameInterval = 0.13;
  }

  // Tight foot hitbox so the player can walk naturally close to walls & behind treetops
  getHitbox(nx = this.x, ny = this.y) {
    return {
      x: nx + 10,
      y: ny + 34,
      w: this.width - 20,
      h: 22
    };
  }

  // Point slightly in front of the player for talking to NPCs / reading signs
  getInteractPoint() {
    const cx = this.x + this.width / 2;
    const cy = this.y + 42;
    const reach = 34;
    if (this.dir === 'up') return { x: cx, y: cy - reach };
    if (this.dir === 'down') return { x: cx, y: cy + reach };
    if (this.dir === 'left') return { x: cx - reach, y: cy };
    return { x: cx + reach, y: cy };
  }

  updateAnimation(dt) {
    if (this.moving) {
      this.frameTimer += dt;
      if (this.frameTimer >= this.frameInterval) {
        this.frameTimer = 0;
        this.frameIndex = (this.frameIndex + 1) % 4;
      }
    } else {
      this.frameIndex = 0;
      this.frameTimer = 0;
    }
  }

  draw(ctx, camX, camY) {
    const img = this.spriteSheet[this.dir][this.frameIndex];
    ctx.drawImage(
      img,
      Math.round(this.x - camX),
      Math.round(this.y - camY),
      this.width,
      this.height
    );
  }
}
