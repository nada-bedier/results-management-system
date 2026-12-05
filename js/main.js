// =====================================================
// نظام إدارة النتائج - التكليف الثالث (المشروع النهائي)
// =====================================================

// ---------- الخطوة 2: الكلاس مع الكبسلة وحماية البيانات ----------
class Student {
  // حقول مخفية (Private Fields) لا يمكن الوصول إليها من خارج الكلاس
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.#name = name;
    // التعيين يتم عبر دوال set حتى يمر على حارس الأمان
    this.setGrade1 = grade1;
    this.setGrade2 = grade2;
    this.setGrade3 = grade3;
    this.setAttendance = attendance;
  }

  // حارس الأمان: فحص موحد لأي قيمة من 0 لـ 100
  #validateMark(value, fieldName) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`حقل "${fieldName}" فارغ، من فضلك أدخل قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`قيمة "${fieldName}" يجب أن تكون رقماً صحيحاً.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`قيمة "${fieldName}" يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  // دوال set لحماية الدرجات ونسبة الحضور
  set setGrade1(value) { this.#grade1 = this.#validateMark(value, "درجة المادة الأولى"); }
  set setGrade2(value) { this.#grade2 = this.#validateMark(value, "درجة المادة الثانية"); }
  set setGrade3(value) { this.#grade3 = this.#validateMark(value, "درجة المادة الثالثة"); }
  set setAttendance(value) { this.#attendance = this.#validateMark(value, "نسبة الحضور"); }

  get name() { return this.#name; }
  get attendance() { return this.#attendance; }

  // متوسط درجات الطالب في المواد الثلاث
  getAverage() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ---------- الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء ----------

// مصفوفة سلة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addStudentBtn = document.getElementById("addStudentBtn");
const committeeBtn = document.getElementById("committeeBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const studentsListUl = document.getElementById("studentsList");
const emptyListMsg = document.getElementById("emptyListMsg");
const reportBox = document.getElementById("reportBox");

// زر "إضافة طالب"
addStudentBtn.onclick = function () {
  // شبكة الأمان
  try {
    const name = studentNameInput.value.trim();
    if (name === "") {
      throw new Error("من فضلك أدخل اسم الطالب.");
    }

    // تخليق كائن جديد من الكلاس Student (حارس الأمان يفحص القيم هنا)
    const student = new Student(
      name,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    // نجح الأمر: دفع الكائن إلى المصفوفة
    studentsList.push(student);

    // إخفاء أي خطأ سابق
    errorBox.classList.add("d-none");
    errorBox.textContent = "";

    // عرض اسم الطالب في صندوق القائمة على الشاشة
    emptyListMsg.classList.add("d-none");
    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML = `<span>${student.name}</span>
      <span class="badge bg-primary rounded-pill">المتوسط: ${student.getAverage().toFixed(1)}</span>`;
    studentsListUl.appendChild(li);

    // تفريغ حقول الإدخال
    studentNameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    studentNameInput.focus();
  } catch (error) {
    // التقط الخطأ واعرضه في صندوق رسائل الخطأ على الشاشة (وليس الكونسول)
    errorBox.textContent = "خطأ: " + error.message;
    errorBox.classList.remove("d-none");
  }
};

// ---------- الخطوة 4: لجنة الرأفة ----------
committeeBtn.onclick = function () {
  // Filter: الطلاب الذين يقع متوسطهم بين 40 و 49
  const struggling = studentsList.filter(function (student) {
    const avg = student.getAverage();
    return avg >= 40 && avg <= 49;
  });

  // Map: إضافة 5 درجات رأفة لمتوسط كل طالب متعثر
  const adjusted = struggling.map(function (student) {
    return {
      name: student.name,
      newAverage: student.getAverage() + 5
    };
  });

  // Reduce: مجموع المتوسطات الجديدة
  const total = adjusted.reduce(function (sum, student) {
    return sum + student.newAverage;
  }, 0);

  // شرط يمنع القسمة على صفر
  let reportHTML = "";
  if (adjusted.length === 0) {
    reportHTML = `<p class="mb-0">لا يوجد طلاب متعثرون (بمتوسط بين 40 و 49) في القائمة الحالية.</p>`;
  } else {
    const overallAverage = total / adjusted.length;
    const namesItems = adjusted
      .map(function (student) {
        return `<li>${student.name} — المتوسط بعد الرأفة: ${student.newAverage.toFixed(1)}</li>`;
      })
      .join("");
    reportHTML = `
      <p><strong>عدد الطلاب المتعثرين:</strong> ${adjusted.length}</p>
      <p class="mb-1"><strong>أسماؤهم:</strong></p>
      <ul>${namesItems}</ul>
      <p class="mb-0"><strong>المتوسط العام بعد الرأفة:</strong> ${overallAverage.toFixed(2)}</p>
    `;
  }

  // الطباعة على الشاشة باستخدام قوالب النصوص
  reportBox.innerHTML = reportHTML;
};
