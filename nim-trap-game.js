class NimTrapGame {
  constructor({ initialCount = 7, maxTake = 2, botDelayMs = 600, onUpdate } = {}) {
    const step = maxTake + 1;
    // Khóa cứng điều kiện đầu vào để bot không bao giờ rơi vào thế thua
    if ((initialCount - 1) % step !== 0 || initialCount < step + 1) {
      throw new Error(
        `initialCount phải có dạng ${step}k + 1 (ví dụ: ${step + 1}, ${step * 2 + 1}, ${step * 3 + 1}...)`
      );
    }

    this.initialCount = initialCount;
    this.maxTake = maxTake;
    this.botDelayMs = botDelayMs;
    this.onUpdate = onUpdate || (() => {});
    this.botTimer = null;

    this.reset();
  }

  reset() {
    if (this.botTimer) {
      clearTimeout(this.botTimer);
      this.botTimer = null;
    }

    this.remaining = this.initialCount;
    this.turn = 'PLAYER'; // Luôn khóa cứng người chơi đi trước
    this.winner = null;
    this.lastMove = null;
    this._emit();
  }

  playerMove(count) {
    // Chặn spam click khi đang tới lượt bot hoặc ván đã kết thúc
    if (this.turn !== 'PLAYER') return false;
    if (!Number.isInteger(count) || count < 1 || count > this.maxTake || count > this.remaining) {
      return false;
    }

    this.remaining -= count;
    this.lastMove = { by: 'PLAYER', took: count };

    if (this.remaining === 0) {
      this.turn = 'GAME_OVER';
      this.winner = 'BOT';
      this._emit();
      return true;
    }

    this.turn = 'BOT';
    this._emit();

    this.botTimer = setTimeout(() => {
      this.botTimer = null;
      this._botMove();
    }, this.botDelayMs);

    return true;
  }

  _botMove() {
    if (this.turn !== 'BOT' || this.remaining <= 0) return;

    const step = this.maxTake + 1;
    const optimalTake = (this.remaining - 1) % step;
    const take = optimalTake === 0 ? 1 : optimalTake;

    this.remaining -= take;
    this.lastMove = { by: 'BOT', took: take };

    if (this.remaining === 0) {
      this.turn = 'GAME_OVER';
      this.winner = 'PLAYER';
    } else {
      this.turn = 'PLAYER';
    }

    this._emit();
  }

  _emit() {
    this.onUpdate({
      remaining: this.remaining,
      turn: this.turn,
      winner: this.winner,
      lastMove: this.lastMove,
      canTake: (n) =>
        this.turn === 'PLAYER' &&
        Number.isInteger(n) &&
        n >= 1 &&
        n <= this.maxTake &&
        n <= this.remaining,
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NimTrapGame };
}
