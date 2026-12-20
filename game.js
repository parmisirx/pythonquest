document.addEventListener("DOMContentLoaded", function () {

  // =====================================
  // 1. ELEMENTS
  // =====================================

  function get(id) {
    return document.getElementById(id);
  }

  var introScreen = get("intro-screen");
  var gameScreen = get("game-screen");
  var startButton = get("start-button");
  var nameInput = get("player-name-input");

  var player = get("player");
  var playerNameDisplay = get("player-display-name");

  var currentChapter = 0;
  var playerName = "ماجراجو";
  var xp = 0;
  var coins = 0;
  var completed = [];
  var inventory = [];
  var playerPosition = 15;

  var SAVE_KEY = "pythonQuestWorldSave";

  // =====================================
  // 2. CHAPTERS
  // =====================================

  var chapters = [
    {
      title: "روستای فراموش‌شده",
      icon: "🏡",
      scene: "village",
      decor: "🏚️　🌳　🏡　🌲",
      lesson: "متغیرها و دستور print",
      description: "اولین قدم برای یادگیری جادوی پایتون.",
      task: "یک دستور print بنویس.",
      example: 'print("Hello, world!")',
      hint: "از print و علامت نقل‌قول استفاده کن.",
      rewardXP: 100,
      rewardCoins: 20,
      crystal: "قطعه اول کریستال",
      check: function (code) {
        return /print\s*\(\s*(['"]).+?\1\s*\)/.test(code);
      }
    },
    {
      title: "جنگل افسون‌شده",
      icon: "🌲",
      scene: "forest",
      decor: "🌳　🍄　🌲　🌿　🦋",
      lesson: "شرط‌ها: if و else",
      description: "در جنگل باید تصمیم‌گیری با پایتون را یاد بگیری.",
      task: "یک شرط if بنویس.",
      example: "energy = 10\nif energy > 0:\n    print('Magic!')",
      hint: "دستور if را با یک شرط و علامت : بنویس.",
      rewardXP: 150,
      rewardCoins: 30,
      crystal: "قطعه دوم کریستال",
      check: function (code) {
        return /\bif\b[\s\S]*:/.test(code);
      }
    },
    {
      title: "کوهستان یخی",
      icon: "🏔️",
      scene: "mountain",
      decor: "❄️　🏔️　🌨️　⛄　❄️",
      lesson: "حلقه‌های تکرار",
      description: "برای عبور از کوهستان باید حلقه‌ها را یاد بگیری.",
      task: "یک حلقه for با range بنویس.",
      example: "for i in range(5):\n    print(i)",
      hint: "از for و in range استفاده کن.",
      rewardXP: 200,
      rewardCoins: 40,
      crystal: "قطعه سوم کریستال",
      check: function (code) {
        return /\bfor\b[\s\S]*\bin\s+range\s*\(/.test(code);
      }
    },
    {
      title: "قلمرو طلسم‌ها",
      icon: "🏰",
      scene: "kingdom",
      decor: "🏰　✨　🕯️　🔮　🏰",
      lesson: "توابع در پایتون",
      description: "حالا وقت ساختن جادوهای مخصوص خودت است.",
      task: "یک تابع با def تعریف کن.",
      example: "def magic_spell():\n    print('Magic!')",
      hint: "برای تعریف تابع از def استفاده کن.",
      rewardXP: 250,
      rewardCoins: 50,
      crystal: "قطعه چهارم کریستال",
      check: function (code) {
        return /\bdef\s+[a-zA-Z_]\w*\s*\(/.test(code);
      }
    },
    {
      title: "قلعه کریستال",
      icon: "💎",
      scene: "castle",
      decor: "💎　🏰　✨　🔮　💎",
      lesson: "لیست‌ها و دیکشنری‌ها",
      description: "آخرین مرحله برای بازسازی کریستال جادویی.",
      task: "یک لیست یا دیکشنری بساز.",
      example: "spells = ['fire', 'ice', 'wind']",
      hint: "برای لیست از [ ] استفاده کن.",
      rewardXP: 300,
      rewardCoins: 60,
      crystal: "قطعه پنجم کریستال",
      check: function (code) {
        return /\[[^\]]*\]|\{[^}]*:[^}]*\}/.test(code);
      }
    }
  ];

  // =====================================
  // 3. SAVE AND LOAD
  // =====================================

  function saveGame() {
    var data = {
      playerName: playerName,
      currentChapter: currentChapter,
      xp: xp,
      coins: coins,
      completed: completed,
      inventory: inventory,
      playerPosition: playerPosition
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (error) {
      console.log("ذخیره بازی انجام نشد.");
    }
  }

  function loadGame() {
    try {
      var saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        var data = JSON.parse(saved);

        playerName = data.playerName || "ماجراجو";
        currentChapter = Number(data.currentChapter) || 0;
        xp = Number(data.xp) || 0;
        coins = Number(data.coins) || 0;

        completed = Array.isArray(data.completed)
          ? data.completed
          : [];

        inventory = Array.isArray(data.inventory)
          ? data.inventory
          : [];

        playerPosition = Number(data.playerPosition) || 15;

        if (currentChapter < 0 || currentChapter > 4) {
          currentChapter = 0;
        }
      } else {
        playerName =
          localStorage.getItem("pythonQuestPlayerName") || "ماجراجو";
      }
    } catch (error) {
      console.log("اطلاعات ذخیره‌شده خوانده نشد.");
    }
  }

  // =====================================
  // 4. NOTIFICATION
  // =====================================

  function notify(message) {
    var box = get("notification");

    if (!box) return;

    box.textContent = message;
    box.classList.add("show");

    setTimeout(function () {
      box.classList.remove("show");
    }, 2500);
  }

  // =====================================
  // 5. UPDATE INFORMATION
  // =====================================

  function updateInfo() {
    if (get("xp")) get("xp").textContent = xp;
    if (get("coins")) get("coins").textContent = coins;

    if (playerNameDisplay) {
      playerNameDisplay.textContent = playerName;
    }

    var percentage = (completed.length / 5) * 100;

    if (get("progress-bar")) {
      get("progress-bar").style.width = percentage + "%";
    }

    if (get("progress-text")) {
      get("progress-text").textContent =
        completed.length + " از ۵ مأموریت";
    }

    for (var i = 0; i < 5; i++) {
      var button = get("chapter-" + (i + 1));

      if (!button) continue;

      button.classList.remove("locked");
      button.classList.remove("completed");
      button.classList.remove("active");

      if (i > 0 && completed.indexOf(i - 1) === -1) {
        button.classList.add("locked");
      }

      if (completed.indexOf(i) !== -1) {
        button.classList.add("completed");
      }

      if (i === currentChapter) {
        button.classList.add("active");
      }
    }
  }

  // =====================================
  // 6. POPUPS
  // =====================================

  function closePopups() {
    var ids = [
      "dialogue-box",
      "mission-box",
      "editor-box",
      "map-box",
      "inventory-box",
      "spellbook-box",
      "success-box"
    ];

    ids.forEach(function (id) {
      var box = get(id);
      if (box) box.classList.add("hidden");
    });
  }

  function openPopup(id) {
    closePopups();

    var box = get(id);

    if (box) {
      box.classList.remove("hidden");
    }
  }

  // =====================================
  // 7. CHAPTER ACCESS
  // =====================================

  function isUnlocked(index) {
    return index === 0 || completed.indexOf(index - 1) !== -1;
  }

  // =====================================
  // 8. ENTER CHAPTER
  // =====================================

  function enterChapter(index) {
    if (index < 0 || index >= 5) return;

    if (!isUnlocked(index)) {
      notify("🔒 ابتدا مرحله قبلی را کامل کن!");
      return;
    }

    currentChapter = index;

    var chapter = chapters[index];

    if (get("world-title")) {
      get("world-title").textContent = chapter.title;
    }

    if (get("world-scene")) {
      get("world-scene").className =
        "world-scene " + chapter.scene;
    }

    if (get("scene-decor")) {
      get("scene-decor").textContent = chapter.decor;
    }

    if (get("world-message")) {
      get("world-message").textContent =
        "الدین: به " + chapter.title +
        " خوش آمدی، " + playerName + "!";
    }

    updateInfo();
    saveGame();
  }

  // =====================================
  // 9. START GAME
  // =====================================

  function startGame() {
    playerName = nameInput.value.trim();
    if (playerName === "") {
      playerName = "ماجراجو";
    }

    if (playerName.length > 25) {
      playerName = playerName.substring(0, 25);
    }

    if (!introScreen || !gameScreen) {
      alert("بخش شروع یا صفحه بازی پیدا نشد!");
      return;
    }

    introScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    if (playerNameDisplay) {
      playerNameDisplay.textContent = playerName;
    }

    try {
      localStorage.setItem("pythonQuestPlayerName", playerName);
    } catch (error) {}

    enterChapter(currentChapter);
    updateInfo();
    saveGame();
    showDialogue();

    notify("✨ ماجراجویی آغاز شد!");
  }

  if (startButton) {
    startButton.addEventListener("click", startGame);
  }

  if (nameInput) {
    nameInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        startGame();
      }
    });
  }

  // =====================================
  // 10. DIALOGUE
  // =====================================

  function showDialogue() {
    var messages = [
      "سلام " + playerName + "! من الدین هستم. پنج قطعه کریستال جادویی در الریا گم شده‌اند. برای پیدا کردنشان باید پایتون را یاد بگیری!",
      "به جنگل افسون‌شده خوش آمدی! حالا باید تصمیم‌گیری با شرط‌ها را یاد بگیری.",
      "به کوهستان یخی رسیدی! حلقه‌های تکرار به تو کمک می‌کنند.",
      "در قلمرو طلسم‌ها می‌توانی جادوهای مخصوص خودت را بسازی.",
      "این آخرین مرحله است! با دانش پایتون کریستال را بازسازی کن."
    ];

    if (get("dialogue-text")) {
      get("dialogue-text").textContent = messages[currentChapter];
    }

    openPopup("dialogue-box");
  }

  if (get("mentor-button")) {
    get("mentor-button").addEventListener("click", showDialogue);
  }

  if (get("dialogue-close")) {
    get("dialogue-close").addEventListener("click", closePopups);
  }

  // =====================================
  // 11. MISSION
  // =====================================

  function showMission() {
    var chapter = chapters[currentChapter];

    get("mission-icon").textContent = chapter.icon;
    get("mission-title").textContent = chapter.title;
    get("mission-description").textContent = chapter.description;
    get("mission-lesson").textContent = chapter.lesson;
    get("mission-task").textContent = chapter.task;

    openPopup("mission-box");
  }

  if (get("editor-button")) {
    get("editor-button").addEventListener("click", showMission);
  }

  if (get("mission-close")) {
    get("mission-close").addEventListener("click", closePopups);
  }

  if (get("mission-start")) {
    get("mission-start").addEventListener("click", function () {
      var chapter = chapters[currentChapter];

      get("editor-title").textContent = chapter.lesson;
      get("editor-description").textContent = chapter.task;
      get("example-code").textContent = chapter.example;

      get("code-input").value = "";
      get("hint-message").textContent = "";
      get("code-result").textContent = "";

      openPopup("editor-box");
    });
  }

  // =====================================
  // 12. HINT
  // =====================================

  if (get("hint-button")) {
    get("hint-button").addEventListener("click", function () {
      get("hint-message").textContent =
        "💡 " + chapters[currentChapter].hint;
    });
  }

  // =====================================
  // 13. CHECK CODE
  // =====================================

  if (get("run-button")) {
    get("run-button").addEventListener("click", function () {
      var code = get("code-input").value.trim();
      var result = get("code-result");

      if (code === "") {
        result.textContent = "اول کدت را بنویس!";
        result.className = "error";
        return;
      }

      if (chapters[currentChapter].check(code)) {
        result.textContent =
          "✨ آفرین! کدت از نظر الگوی آموزشی درست است.";
        result.className = "success";

        setTimeout(completeChapter, 800);
      } else {
        result.textContent =
          "هنوز درست نیست! دوباره امتحان کن یا راهنمایی بگیر.";
        result.className = "error";
      }
    });
  }
  // =====================================
  // 14. COMPLETE CHAPTER
  // =====================================

  function completeChapter() {
    var chapter = chapters[currentChapter];

    if (completed.indexOf(currentChapter) !== -1) {
      closePopups();
      notify("این مرحله را قبلاً کامل کرده‌ای!");
      return;
    }

    completed.push(currentChapter);

    xp += chapter.rewardXP;
    coins += chapter.rewardCoins;
    inventory.push(chapter.crystal);

    get("success-message").textContent =
      "آفرین " + playerName +
      "! مرحله " + chapter.title + " را کامل کردی.";

    get("success-reward").textContent =
      "⭐ " + chapter.rewardXP + " XP و 🪙 " +
      chapter.rewardCoins + " سکه دریافت کردی.";

    updateInfo();
    saveGame();
    openPopup("success-box");
  }

  if (get("success-continue")) {
    get("success-continue").addEventListener("click", function () {
      closePopups();

      if (completed.length === 5) {
        notify("🏆 تمام مراحل بازی را کامل کردی!");
        return;
      }

      if (currentChapter < 4) {
        enterChapter(currentChapter + 1);
        showDialogue();
      }
    });
  }

  // =====================================
  // 15. MAP
  // =====================================

  function showMap() {
    var container = get("map-regions");
    container.innerHTML = "";

    chapters.forEach(function (chapter, index) {
      var button = document.createElement("button");

      button.textContent = chapter.icon + " " + chapter.title;

      if (!isUnlocked(index)) {
        button.disabled = true;
        button.textContent += " 🔒";
      }

      if (completed.indexOf(index) !== -1) {
        button.textContent += " ✓";
      }

      button.addEventListener("click", function () {
        enterChapter(index);
        closePopups();
      });

      container.appendChild(button);
    });

    openPopup("map-box");
  }

  if (get("map-button")) {
    get("map-button").addEventListener("click", showMap);
  }

  if (get("map-close")) {
    get("map-close").addEventListener("click", closePopups);
  }

  // =====================================
  // 16. INVENTORY
  // =====================================

  function showInventory() {
    var container = get("inventory-items");
    container.innerHTML = "";

    if (inventory.length === 0) {
      container.textContent = "کوله‌پشتی تو هنوز خالی است.";
    } else {
      inventory.forEach(function (item) {
        var p = document.createElement("p");
        p.textContent = "💎 " + item;
        container.appendChild(p);
      });
    }

    openPopup("inventory-box");
  }

  if (get("inventory-button")) {
    get("inventory-button").addEventListener("click", showInventory);
  }

  if (get("inventory-close")) {
    get("inventory-close").addEventListener("click", closePopups);
  }

  // =====================================
  // 17. SPELLBOOK
  // =====================================

  function showSpellbook() {
    var container = get("spellbook-content");
    container.innerHTML = "";

    chapters.forEach(function (chapter, index) {
      var section = document.createElement("div");

      var heading = document.createElement("h3");
      heading.textContent = chapter.icon + " " + chapter.lesson;

      var paragraph = document.createElement("p");

      if (isUnlocked(index)) {
        paragraph.textContent = chapter.example;
      } else {
        paragraph.textContent = "این درس هنوز قفل است.";
      }

      section.appendChild(heading);
      section.appendChild(paragraph);
      container.appendChild(section);
    });

    openPopup("spellbook-box");
  }

  if (get("spellbook-button")) {
    get("spellbook-button").addEventListener("click", showSpellbook);
  }

  if (get("spellbook-close")) {
    get("spellbook-close").addEventListener("click", closePopups);
  }

  // =====================================
  // 18. CHAPTER BUTTONS
  // =====================================

  for (var i = 0; i < 5; i++) {
    (function (index) {
      var button = get("chapter-" + (index + 1));
      if (button) {
        button.addEventListener("click", function () {
          if (!isUnlocked(index)) {
            notify("🔒 ابتدا مرحله قبلی را کامل کن!");
            return;
          }

          enterChapter(index);
          showMission();
        });
      }
    })(i);
  }

  // =====================================
  // 19. PLAYER MOVEMENT
  // =====================================

  function movePlayer(direction) {
    if (!player) return;

    if (direction === "left") {
      playerPosition = Math.max(0, playerPosition - 5);
    }

    if (direction === "right") {
      playerPosition = Math.min(85, playerPosition + 5);
    }

    player.style.right = playerPosition + "%";
    saveGame();
  }

  var movementButtons = document.querySelectorAll("[data-move]");

  movementButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      movePlayer(button.getAttribute("data-move"));
    });
  });

  document.addEventListener("keydown", function (event) {
    if (!gameScreen || gameScreen.classList.contains("hidden")) {
      return;
    }

    if (
      event.target.tagName === "INPUT" ||
      event.target.tagName === "TEXTAREA"
    ) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "a") {
      movePlayer("left");
    }

    if (event.key === "ArrowRight" || event.key === "d") {
      movePlayer("right");
    }
  });

  // =====================================
  // 20. INITIALIZE
  // =====================================

  loadGame();

  if (nameInput) {
    nameInput.value = playerName;
  }

  if (player) {
    player.style.right = playerPosition + "%";
  }

  updateInfo();

  console.log("Python Quest is ready!");

});
