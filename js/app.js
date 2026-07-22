let game, ui;

function init() {
  game = new Game();
  ui = new UIManager(game, 'game-container');
  ui.fullRender();
  setupInput();
}

function handleMove(direction) {
  if (!game || game.gameOver || game.paused) return;

  const result = game.move(direction);
  if (!result.moved) {
    ui.shakeBoard();
    return;
  }

  ui.applyChanges(result.changes);
  ui.updateStats();

    if (result.merges.length > 0) {
      const last = result.merges[result.merges.length - 1];
      const animal = ANIMALS[last.animal];
      const name = animal.levels[last.toLevel].name;
      ui.showToast(`${animal.emoji} ${name}`, 1800);

      const funny = FUNNY_TEXTS[`${last.animal}_${last.toLevel}`];
      if (funny) setTimeout(() => ui.showToast(`💬 ${funny}`, 2800), 600);

      game.lastCompanyLevel = game.getCompanyLevel();

      if (game.totalMerges >= game.eventNextTrigger && !game.paused) {
      game.resetEventTimer();
      setTimeout(() => triggerRandomEvent(), 400);
    }
  }

  if (game.gameOver) {
    setTimeout(() => ui.showGameOver(), 600);
  }
}

function triggerRandomEvent() {
  game.eventsTriggered++;
  const evt = GAME_EVENTS[Math.floor(Math.random() * GAME_EVENTS.length)];
  const bonus = game.eventsTriggered >= 5 ? 2 : 1;
  ui.showEvent(evt, (idx) => {
    const choice = evt.choices[idx];
    game.coins += choice.coins * bonus;
    ui.updateStats();
  });
}

function setupInput() {
  document.addEventListener('keydown', (e) => {
    const map = {
      ArrowUp: 'up', ArrowDown: 'down',
      ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right'
    };
    const dir = map[e.key];
    if (dir) { e.preventDefault(); handleMove(dir); }
    if (e.key === 'r' || e.key === 'R') {
      game.init();
      ui.fullRender();
    }
  });

  let touchSX = 0, touchSY = 0;
  document.addEventListener('touchstart', (e) => {
    touchSX = e.touches[0].clientX;
    touchSY = e.touches[0].clientY;
    ui.setDragging(true);
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    ui.setDragging(false);
    const dx = e.changedTouches[0].clientX - touchSX;
    const dy = e.changedTouches[0].clientY - touchSY;
    const absX = Math.abs(dx), absY = Math.abs(dy);
    if (Math.max(absX, absY) < 30) return;
    if (absX > absY) handleMove(dx > 0 ? 'right' : 'left');
    else handleMove(dy > 0 ? 'down' : 'up');
  }, { passive: true });

  let msX = 0, msY = 0, md = false;
  document.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || e.target.closest('.modal')) return;
    md = true; msX = e.clientX; msY = e.clientY;
    ui.setDragging(true);
  });

  document.addEventListener('mouseup', (e) => {
    if (!md) return;
    md = false; ui.setDragging(false);
    if (e.target.closest('.modal')) return;
    const dx = e.clientX - msX, dy = e.clientY - msY;
    const absX = Math.abs(dx), absY = Math.abs(dy);
    if (Math.max(absX, absY) < 30) return;
    if (absX > absY) handleMove(dx > 0 ? 'right' : 'left');
    else handleMove(dy > 0 ? 'down' : 'up');
  });
}

document.addEventListener('DOMContentLoaded', init);
