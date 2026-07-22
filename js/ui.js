class UIManager {
  constructor(game, containerId) {
    this.game = game;
    this.container = document.getElementById(containerId);
    this.tileElements = new Map();
    this.gap = 8;
    this.padding = 8;
    this.cellSize = 0;
    this.emojiSize = 24;
    this.nameSize = 11;
    this.toastTimeout = null;
    this.boardEl = null;
    this.tileContainer = null;
  }

  fullRender() {
    const s = this.game.getState();
    let hi = '暂无';
    if (s.highestTile) {
      const a = ANIMALS[s.highestTile.animal];
      hi = `${a.emoji} ${a.levels[s.highestTile.level].name}`;
    }
    this.container.innerHTML = `
      <div class="board-header">
        <div class="company-badge" id="company-name">${s.companyName}</div>
        <div class="stats-row">
          <div class="stat-box">
            <span>🪙</span>
            <span class="stat-value" id="coin-display">${s.coins}</span>
          </div>
          <div class="stat-box stat-highest" title="最高员工">
            <span class="stat-value" id="highest-display">${hi}</span>
          </div>
        </div>
      </div>
      <div class="board" id="board-el">
        <div class="board-grid">
          ${'<div class="cell-bg"></div>'.repeat(16)}
        </div>
        <div class="tile-container" id="tile-container"></div>
      </div>
      <div class="hint-text">← ↑ → ↓ 滑动 / 方向键</div>`;
    this.boardEl = document.getElementById('board-el');
    this.tileContainer = document.getElementById('tile-container');
    this.calcSize();
    this.tileElements.clear();
    for (let r = 0; r < this.game.size; r++) {
      for (let c = 0; c < this.game.size; c++) {
        const tile = this.game.board[r][c];
        if (tile) this.createTile(tile, r, c);
      }
    }
  }

  calcSize() {
    const w = this.boardEl.clientWidth;
    this.cellSize = (w - 2 * this.padding - (this.game.size - 1) * this.gap) / this.game.size;
    this.emojiSize = Math.max(13, Math.min(22, Math.round(this.cellSize * 0.22)));
    this.nameSize = Math.max(9, Math.min(13, Math.round(this.cellSize * 0.12)));
  }

  pos(row, col) {
    return {
      x: this.padding + col * (this.cellSize + this.gap),
      y: this.padding + row * (this.cellSize + this.gap)
    };
  }

  createTile(tile, row, col) {
    const a = ANIMALS[tile.animal];
    const name = a.levels[tile.level].name;
    const bg = TILE_COLORS[tile.animal][Math.min(tile.level, TILE_COLORS[tile.animal].length - 1)];
    const tc = tile.level >= 3 ? '#fff' : '#776E65';
    const maxed = tile.level >= a.levels.length - 1;
    const p = this.pos(row, col);

    const el = document.createElement('div');
    el.className = 'tile' + (maxed ? ' tile-max' : '');
    el.dataset.id = tile.id;
    el.style.width = this.cellSize + 'px';
    el.style.height = this.cellSize + 'px';
    el.style.transform = `translate(${p.x}px, ${p.y}px)`;

    const inner = document.createElement('div');
    inner.className = 'tile-inner';
    inner.style.backgroundColor = bg;
    inner.style.color = tc;
    inner.innerHTML = `
      <div class="tile-emoji" style="font-size:${this.emojiSize}px">${a.emoji}</div>
      <div class="tile-name" style="font-size:${this.nameSize}px">${name}</div>`;
    el.appendChild(inner);

    this.tileContainer.appendChild(el);
    this.tileElements.set(tile.id, el);
    return el;
  }

  applyChanges(changes) {
    if (!changes || changes.length === 0) return;
    for (const c of changes) {
      switch (c.type) {
        case 'move': {
          const el = this.tileElements.get(c.id);
          if (el) {
            const p = this.pos(c.toR, c.toC);
            el.style.transform = `translate(${p.x}px, ${p.y}px)`;
          }
          break;
        }
        case 'remove': {
          const el = this.tileElements.get(c.id);
          if (el) {
            el.classList.add('tile-removing');
            setTimeout(() => { el.remove(); this.tileElements.delete(c.id); }, 180);
          }
          break;
        }
        case 'add': {
          const spawned = c.tile.level === 0;
          const el = this.createTile(c.tile, c.r, c.c);
          if (spawned) {
            el.classList.add('tile-appearing');
            setTimeout(() => el.classList.remove('tile-appearing'), 250);
          } else {
            el.classList.add('tile-merging');
            setTimeout(() => el.classList.remove('tile-merging'), 300);
          }
          break;
        }
      }
    }
  }

  updateStats() {
    const s = this.game.getState();
    const cn = document.getElementById('company-name');
    if (cn) cn.textContent = s.companyName;
    const cd = document.getElementById('coin-display');
    if (cd) cd.textContent = s.coins;
    const hd = document.getElementById('highest-display');
    if (hd) {
      hd.textContent = s.highestTile
        ? `${ANIMALS[s.highestTile.animal].emoji} ${ANIMALS[s.highestTile.animal].levels[s.highestTile.level].name}`
        : '暂无';
    }
  }

  showToast(html, duration = 2000) {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = html;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('toast-show'));
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      el.classList.remove('toast-show');
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  showCompanyUpgrade(newLevel) {
    const name = COMPANY_LEVELS[newLevel].name;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal company-upgrade-modal">
        <div class="modal-title">🏢 公司升级！</div>
        <div class="company-upgrade-name">${name}</div>
        <div class="modal-btn" id="upgrade-continue-btn">继续</div>
      </div>`;
    this.game.paused = true;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-show'));
    document.getElementById('upgrade-continue-btn').onclick = () => {
      overlay.remove();
      this.game.paused = false;
    };
  }

  showEvent(event, onChoice) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const choices = event.choices.map((c, i) =>
      `<div class="modal-btn choice-btn" data-idx="${i}">${c.text}</div>`
    ).join('');
    overlay.innerHTML = `
      <div class="modal event-modal">
        <div class="modal-event-icon">📢</div>
        <div class="modal-title">${event.title}</div>
        <div class="modal-desc">${event.desc}</div>
        <div class="modal-choices">${choices}</div>
      </div>`;
    this.game.paused = true;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-show'));
    overlay.querySelectorAll('.choice-btn').forEach(btn => {
      btn.onclick = () => {
        const idx = +btn.dataset.idx;
        const choice = event.choices[idx];
        onChoice(idx);
        overlay.remove();
        this.game.paused = false;
        if (choice.result) this.showToast(choice.result, 2500);
      };
    });
  }

  showGameOver() {
    const s = this.game.getState();
    const failure = GAME_OVER_FAILURES[Math.floor(Math.random() * GAME_OVER_FAILURES.length)];
    let hi = '暂无';
    if (s.highestTile) {
      const a = ANIMALS[s.highestTile.animal];
      hi = `${a.emoji} ${a.levels[s.highestTile.level].name}`;
    }
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal gameover-modal">
        <div class="gameover-icon">💼</div>
        <div class="gameover-title">公司倒闭了！</div>
        <div class="gameover-company">${s.companyName}</div>
        <div class="gameover-stats">
          <div class="gameover-stat"><span class="gstat-label">经营天数</span><span class="gstat-value">${s.movesMade} 天</span></div>
          <div class="gameover-stat"><span class="gstat-label">最高职位</span><span class="gstat-value">${hi}</span></div>
          <div class="gameover-stat"><span class="gstat-label">合成次数</span><span class="gstat-value">${s.totalMerges}</span></div>
          <div class="gameover-stat"><span class="gstat-label">剩余金币</span><span class="gstat-value">${s.coins}</span></div>
        </div>
        <div class="gameover-failure">${failure}</div>
        <div class="modal-btn restart-btn">🔄 重新创业</div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-show'));
    overlay.querySelector('.restart-btn').onclick = () => {
      overlay.remove();
      this.game.init();
      this.fullRender();
    };
  }

  shakeBoard() {
    if (!this.boardEl) return;
    this.boardEl.classList.add('board-shake');
    setTimeout(() => this.boardEl.classList.remove('board-shake'), 200);
  }

  setDragging(v) {
    if (!this.boardEl) return;
    this.boardEl.classList.toggle('board-dragging', v);
  }
}
