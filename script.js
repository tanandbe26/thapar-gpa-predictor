// Locked credits and cutoffs based on last odd semester (campusxconfessions)
const POOLS = {
  A: [
    { name: "Chemistry", credits: 4, cuts: { A: 80, Am: 75, B: 60, Bm: 50, C: 42, Cm: 35, E: 25 } },
    { name: "C Programming", credits: 4, cuts: { A: 81, Am: 75, B: 60, Bm: 48, C: 40, Cm: 33, E: 25 } },
    { name: "Electrical & Electronics", credits: 4.5, cuts: { A: 78, Am: 73, B: 63, Bm: 55, C: 45, Cm: 36, E: 25 } },
    { name: "Energy & Environment", credits: 2, cuts: { A: 74, Am: 68, B: 58, Bm: 51, C: 42, Cm: 35, E: 25 } },
    { name: "Engineering Calculus (Maths 1)", credits: 3.5, cuts: { A: 82, Am: 77, B: 63, Bm: 55, C: 45, Cm: 36, E: 25 } }
  ],
  B: [
    { name: "Physics", credits: 4.5, cuts: { A: 82, Am: 69, B: 58, Bm: 50, C: 42, Cm: 35, E: 25 } },
    { name: "Engineering Drawing", credits: 4, cuts: { A: 85, Am: 79, B: 66, Bm: 56, C: 46, Cm: 36, E: 25 } },
    { name: "Professional Communication", credits: 3, cuts: { A: 72, Am: 68.2, B: 62, Bm: 54, C: 45, Cm: 36, E: 25 } },
    { name: "Manufacturing Processes", credits: 3, cuts: { A: 72, Am: 64, B: 53, Bm: 46, C: 39, Cm: 33, E: 25 } },
    { name: "Differential Equations & Algebra (Maths 2)", credits: 3.5, cuts: { A: 85.5, Am: 74, B: 60, Bm: 52, C: 44, Cm: 36, E: 25 } }
  ]
};

function getGradeFromMarks(marks, cuts) {
  if (marks >= cuts.A) return { letter: "A", points: 10 };
  if (marks >= cuts.Am) return { letter: "A-", points: 9 };
  if (marks >= cuts.B) return { letter: "B", points: 8 };
  if (marks >= cuts.Bm) return { letter: "B-", points: 7 };
  if (marks >= cuts.C) return { letter: "C", points: 6 };
  if (marks >= cuts.Cm) return { letter: "C-", points: 5 };
  if (marks >= cuts.E) return { letter: "E", points: 2 };
  return { letter: "F", points: 0 };
}

function renderSubjects() {
  const poolKey = document.getElementById("pool-select").value;
  const container = document.getElementById("subjects-container");
  const subjects = POOLS[poolKey];

  container.innerHTML = subjects
    .map(
      (sub, index) => `
      <div class="subject-row">
        <div class="subject-info">
          <div class="sub-name">${sub.name}</div>
          <div class="sub-credits">${sub.credits} credits</div>
        </div>
        <input
          type="number"
          id="marks-${index}"
          placeholder="0 – 100"
          min="0"
          max="100"
          step="0.5"
          oninput="previewGrade(${index})"
        />
        <div id="grade-pill-${index}" class="grade-pill">—</div>
      </div>
    `
    )
    .join("");

  document.getElementById("results").classList.add("hidden");
}

function previewGrade(index) {
  const poolKey = document.getElementById("pool-select").value;
  const sub = POOLS[poolKey][index];
  const val = parseFloat(document.getElementById(`marks-${index}`).value);
  const pill = document.getElementById(`grade-pill-${index}`);

  if (isNaN(val) || val < 0 || val > 100) {
    pill.textContent = "—";
    pill.classList.remove("has-grade");
    return;
  }

  const grade = getGradeFromMarks(val, sub.cuts);
  pill.textContent = `${grade.letter} (${grade.points})`;
  pill.classList.add("has-grade");
}

function calculateResults() {
  const poolKey = document.getElementById("pool-select").value;
  const subjects = POOLS[poolKey];

  let totalCredits = 0;
  let weightedPoints = 0;
  let missingAny = false;

  subjects.forEach((sub, index) => {
    const val = parseFloat(document.getElementById(`marks-${index}`).value);
    if (isNaN(val) || val < 0 || val > 100) {
      missingAny = true;
      return;
    }
    const grade = getGradeFromMarks(val, sub.cuts);
    totalCredits += sub.credits;
    weightedPoints += grade.points * sub.credits;
  });

  const resultsBox = document.getElementById("results");

  if (missingAny || totalCredits === 0) {
    resultsBox.innerHTML = `<p style="color: #00f5ff; font-size: 0.92rem;">Please enter valid expected marks (0–100) for all subjects in Pool ${poolKey}.</p>`;
    resultsBox.classList.remove("hidden");
    return;
  }

  const sgpa = weightedPoints / totalCredits;
  const prevSgpa = parseFloat(document.getElementById("prev-sgpa").value);
  const prevCredits = parseFloat(document.getElementById("prev-credits").value);

  let cgpaHtml = "";
  if (!isNaN(prevSgpa) && prevSgpa >= 0 && prevSgpa <= 10 && !isNaN(prevCredits) && prevCredits > 0) {
    const cgpa = (prevSgpa * prevCredits + sgpa * totalCredits) / (prevCredits + totalCredits);
    cgpaHtml = `
      <div class="stat-card">
        <div class="stat-label">Estimated CGPA</div>
        <div class="stat-value cyan">${cgpa.toFixed(2)}</div>
      </div>
    `;
  }

  resultsBox.innerHTML = `
    <div class="result-grid">
      <div class="stat-card">
        <div class="stat-label">Estimated SGPA</div>
        <div class="stat-value cyan">${sgpa.toFixed(2)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Credits</div>
        <div class="stat-value">${totalCredits}</div>
      </div>
      ${cgpaHtml}
    </div>
  `;
  resultsBox.classList.remove("hidden");
}

// Initialize on page load
renderSubjects();