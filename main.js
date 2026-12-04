// ============================================================
// نظام إدارة النتائج
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ============================================================

// ---------- الخطوة 2: كلاس Student ----------
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // حارس الأمان للاسم
  set name(value) {
    if (value === "" || value === null || value === undefined || String(value).trim() === "") {
      throw new Error("اسم الطالب فارغ، أدخل اسم الطالب.");
    }
    this.#name = String(value).trim();
  }
  get name() {
    return this.#name;
  }

  // حارس الأمان للدرجات: فارغ أو أقل من 0 أو أكبر من 100 يرمي خطأ
  #validateGrade(value, subjectName) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`درجة ${subjectName} فارغة، أدخل درجة بين 0 و 100.`);
    }
    const numberValue = Number(value);
    if (Number.isNaN(numberValue)) {
      throw new Error(`درجة ${subjectName} غير صحيحة، أدخل رقماً بين 0 و 100.`);
    }
    if (numberValue < 0 || numberValue > 100) {
      throw new Error(`درجة ${subjectName} غير صحيحة: ${numberValue}، يجب أن تكون بين 0 و 100.`);
    }
    return numberValue;
  }

  set grade1(value) {
    this.#grade1 = this.#validateGrade(value, "المادة الأولى");
  }
  get grade1() {
    return this.#grade1;
  }

  set grade2(value) {
    this.#grade2 = this.#validateGrade(value, "المادة الثانية");
  }
  get grade2() {
    return this.#grade2;
  }

  set grade3(value) {
    this.#grade3 = this.#validateGrade(value, "المادة الثالثة");
  }
  get grade3() {
    return this.#grade3;
  }

  // حارس الأمان لنسبة الحضور: فارغ أو أقل من 0 أو أكبر من 100 يرمي خطأ
  set attendance(value) {
    if (value === "" || value === null || value === undefined) {
      throw new Error("نسبة الحضور فارغة، أدخل نسبة بين 0 و 100.");
    }
    const numberValue = Number(value);
    if (Number.isNaN(numberValue)) {
      throw new Error("نسبة الحضور غير صحيحة، أدخل رقماً بين 0 و 100.");
    }
    if (numberValue < 0 || numberValue > 100) {
      throw new Error(`نسبة الحضور غير صحيحة: ${numberValue}، يجب أن تكون بين 0 و 100.`);
    }
    this.#attendance = numberValue;
  }
  get attendance() {
    return this.#attendance;
  }

  // متوسط درجات الطالب
  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }

  // حالة الطالب حسب المتوسط
  getStatus() {
    const average = this.getAverage();
    if (average >= 50) return "ناجح";
    if (average >= 40) return "متعثر";
    return "راسب";
  }
}

// ---------- الخطوة 3: مصفوفة حفظ الطلاب ----------
const studentsList = [];

// الإمساك بجميع عناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const reportBox = document.getElementById("reportBox");
const studentsCount = document.getElementById("studentsCount");
const statTotal = document.getElementById("statTotal");
const statAverage = document.getElementById("statAverage");
const statStruggling = document.getElementById("statStruggling");

// لون شارة المتوسط حسب الحالة
function averageBadgeClass(average) {
  if (average >= 50) return "bg-success";
  if (average >= 40) return "bg-warning text-dark";
  return "bg-danger";
}

// عرض قائمة الطلاب في صندوق القائمة على الشاشة
function renderStudentsList() {
  studentsCount.textContent = `${studentsList.length} طالب`;

  // تحديث بطاقات الإحصائيات السريعة
  if (statTotal) statTotal.textContent = studentsList.length;
  if (statAverage) {
    statAverage.textContent =
      studentsList.length === 0
        ? "—"
        : (studentsList.reduce((sum, s) => sum + s.getAverage(), 0) / studentsList.length).toFixed(2);
  }
  if (statStruggling) {
    statStruggling.textContent = studentsList.filter((s) => {
      const avg = s.getAverage();
      return avg >= 40 && avg <= 49;
    }).length;
  }

  if (studentsList.length === 0) {
    studentsListBox.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="bi bi-inbox"></i></div>
        <p class="mb-1 fw-bold">لم يتم إضافة أي طالب بعد</p>
        <p class="text-muted mb-0 small">ابدأ بإضافة أول طالب من النموذج على اليمين</p>
      </div>`;
    return;
  }

  const statusClass = (student) => {
    if (student.getAverage() >= 50) return "status-pass";
    if (student.getAverage() >= 40) return "status-mercy";
    return "status-fail";
  };

  studentsListBox.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead>
          <tr>
            <th>الطالب</th>
            <th>المادة الأولى</th>
            <th>المادة الثانية</th>
            <th>المادة الثالثة</th>
            <th>الحضور</th>
            <th>المتوسط</th>
            <th>الحالة</th>
          </tr>
        </thead>
        <tbody>
          ${studentsList
            .map(
              (student) => `
            <tr>
              <td>
                <div class="student-cell">
                  <div class="avatar">${student.name.trim().charAt(0)}</div>
                  <div><strong>${student.name}</strong></div>
                </div>
              </td>
              <td><span class="grade-pill">${student.grade1}</span></td>
              <td><span class="grade-pill">${student.grade2}</span></td>
              <td><span class="grade-pill">${student.grade3}</span></td>
              <td>
                <strong>${student.attendance}%</strong>
                <div class="mini-progress"><span style="width: ${student.attendance}%"></span></div>
              </td>
              <td>
                <span class="badge ${averageBadgeClass(student.getAverage())} badge-average">${student
                .getAverage()
                .toFixed(2)}</span>
                <div class="mini-progress"><span style="width: ${student.getAverage()}%"></span></div>
              </td>
              <td><span class="status-pill ${statusClass(student)}">${student.getStatus()}</span></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

// عند الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
  try {
    // مسح رسالة الخطأ السابقة قبل المحاولة الجديدة
    errorBox.textContent = "";
    errorBox.classList.remove("show");

    // أخذ القيم من حقول الإدخال وتخليق كائن جديد من الكلاس Student
    const student = new Student(
      studentNameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    // إذا نجح الأمر، دفع الكائن إلى مصفوفة studentsList
    studentsList.push(student);

    // عرض اسم الطالب في صندوق القائمة على الشاشة
    renderStudentsList();

    // تفريغ حقول الإدخال
    studentNameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    studentNameInput.focus();
  } catch (error) {
    // التقاط الخطأ الذي رماه "حارس الأمان" وعرضه في صندوق رسائل الخطأ على الشاشة (وليس في الكونسول)
    errorBox.textContent = error.message;
    errorBox.classList.add("show");
  }
};

// ---------- الخطوة 4: لجنة الرأفة ----------
// عند الضغط على زر "تفعيل لجنة الرأفة"
mercyBtn.onclick = function () {
  // Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
  const strugglingStudents = studentsList.filter((student) => {
    const average = student.getAverage();
    return average >= 40 && average <= 49;
  });

  // Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
  const newAverages = strugglingStudents.map((student) => student.getAverage() + 5);

  // Reduce: جمع المتوسطات الجديدة للطلاب المتعثرين
  const totalNewAverages = newAverages.reduce((sum, average) => sum + average, 0);

  // شرط يمنع القسمة على صفر إذا لم يكن هناك طلاب متعثرون
  const generalAverageAfterMercy =
    strugglingStudents.length === 0 ? 0 : totalNewAverages / strugglingStudents.length;

  // الطباعة على الشاشة باستخدام قوالب النصوص ${}
  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">
        <h3 class="h6 fw-bold">التقرير النهائي للجنة الرأفة</h3>
        <p class="mb-1">عدد الطلاب المتعثرين: <strong>0</strong></p>
        <p class="mb-1">لا يوجد طلاب متعثرون بمتوسط بين 40 و 49.</p>
        <p class="mb-0">المتوسط العام بعد الرأفة: <strong>لا يوجد</strong> (لا يمكن القسمة على صفر).</p>
      </div>
    `;
    return;
  }

  reportBox.innerHTML = `
    <div class="row g-3 mb-3">
      <div class="col-6 col-md-4">
        <div class="report-stat report-blue">
          <div class="stat-value">${strugglingStudents.length}</div>
          <div class="stat-label">عدد الطلاب المتعثرين</div>
        </div>
      </div>
      <div class="col-6 col-md-4">
        <div class="report-stat report-green">
          <div class="stat-value">${generalAverageAfterMercy.toFixed(2)}</div>
          <div class="stat-label">المتوسط العام بعد الرأفة</div>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="report-stat report-amber">
          <div class="stat-value">+5</div>
          <div class="stat-label">درجات رأفة لكل طالب</div>
        </div>
      </div>
    </div>

    <h3 class="h6 fw-bold">أسماء الطلاب المتعثرين:</h3>
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead>
          <tr><th>اسم الطالب</th><th>المتوسط قبل الرأفة</th><th>المتوسط بعد الرأفة</th></tr>
        </thead>
        <tbody>
          ${strugglingStudents
            .map(
              (student) => `
            <tr>
              <td><strong>${student.name}</strong></td>
              <td>${student.getAverage().toFixed(2)}</td>
              <td><span class="badge bg-success badge-average">${(student.getAverage() + 5).toFixed(2)}</span></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
    <p class="mb-0">المتوسط العام لدرجاتهم بعد التعديل: <strong>${generalAverageAfterMercy.toFixed(2)}</strong></p>
  `;
};
