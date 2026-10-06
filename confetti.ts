import confetti from "canvas-confetti";

export function triggerStreakExplosion() {
  // Fire multi-stage particle explosion for 2-day streak
  const count = 200;
  const defaults = {
    origin: { y: 0.6 }
  };

  function fire(particleRatio: number, opts: confetti.Options) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio)
    });
  }

  fire(0.25, {
    spread: 26,
    startVelocity: 55,
    colors: ["#00f3ff", "#ff007f", "#39ff14"]
  });

  fire(0.2, {
    spread: 60,
    colors: ["#00f3ff", "#ffffff", "#7000ff"]
  });

  fire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    colors: ["#ff007f", "#ffee00", "#00f3ff"]
  });

  fire(0.1, {
    spread: 120,
    startVelocity: 45,
  });
}

export function triggerCorrectAnswerSparkles() {
  confetti({
    particleCount: 40,
    spread: 70,
    origin: { y: 0.7 },
    colors: ["#39ff14", "#00f3ff", "#ffffff"]
  });
}
