
const $ = (id) => document.getElementById(id);

const screens = [
  "welcome-screen",
  "game-screen",
  "reward-screen",
  "final-screen"
];

let currentLevel = 0;
let cleanup = null;
let soundOn = false;
let audioCtx = null;

const levels = [
  {
    title: "Balloon Pop",
    icon: "🎈",
    instruction: "Pop 10 balloons! Tap them before they float away.",
    hint: "Tiny taps. Big main-character energy.",
    compliment: "You popped every balloon! But somehow your smile is still the prettiest thing in the room. Suspiciously iconic. 💗"
  },
  {
    title: "Catch My Hearts",
    icon: "💗",
    instruction: "Catch 8 falling hearts with your basket. Move your finger or mouse left and right!",
    hint: "Collect hearts. Try not to collect my entire personality.",
    compliment: "You caught all those hearts… meanwhile, mine has been missing since you showed up. Very inconvenient. ❤️"
  },
  {
    title: "Love Target",
    icon: "🎯",
    instruction: "Tap 10 floating heart targets before the timer runs out!",
    hint: "Aim carefully, superstar.",
    compliment: "Bullseye! Your aim is excellent. Your ability to look effortlessly gorgeous? Honestly, unfair. ✨"
  },
  {
    title: "Beauty Quiz",
    icon: "🧠",
    instruction: "Choose the answer that feels most correct. There are no wrong answers… just very obvious ones.",
    hint: "This quiz was reviewed by a highly biased committee.",
    compliment: "Quiz complete! Your official results: 100% adorable, 100% hilarious, and 100% impossible to forget. 🏆"
  },
  {
    title: "Find the Secret Hearts",
    icon: "🔎",
    instruction: "Find all 3 hidden hearts. Tap the tiles to reveal what's hiding underneath!",
    hint: "A little mystery, a lot of pink.",
    compliment: "You found every hidden heart! Plot twist: the real treasure is your lovely, one-of-a-kind self. 💎"
  },
  {
    title: "Unlock the Surprise",
    icon: "🎁",
    instruction: "Tap the magic gift to unlock your final surprise!",
    hint: "Go on. It has your name written all over it.",
    compliment: "You unlocked the grand surprise! And the surprise is… you are an absolute delight. The universe really showed off with you. 🎀"
  }
];


// SCREEN NAVIGATION

function showScreen(id) {
  screens.forEach(screen => {
    $(screen).classList.toggle("active", screen === id);
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}


// TOAST MESSAGE

function toast(message) {
  const t = $("toast");

  t.textContent = message;
  t.classList.add("show");

  setTimeout(() => {
    t.classList.remove("show");
  }, 1700);
}


// SOUND EFFECTS

function beep(freq = 620, duration = 0.07) {
  if (!soundOn) return;

  try {
    audioCtx = audioCtx ||
      new (window.AudioContext || window.webkitAudioContext)();

    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.frequency.value = freq;
    oscillator.type = "sine";

    gain.gain.setValueAtTime(
      0.07,
      audioCtx.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioCtx.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);

  } catch (error) {
    console.log("Sound unavailable");
  }
}


// LEVEL HEADER

function updateHeader() {
  const level = levels[currentLevel];

  $("level-title").textContent =
    `Level ${currentLevel + 1}: ${level.title}`;

  $("level-number").textContent =
    String(currentLevel + 1).padStart(2, "0");

  $("progress-fill").style.width =
    `${(currentLevel + 1) / 6 * 100}%`;

  $("instructions").textContent = level.instruction;
  $("game-hint").textContent = level.hint;
}


// START LEVEL

function startLevel() {

  if (cleanup) {
    cleanup();
    cleanup = null;
  }

  updateHeader();

  $("play-area").innerHTML = "";

  $("stat-left").textContent = "Ready?";
  $("stat-right").textContent = "Let's go!";

  showScreen("game-screen");

  const games = [
    balloons,
    catchHearts,
    targetHearts,
    quiz,
    findHearts,
    chest
  ];

  games[currentLevel]();
}


// COMPLETE LEVEL

function completeLevel() {

  if (cleanup) {
    cleanup();
    cleanup = null;
  }

  beep(880, 0.16);

  $("reward-icon").textContent =
    levels[currentLevel].icon;

  $("reward-title").textContent =
    currentLevel === 5
      ? "The grand surprise is yours!"
      : "You did it, Aashhh!";

  $("compliment").textContent =
    levels[currentLevel].compliment;

  $("next-btn").textContent =
    currentLevel === 5
      ? "See your final surprise →"
      : "Next surprise →";

  showScreen("reward-screen");
}


// NEXT LEVEL

function next() {

  if (currentLevel === 5) {
    showScreen("final-screen");
  } else {
    currentLevel++;
    startLevel();
  }
}


// LEVEL 1 — BALLOON POP

function balloons() {

  const area = $("play-area");

  let count = 0;
  let spawned = 0;
  let ended = false;

  const colors = [
    "#ff7fb5",
    "#c7a0f5",
    "#ffb4c9",
    "#ff91a7",
    "#a9b8ff"
  ];

  $("stat-left").textContent = "🎈 0 / 10 popped";
  $("stat-right").textContent = "Tap the balloons!";

  function spawn() {

    if (ended || count >= 10 || spawned >= 22) return;

    spawned++;

    const balloon = document.createElement("button");

    balloon.className = "balloon";
    balloon.setAttribute("aria-label", "Pop balloon");

    balloon.style.left = (5 + Math.random() * 85) + "%";
    balloon.style.bottom = "-70px";

    const color =
      colors[Math.floor(Math.random() * colors.length)];

    balloon.style.background = color;
    balloon.style.color = color;

    balloon.style.animationDuration =
      (3.3 + Math.random() * 1.3) + "s";

    balloon.onclick = () => {

      if (ended) return;

      count++;

      balloon.remove();

      beep(650 + count * 18);

      $("stat-left").textContent =
        `🎈 ${count} / 10 popped`;

      $("stat-right").textContent =
        count === 10 ? "Amazing!" : "Keep popping!";

      if (count >= 10) {
        ended = true;
        completeLevel();
      }
    };

    area.appendChild(balloon);

    setTimeout(() => balloon.remove(), 4900);
  }

  const timer = setInterval(spawn, 470);

  spawn();

  cleanup = () => {
    ended = true;
    clearInterval(timer);
  };
}


// LEVEL 2 — CATCH HEARTS

function catchHearts() {

  const area = $("play-area");

  let caught = 0;
  let missed = 0;
  let ended = false;

  const basket = document.createElement("div");

  basket.className = "basket";
  basket.textContent = "🧺";

  area.appendChild(basket);

  function moveBasket(x) {

    const rect = area.getBoundingClientRect();

    const position =
      (x - rect.left) / rect.width * 100;

    basket.style.left =
      Math.max(9, Math.min(91, position)) + "%";
  }

  area.onpointermove = (event) => {
    moveBasket(event.clientX);
  };

  $("stat-left").textContent = "💗 0 / 8 caught";
  $("stat-right").textContent = "Move to catch!";

  function spawnHeart() {

    if (ended) return;

    const heart = document.createElement("span");

    heart.className = "falling-heart";

    heart.textContent =
      ["💗", "💖", "💕"][
        Math.floor(Math.random() * 3)
      ];

    heart.style.left =
      (5 + Math.random() * 88) + "%";

    heart.style.top = "-35px";

    area.appendChild(heart);

    let y = -35;

    const speed = 2 + Math.random() * 1.5;

    const tick = setInterval(() => {

      if (ended) {
        clearInterval(tick);
        heart.remove();
        return;
      }

      y += speed;

      heart.style.top = y + "px";

      const hRect = heart.getBoundingClientRect();
      const bRect = basket.getBoundingClientRect();

      if (
        hRect.bottom >= bRect.top + 5 &&
        hRect.left < bRect.right &&
        hRect.right > bRect.left
      ) {

        caught++;

        heart.remove();
        clearInterval(tick);

        beep(740);

        $("stat-left").textContent =
          `💗 ${caught} / 8 caught`;

        if (caught >= 8) {
          ended = true;
          completeLevel();
        }

      } else if (y > area.clientHeight) {

        missed++;

        heart.remove();
        clearInterval(tick);

        $("stat-right").textContent =
          missed > 5
            ? "Still plenty of hearts!"
            : "Nice catch!";
      }

    }, 25);
  }

  const spawnTimer = setInterval(spawnHeart, 650);

  spawnHeart();

  cleanup = () => {
    ended = true;
    clearInterval(spawnTimer);
    area.onpointermove = null;
  };
}


// LEVEL 3 — LOVE TARGET

function targetHearts() {

  const area = $("play-area");

  let hits = 0;
  let ended = false;
  let time = 20;

  const timerDisplay = document.createElement("div");

  timerDisplay.className = "quiz-wrap";

  timerDisplay.innerHTML = `
    <div style="font-size:12px;color:#b87898;font-weight:900">
      TIME LEFT <strong id="countdown">20</strong>s
    </div>
  `;

  area.appendChild(timerDisplay);

  $("stat-left").textContent = "🎯 0 / 10 targets";
  $("stat-right").textContent = "Find the hearts!";

  function spawnTarget() {

    if (ended) return;

    const heart = document.createElement("button");

    heart.className = "heart-target";
    heart.textContent = "💖";

    heart.style.left =
      (5 + Math.random() * 82) + "%";

    heart.style.top =
      (15 + Math.random() * 65) + "%";

    heart.onclick = () => {

      if (ended) return;

      hits++;

      heart.remove();

      beep(680 + hits * 15);

      $("stat-left").textContent =
        `🎯 ${hits} / 10 targets`;

      if (hits >= 10) {
        ended = true;
        completeLevel();
      } else {
        spawnTarget();
      }
    };

    area.appendChild(heart);

    setTimeout(() => heart.remove(), 1450);
  }

  const spawnTimer = setInterval(spawnTarget, 520);

  spawnTarget();

  const clock = setInterval(() => {

    time--;

    const countdown = $("countdown");

    if (countdown) {
      countdown.textContent = time;
    }

    if (time <= 0) {

      if (hits >= 10) {
        ended = true;
        completeLevel();
      } else {
        time = 20;
        toast("Bonus time! Keep aiming!");
      }
    }

  }, 1000);

  cleanup = () => {
    ended = true;
    clearInterval(spawnTimer);
    clearInterval(clock);
  };
}


// LEVEL 4 — BEAUTY QUIZ

function quiz() {

  const area = $("play-area");

  const questions = [

    [
      "Who has the most iconic smile?",
      [
        "Aashhh, obviously 😌",
        "A random potato 🥔",
        "The moon 🌙"
      ],
      0
    ],

    [
      "Who deserves a personal fan club?",
      [
        "Aashhh's hairbrush",
        "Aashhh 💗",
        "A confused pigeon"
      ],
      1
    ],

    [
      "What's the correct number of compliments for you?",
      [
        "One",
        "A million",
        "The number is still loading…"
      ],
      2
    ]

  ];

  let questionIndex = 0;

  $("stat-left").textContent = "🧠 0 / 3 answered";
  $("stat-right").textContent = "No pressure!";

  function renderQuestion() {

    if (questionIndex >= questions.length) {
      completeLevel();
      return;
    }

    const [question, options, correct] =
      questions[questionIndex];

    area.innerHTML = `
      <div class="quiz-wrap">

        <div class="eyebrow">
          QUESTION ${questionIndex + 1} OF 3
        </div>

        <div class="quiz-question">
          ${question}
        </div>

        <div class="quiz-options">

          ${options.map((option, index) => `
            <button
              class="quiz-option"
              data-index="${index}"
            >
              ${option}
            </button>
          `).join("")}

        </div>

      </div>
    `;

    area.querySelectorAll(".quiz-option").forEach(button => {

      button.onclick = () => {

        const selected =
          Number(button.dataset.index);

        if (selected === correct) {

          beep(780);

          questionIndex++;

          $("stat-left").textContent =
            `🧠 ${questionIndex} / 3 answered`;

          if (questionIndex === 3) {
            completeLevel();
          } else {
            renderQuestion();
          }

        } else {

          beep(250);

          toast("Cute guess. Try the obvious answer 😉");
        }
      };

    });
  }

  renderQuestion();

  cleanup = () => {};
}


// LEVEL 5 — FIND SECRET HEARTS

function findHearts() {

  const area = $("play-area");

  const symbols = [
    "🌷",
    "🍓",
    "💗",
    "🧁",
    "🌸",
    "🎀",
    "💖",
    "🍬",
    "💞"
  ];

  let found = 0;

  area.innerHTML = `
    <div class="tiles-grid">

      ${symbols.map((symbol, index) => `
        <button
          class="tile"
          data-index="${index}"
          aria-label="Reveal tile"
        >
          ?
        </button>
      `).join("")}

    </div>
  `;

  area.querySelectorAll(".tile").forEach((tile, index) => {

    tile.onclick = () => {

      if (tile.classList.contains("found") || tile.disabled) {
        return;
      }

      const symbol = symbols[index];

      tile.textContent = symbol;

      const isHeart = [
        "💗",
        "💖",
        "💞"
      ].includes(symbol);

      if (isHeart) {

        tile.classList.add("found");

        found++;

        beep(800);

        $("stat-left").textContent =
          `🔎 ${found} / 3 hearts found`;

        if (found === 3) {
          completeLevel();
        }

      } else {

        beep(300);

        tile.disabled = true;
        tile.style.opacity = ".5";

        setTimeout(() => {
          tile.textContent = "✦";
        }, 650);

      }

    };

  });

  $("stat-left").textContent = "🔎 0 / 3 hearts found";
  $("stat-right").textContent = "Tap to reveal!";

  cleanup = () => {};
}


// LEVEL 6 — FINAL GIFT

function chest() {

  const area = $("play-area");

  area.innerHTML = `
    <div class="chest-area">

      <div>

        <div
          class="chest"
          role="button"
          tabindex="0"
          aria-label="Open surprise gift"
        >
          🎁
        </div>

        <div class="chest-text">
          Tap the gift to open your surprise!
        </div>

      </div>

    </div>
  `;

  const gift = area.querySelector(".chest");

  function openGift() {

    gift.onclick = null;

    gift.textContent = "💝";

    area.querySelector(".chest-text").textContent =
      "SURPRISE UNLOCKED!";

    beep(900, 0.2);

    setTimeout(completeLevel, 650);
  }

  gift.onclick = openGift;

  gift.onkeydown = (event) => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      openGift();
    }
  };

  $("stat-left").textContent = "🎁 One surprise waiting";
  $("stat-right").textContent = "For Aashhh only";

  cleanup = () => {};
}


// BUTTON EVENTS

$("start-btn").onclick = () => {

  currentLevel = 0;

  startLevel();
};

$("next-btn").onclick = next;

$("restart-level").onclick = startLevel;

$("home-btn").onclick = () => {

  if (cleanup) {
    cleanup();
    cleanup = null;
  }

  showScreen("welcome-screen");
};

$("replay-btn").onclick = () => {

  currentLevel = 0;

  startLevel();
};


// SOUND BUTTON

$("sound-toggle").onclick = () => {

  soundOn = !soundOn;

  $("sound-toggle").innerHTML = soundOn
    ? "♫ <span>Sound on</span>"
    : "♫ <span>Sound off</span>";

  beep(740);
};


// BACKGROUND SPARKLES

for (let i = 0; i < 24; i++) {

  const sparkle = document.createElement("span");

  sparkle.className = "sparkle";

  sparkle.textContent =
    i % 3 === 0 ? "✦" :
    i % 3 === 1 ? "♥" : "✧";

  sparkle.style.left =
    Math.random() * 100 + "%";

  sparkle.style.top =
    Math.random() * 100 + "%";

  sparkle.style.fontSize =
    (8 + Math.random() * 13) + "px";

  sparkle.style.animationDelay =
    Math.random() * 3 + "s";

  $("sparkle-layer").appendChild(sparkle);
}
