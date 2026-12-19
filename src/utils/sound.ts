// 纯前端 Web Audio API 卡通音效引擎（无需外部音频文件，支持一键静音）

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.14,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 勾选任务发起攻击：咻—砰！ */
  playAttack() {
    this.playTone(580, 220, 0.12, 'triangle', 0.16, 0);
    this.playTone(190, 90, 0.15, 'square', 0.1, 0.07);
  }

  /** 怪兽害怕求饶：滑稽颤音 */
  playScared() {
    this.playTone(460, 390, 0.09, 'sine', 0.1, 0);
    this.playTone(430, 360, 0.09, 'sine', 0.1, 0.09);
  }

  /** 怪兽倒地灵魂出窍 + 胜利短号 */
  playSoulOut() {
    // 灵魂飘走滑音
    this.playTone(320, 880, 0.45, 'sine', 0.11, 0);
    // 欢快胜利三连音
    this.playTone(523.25, 523.25, 0.12, 'triangle', 0.14, 0.18);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.14, 0.30);
    this.playTone(783.99, 783.99, 0.25, 'triangle', 0.16, 0.42);
  }

  /** 终极一击斩杀阅读大 BOSS */
  playBossDefeat() {
    this.playTone(220, 880, 0.25, 'sawtooth', 0.12, 0);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.22, 'triangle', 0.16, 0.22 + idx * 0.11);
    });
  }

  /** 宝石换金币叮当声 */
  playCoin() {
    this.playTone(987.77, 987.77, 0.08, 'sine', 0.14, 0);
    this.playTone(1318.51, 1318.51, 0.22, 'sine', 0.15, 0.07);
  }

  /** 升级礼花琶音 */
  playLevelUp() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.16, 'triangle', 0.15, idx * 0.08);
    });
  }

  /** 普通按钮点击 */
  playClick() {
    this.playTone(640, 720, 0.05, 'sine', 0.08, 0);
  }
}

export const sound = new SoundEngine();
