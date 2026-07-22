let nextTileId = 1;

class Game {
  constructor() {
    this.size = GRID_SIZE;
    this.board = [];
    this.score = 0;
    this.coins = 20;
    this.totalMerges = 0;
    this.movesMade = 0;
    this.gameOver = false;
    this.paused = false;
    this.highestTile = null;
    this.lastMerges = [];
    this.lastCompanyLevel = 0;
    this.eventsTriggered = 0;
    this.eventNextTrigger = 0;
    this.init();
  }

  init() {
    this.board = Array.from({ length: this.size }, () => Array(this.size).fill(null));
    this.score = 0;
    this.coins = 20;
    this.totalMerges = 0;
    this.movesMade = 0;
    this.gameOver = false;
    this.paused = false;
    this.highestTile = null;
    this.lastMerges = [];
    this.lastCompanyLevel = 0;
    this.eventsTriggered = 0;
    this.eventNextTrigger = 0;
    this.resetEventTimer();

    for (let i = 0; i < 2; i++) {
      this.spawnTile();
    }
  }

  resetEventTimer() {
    this.eventNextTrigger = this.totalMerges + 10 + Math.floor(Math.random() * 11);
  }

  spawnTile() {
    const empty = this.getEmptyCells();
    if (empty.length === 0) return null;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    const animalId = ANIMAL_IDS[Math.floor(Math.random() * ANIMAL_IDS.length)];
    this.board[r][c] = { id: nextTileId++, animal: animalId, level: 0 };
    return { row: r, col: c, tile: this.board[r][c] };
  }

  getEmptyCells() {
    const cells = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (!this.board[r][c]) cells.push([r, c]);
      }
    }
    return cells;
  }

  snapshotTiles() {
    const map = {};
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const t = this.board[r][c];
        if (t) map[t.id] = { r, c, tile: { ...t } };
      }
    }
    return map;
  }

  diffTiles(before, after) {
    const changes = [];
    for (const id in before) {
      if (after[id]) {
        if (before[id].r !== after[id].r || before[id].c !== after[id].c) {
          changes.push({ type: 'move', id: +id, fromR: before[id].r, fromC: before[id].c, toR: after[id].r, toC: after[id].c, tile: after[id].tile });
        }
      }
    }
    for (const id in before) {
      if (!after[id]) changes.push({ type: 'remove', id: +id, r: before[id].r, c: before[id].c, tile: before[id].tile });
    }
    for (const id in after) {
      if (!before[id]) changes.push({ type: 'add', id: +id, r: after[id].r, c: after[id].c, tile: after[id].tile });
    }
    return changes;
  }

  moveTile(fromR, fromC, toR, toC) {
    if (this.gameOver || this.paused) return null;
    if (Math.abs(fromR - toR) + Math.abs(fromC - toC) !== 1) return null;

    const fromTile = this.board[fromR][fromC];
    const toTile = this.board[toR][toC];
    if (!fromTile) return null;

    const before = this.snapshotTiles();
    let mergers = [];
    let merged = false;

    if (!toTile) {
      this.board[toR][toC] = fromTile;
      this.board[fromR][fromC] = null;
    } else if (toTile.animal === fromTile.animal && toTile.level === fromTile.level) {
      const maxLv = ANIMALS[fromTile.animal].levels.length - 1;
      if (fromTile.level >= maxLv) return null;
      this.board[toR][toC] = { id: nextTileId++, animal: fromTile.animal, level: fromTile.level + 1 };
      this.board[fromR][fromC] = null;
      merged = true;
      this.totalMerges++;
      this.coins += COINS_PER_MERGE[Math.min(fromTile.level + 1, COINS_PER_MERGE.length - 1)];
      this.score += Math.pow(2, fromTile.level + 2);
      if (!this.highestTile || fromTile.level + 1 > this.highestTile.level) {
        this.highestTile = { animal: fromTile.animal, level: fromTile.level + 1 };
      }
      mergers.push({ animal: fromTile.animal, fromLevel: fromTile.level, toLevel: fromTile.level + 1 });
    } else {
      this.board[fromR][fromC] = toTile;
      this.board[toR][toC] = fromTile;
    }

    this.movesMade++;
    const afterAction = this.snapshotTiles();
    let changes = this.diffTiles(before, afterAction);

    const spawned = this.spawnTile();
    if (spawned) {
      const afterSpawn = this.snapshotTiles();
      changes = changes.concat(this.diffTiles(afterAction, afterSpawn));
    }

    this.lastMerges = mergers;
    this.checkGameOver();

    return { moved: true, merged, changes, mergers };
  }

  move(direction) {
    if (this.gameOver || this.paused) return { moved: false, merges: [], changes: [] };

    const before = this.snapshotTiles();
    const oldStr = JSON.stringify(this.board);
    const merges = [];

    for (let i = 0; i < this.size; i++) {
      const line = [];
      for (let j = 0; j < this.size; j++) {
        switch (direction) {
          case 'left': line.push(this.board[i][j]); break;
          case 'right': line.push(this.board[i][this.size - 1 - j]); break;
          case 'up': line.push(this.board[j][i]); break;
          case 'down': line.push(this.board[this.size - 1 - j][i]); break;
        }
      }
      const comp = line.filter(t => t !== null).map(t => ({ ...t }));
      const res = [];
      for (let j = 0; j < comp.length; j++) {
        if (j + 1 < comp.length && comp[j].animal === comp[j + 1].animal &&
            comp[j].level === comp[j + 1].level &&
            comp[j].level < ANIMALS[comp[j].animal].levels.length - 1) {
          const m = { id: nextTileId++, animal: comp[j].animal, level: comp[j].level + 1 };
          res.push(m);
          merges.push({ animal: m.animal, fromLevel: comp[j].level, toLevel: m.level });
          j++;
        } else {
          res.push(comp[j]);
        }
      }
      while (res.length < this.size) res.push(null);
      for (let j = 0; j < this.size; j++) {
        switch (direction) {
          case 'left': this.board[i][j] = res[j]; break;
          case 'right': this.board[i][this.size - 1 - j] = res[j]; break;
          case 'up': this.board[j][i] = res[j]; break;
          case 'down': this.board[this.size - 1 - j][i] = res[j]; break;
        }
      }
    }

    const moved = oldStr !== JSON.stringify(this.board);
    if (!moved) return { moved: false, merges: [], changes: [] };

    const afterMerge = this.snapshotTiles();
    let changes = this.diffTiles(before, afterMerge);

    this.movesMade++;
    this.lastMerges = merges;
    for (const m of merges) {
      this.coins += COINS_PER_MERGE[Math.min(m.toLevel, COINS_PER_MERGE.length - 1)];
      this.score += Math.pow(2, m.toLevel + 1);
      this.totalMerges++;
      if (!this.highestTile || m.toLevel > this.highestTile.level) {
        this.highestTile = { animal: m.animal, level: m.toLevel };
      }
    }

    const spawned = this.spawnTile();
    if (spawned) {
      const afterSpawn = this.snapshotTiles();
      changes = changes.concat(this.diffTiles(afterMerge, afterSpawn));
    }

    this.checkGameOver();
    return { moved, merges, changes };
  }

  checkGameOver() {
    if (this.getEmptyCells().length > 0) {
      this.gameOver = false;
      return false;
    }
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const tile = this.board[r][c];
        if (!tile) continue;
        if (c + 1 < this.size && this.board[r][c + 1] &&
            this.board[r][c + 1].animal === tile.animal &&
            this.board[r][c + 1].level === tile.level &&
            tile.level < ANIMALS[tile.animal].levels.length - 1) {
          this.gameOver = false; return false;
        }
        if (r + 1 < this.size && this.board[r + 1][c] &&
            this.board[r + 1][c].animal === tile.animal &&
            this.board[r + 1][c].level === tile.level &&
            tile.level < ANIMALS[tile.animal].levels.length - 1) {
          this.gameOver = false; return false;
        }
      }
    }
    this.gameOver = true;
    return true;
  }

  getCompanyLevel() {
    for (let i = COMPANY_LEVELS.length - 1; i >= 0; i--) {
      if (this.totalMerges >= COMPANY_LEVELS[i].minMerges) return i;
    }
    return 0;
  }

  getState() {
    return {
      board: this.board,
      score: this.score,
      coins: this.coins,
      totalMerges: this.totalMerges,
      movesMade: this.movesMade,
      gameOver: this.gameOver,
      paused: this.paused,
      highestTile: this.highestTile,
      companyLevel: this.getCompanyLevel(),
      companyName: COMPANY_LEVELS[this.getCompanyLevel()].name
    };
  }
}
