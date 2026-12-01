// ===== الخطوة 2: الكلاس مع الكبسلة والحماية =====
class Student {
  #name;
  #grades = [];
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grades = [grade1, grade2, grade3];
    this.attendance = attendance;
  }

  // --- الاسم ---
  set name(value) {
    if (!value || value.trim() === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }
    this.#name = value.trim();
  }
  get name() { return this.#name; }

  // --- الدرجات ---
  set grades(values) {
    const validated = values.map((g, index) => {
      // تحويل القيمة والتأكد إنها مش فاضية
      if (g === "" || g === null || g === undefined || isNaN(Number(g))) {
        throw new Error(`درجة المادة ${index + 1} فارغة أو غير صحيحة.`);
      }
      const num = Number(g);
      if (num < 0 || num > 100) {
        throw new Error(`درجة المادة ${index + 1} يجب أن تكون بين 0 و 100.`);
      }
      return num;
    });
    this.#grades = validated;
  }
  get grades() { return this.#grades; }

  // --- الحضور ---
  set attendance(value) {
    if (value === "" || value === null || value === undefined || isNaN(Number(value))) {
      throw new Error("نسبة الحضور فارغة أو غير صحيحة.");
    }
    const num = Number(value);
    if (num < 0 || num > 100) {
      throw new Error("نسبة الحضور يجب أن تكون بين 0 و 100.");
    }
    this.#attendance = num;
  }
  get attendance() { return this.#attendance; }

  // حساب المتوسط
  getAverage() {
    const sum = this.#grades.reduce((acc, g) => acc + g, 0);
    return sum / this.#grades.length;
  }
}

// ===== الخطوة 3: DOM + Try/Catch =====
const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListDiv = document.getElementById("studentsListDiv");
const reportBox = document.getElementById("reportBox");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("d-none");
}
function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  if (studentsList.length === 0) {
    studentsListDiv.innerHTML = `<p class="text-muted">لم يتم إضافة أي طالب بعد.</p>`;
    return;
  }
  studentsListDiv.innerHTML = studentsList.map((s) => `
    <div class="student-card">
      <strong>${s.name}</strong> - درجات: ${s.grades.join(" - ")} | الحضور: ${s.attendance}% | المتوسط: ${s.getAverage().toFixed(2)}
    </div>
  `).join("");
}

addBtn.onclick = function () {
  try {
    hideError();

    const newStudent = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(newStudent);
    renderStudents();

    // تفريغ الحقول
    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";

  } catch (error) {
    // اصطياد الخطأ وعرضه على الشاشة مش في الكونسول
    showError(error.message);
  }
};

// ===== الخطوة 4: لجنة الرأفة =====
mercyBtn.onclick = function () {
  hideError();

  // Filter: المتوسط بين 40 و 49
  const struggling = studentsList.filter((s) => {
    const avg = s.getAverage();
    return avg >= 40 && avg <= 49;
  });

  if (struggling.length === 0) {
    reportBox.innerHTML = `<div class="alert alert-warning">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</div>`;
    return;
  }

  // Map: +5 درجات رأفة
  const afterMercy = struggling.map((s) => ({
    name: s.name,
    oldAvg: s.getAverage(),
    newAvg: s.getAverage() + 5
  }));

  // Reduce: المتوسط العام بعد الرأفة - مع حماية من القسمة على صفر
  const total = afterMercy.reduce((acc, s) => acc + s.newAvg, 0);
  const generalAvg = struggling.length > 0 ? total / struggling.length : 0;

  // الطباعة بـ Template Literals
  reportBox.innerHTML = `
    <div class="alert alert-success">
      <h5>تم تفعيل لجنة الرأفة ✅</h5>
      <p><strong>عدد الطلاب المتعثرين:</strong> ${struggling.length}</p>
      <p><strong>أسماء الطلاب:</strong> ${afterMercy.map(s => s.name).join(" - ")}</p>
      <hr>
      ${afterMercy.map(s => `<p>${s.name}: من ${s.oldAvg.toFixed(2)} إلى ${s.newAvg.toFixed(2)}</p>`).join("")}
      <p><strong>المتوسط العام بعد الرأفة:</strong> ${generalAvg.toFixed(2)}</p>
    </div>
  `;
};
