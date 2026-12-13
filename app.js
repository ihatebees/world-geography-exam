const homeView = document.getElementById("homeView");
const appView = document.getElementById("appView");

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function showHome() {
  appView.innerHTML = "";
  appView.hidden = true;
  homeView.hidden = false;
  homeView.querySelector("[data-action]").focus();
}

function showPanel(title, content) {
  homeView.hidden = true;
  appView.hidden = false;
  appView.innerHTML = `
    <section class="panel">
      <div class="panel-header">
        <h2>${title}</h2>
        <button class="back-button" type="button" id="backButton">Home</button>
      </div>
      ${content}
    </section>
  `;
  document.getElementById("backButton").addEventListener("click", showHome);
  appView.querySelector("h2").setAttribute("tabindex", "-1");
  appView.querySelector("h2").focus();
}

function runQuiz(examMode = false) {
  let pool = shuffle(examMode
    ? Array.from({ length: 70 }, (_, index) => questions[index % questions.length])
    : questions);
  let index = 0;
  let score = 0;

  function renderQuestion() {
    if (index >= pool.length) {
      showPanel(examMode ? "Exam Results" : "Practice Results", `
        <div class="result">
          <div class="score">${score}/${pool.length}</div>
          <p>${Math.round((score / pool.length) * 100)}% correct</p>
          <button class="action-button" type="button" id="againButton">${examMode ? "Retake Exam" : "Try Again"}</button>
        </div>
      `);
      document.getElementById("againButton").addEventListener("click", () => runQuiz(examMode));
      return;
    }

    const item = pool[index];
    let answerMarkup = "";

    if (item.type === "mc") {
      answerMarkup = `<div class="options">${shuffle(item.options).map(option =>
        `<button class="option" type="button" data-answer="${option}">${option}</button>`
      ).join("")}</div>`;
    } else {
      answerMarkup = `
        <label class="sr-only" for="fillAnswer">Answer</label>
        <input class="fill-answer" id="fillAnswer" type="text" autocomplete="off" aria-describedby="feedback">
        <button class="action-button" type="button" id="submitAnswer">Submit Answer</button>
      `;
    }

    showPanel(examMode ? "70 Question Exam" : "Practice Quiz", `
      <span class="question-number">Question ${index + 1} of ${pool.length}</span>
      <p class="question-text">${item.question}</p>
      ${answerMarkup}
      <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
      <button class="action-button" type="button" id="nextButton" hidden>Next Question</button>
    `);

    let answered = false;
    function finishAnswer(correct) {
      if (answered) return;
      answered = true;
      if (correct) score++;
      const feedback = document.getElementById("feedback");
      feedback.textContent = correct ? "Correct!" : `The answer is: ${item.answer}`;
      feedback.className = `feedback ${correct ? "correct" : "incorrect"}`;
      document.getElementById("nextButton").hidden = false;
    }

    if (item.type === "mc") {
      document.querySelectorAll(".option").forEach(button => {
        button.addEventListener("click", () => {
          const correct = button.dataset.answer === item.answer;
          button.classList.add(correct ? "correct" : "incorrect");
          document.querySelectorAll(".option").forEach(option => {
            if (option.dataset.answer === item.answer) option.classList.add("correct");
            option.disabled = true;
          });
          finishAnswer(correct);
        });
      });
    } else {
      const input = document.getElementById("fillAnswer");
      const submit = document.getElementById("submitAnswer");
      const submitAnswer = () => {
        if (!input.value.trim()) return;
        const correct = input.value.trim().toLowerCase() === String(item.answer).toLowerCase();
        input.disabled = true;
        submit.disabled = true;
        finishAnswer(correct);
      };
      submit.addEventListener("click", submitAnswer);
      input.addEventListener("keydown", event => {
        if (event.key === "Enter") submitAnswer();
      });
    }

    document.getElementById("nextButton").addEventListener("click", () => {
      index++;
      renderQuestion();
    });
  }

  renderQuestion();
}

function runFlashcards() {
  let index = 0;
  let showingDefinition = false;

  function renderCard() {
    const card = flashcards[index];
    showPanel("Flashcards", `
      <div class="question-number">Card ${index + 1} of ${flashcards.length}</div>
      <button class="flashcard" type="button" id="flashcard" aria-pressed="${showingDefinition}" aria-label="${showingDefinition ? "Showing definition. Reveal term" : "Showing term. Reveal definition"}">
        ${showingDefinition ? card.definition : card.term}
      </button>
      <div class="flashcard-controls">
        <button class="back-button" type="button" id="previousCard">Previous</button>
        <button class="action-button" type="button" id="nextCard">Next</button>
      </div>
    `);

    appView.querySelector("#flashcard").addEventListener("click", () => {
      showingDefinition = !showingDefinition;
      renderCard();
    });
    appView.querySelector("#previousCard").addEventListener("click", () => {
      index = (index - 1 + flashcards.length) % flashcards.length;
      showingDefinition = false;
      renderCard();
    });
    appView.querySelector("#nextCard").addEventListener("click", () => {
      index = (index + 1) % flashcards.length;
      showingDefinition = false;
      renderCard();
    });
  }

  renderCard();
}

function showStudyGuide() {
  showPanel("Study Guide", `
    <article class="study-section">
      <h3>Climate and Latitude</h3>
      <p>Low latitudes near the Equator generally receive the most direct sunlight and are warmer. Latitude affects climate zones, while elevation, distance from water, and ocean currents also influence temperature and precipitation.</p>
    </article>
    <article class="study-section">
      <h3>Population and Migration</h3>
      <p>Push factors encourage people to leave an area, while pull factors attract them to another area. Migrants may send remittances back to their families and home communities.</p>
    </article>
    <article class="study-section">
      <h3>Colonialism and Development</h3>
      <p>The Berlin Conference was one event through which European powers divided control of African territory. Colonial borders and resource extraction had lasting effects on political stability and economic development.</p>
    </article>
    <article class="study-section">
      <h3>HDI and Standard of Living</h3>
      <p>The Human Development Index combines indicators related to health, education, and standard of living. It provides a broader view of development than wealth alone.</p>
    </article>
  `);
}

function runMapPractice() {
  const mapQuestions = [
    { prompt: "Which continent contains the Sahara Desert?", options: ["Africa", "Europe", "South America", "Australia"], answer: "Africa" },
    { prompt: "The Amazon rainforest is primarily located in:", options: ["North America", "South America", "Asia", "Europe"], answer: "South America" },
    { prompt: "Which region contains Panama?", options: ["Central America", "North America", "Southern Africa", "Caribbean Europe"], answer: "Central America" },
    { prompt: "The United States is located in:", options: ["South America", "Central America", "North America", "Africa"], answer: "North America" }
  ];
  let index = 0;
  let score = 0;

  function renderMapQuestion() {
    if (index >= mapQuestions.length) {
      showPanel("Map Practice Results", `
        <div class="result">
          <div class="score">${score}/${mapQuestions.length}</div>
          <p>${Math.round((score / mapQuestions.length) * 100)}% correct</p>
          <button class="action-button" type="button" id="againMaps">Practice Again</button>
        </div>
      `);
      document.getElementById("againMaps").addEventListener("click", runMapPractice);
      return;
    }

    const item = mapQuestions[index];
    showPanel("Map Practice", `
      <span class="question-number">Map question ${index + 1} of ${mapQuestions.length}</span>
      <p class="question-text">${item.prompt}</p>
      <div class="map-grid">
        ${shuffle(item.options).map(option =>
          `<button class="map-button" type="button" data-answer="${option}">${option}</button>`
        ).join("")}
      </div>
      <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
      <button class="action-button" type="button" id="nextMap" hidden>Next Question</button>
    `);

    let answered = false;
    document.querySelectorAll(".map-button").forEach(button => {
      button.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const correct = button.dataset.answer === item.answer;
        if (correct) score++;
        button.classList.add(correct ? "correct" : "incorrect");
        document.querySelectorAll(".map-button").forEach(option => {
          if (option.dataset.answer === item.answer) option.classList.add("correct");
          option.disabled = true;
        });
        const feedback = document.getElementById("feedback");
        feedback.textContent = correct ? "Correct!" : `The answer is: ${item.answer}`;
        feedback.className = `feedback ${correct ? "correct" : "incorrect"}`;
        document.getElementById("nextMap").hidden = false;
      });
    });
    document.getElementById("nextMap").addEventListener("click", () => {
      index++;
      renderMapQuestion();
    });
  }

  renderMapQuestion();
}

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (action === "quiz") runQuiz(false);
    if (action === "exam") runQuiz(true);
    if (action === "flashcards") runFlashcards();
    if (action === "study") showStudyGuide();
    if (action === "maps") runMapPractice();
  });
});
