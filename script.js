/**
 * Course Registration Portal Logic
 * Fixed and merged with improved UX patterns
 */

// --- Data Initialization ---
const INITIAL_COURSES = [
  {
    id: 1,
    code: "MTH 101",
    title: "Elementary Mathematics I",
    units: 4,
    department: "CSC",
    level: "100L",
    semester: "1st",
  },
  {
    id: 2,
    code: "CSC 101",
    title: "Intro to Computer Science",
    units: 2,
    department: "CSC",
    level: "100L",
    semester: "1st",
  },
  {
    id: 3,
    code: "CHM 101",
    title: "General Chemistry I",
    units: 3,
    department: "CHM",
    level: "100L",
    semester: "1st",
  },
  {
    id: 4,
    code: "PHY 101",
    title: "General Physics I",
    units: 4,
    department: "PHY",
    level: "100L",
    semester: "1st",
  },
  {
    id: 5,
    code: "GST 101",
    title: "Use of English I",
    units: 2,
    department: "GST",
    level: "100L",
    semester: "1st",
  },
  {
    id: 6,
    code: "CSC 201",
    title: "Intro to Programming",
    units: 3,
    department: "CSC",
    level: "200L",
    semester: "1st",
  },
  {
    id: 7,
    code: "MTH 201",
    title: "Linear Algebra",
    units: 4,
    department: "MTH",
    level: "200L",
    semester: "1st",
  },
  {
    id: 8,
    code: "GST 201",
    title: "Social Science I",
    units: 2,
    department: "GST",
    level: "200L",
    semester: "2nd",
  },
];

const INITIAL_USERS = [
  {
    email: "student@futo.edu.ng",
    password: "password",
    role: "Student",
    name: "Chidi Okafor",
    id: "20231234",
    level: "100L",
    department: "Computer Science",
  },
  {
    email: "admin@futo.edu.ng",
    password: "password",
    role: "Admin",
    name: "Admin User",
  },
];

// --- Storage Helper ---
const Storage = {
  get: (key) => JSON.parse(localStorage.getItem(key)),
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  init: () => {
    if (!Storage.get("futo_courses"))
      Storage.set("futo_courses", INITIAL_COURSES);
    if (!Storage.get("futo_users")) Storage.set("futo_users", INITIAL_USERS);
    if (!Storage.get("futo_registrations"))
      Storage.set("futo_registrations", []);
  },
};

Storage.init();

// --- Auth Logic ---
const Auth = {
  login: (email, password, role) => {
    const users = Storage.get("futo_users");
    const user = users.find(
      (u) => u.email === email && u.password === password && u.role === role,
    );
    if (user) {
      Storage.set("futo_session", user);
      return true;
    }
    return false;
  },
  logout: () => {
    localStorage.removeItem("futo_session");
    window.location.href = "login.html";
  },
  check: (requiredRole) => {
    const user = Storage.get("futo_session");
    if (!user) {
      window.location.href = "login.html";
      return null;
    }
    if (requiredRole && user.role !== requiredRole) {
      window.location.href =
        user.role === "Admin" ? "admin.html" : "student.html";
      return null;
    }
    return user;
  },
};

// --- UI Logic ---

// Login Page
if (document.getElementById("login-form")) {
  const form = document.getElementById("login-form");
  const roleBtns = document.querySelectorAll(".role-btn");
  let selectedRole = "Student";

  roleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      roleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedRole = btn.dataset.role;
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value;
    const password = form.password.value;

    if (Auth.login(email, password, selectedRole)) {
      window.location.href =
        selectedRole === "Admin" ? "admin.html" : "student.html";
    } else {
      alert("Invalid credentials or role");
    }
  });
}

// Student Dashboard
if (document.getElementById("student-dashboard")) {
  const user = Auth.check("Student");
  if (user) {
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-id-level").textContent =
      `ID: ${user.id} • Level ${user.level}`;
    document.getElementById("user-dept").textContent = user.department;

    let selectedCourses = Storage.get(`reg_${user.id}`) || [];
    const courses = Storage.get("futo_courses");
    let isSubmitted = Storage.get(`status_${user.id}`) === "Submitted";

    const renderCourses = () => {
      const list = document.getElementById("course-list");
      const deptFilter = document.getElementById("filter-dept").value;
      const levelFilter = document.getElementById("filter-level").value;
      const semFilter = document.getElementById("filter-sem").value;
      const search = document.getElementById("search-code").value.toLowerCase();

      const filtered = courses.filter((c) => {
        return (
          (deptFilter === "all" || c.department === deptFilter) &&
          (levelFilter === "all" || c.level === levelFilter) &&
          (semFilter === "all" || c.semester === semFilter) &&
          (c.code.toLowerCase().includes(search) ||
            c.title.toLowerCase().includes(search))
        );
      });

      list.innerHTML = filtered
        .map((c) => {
          const isAdded = selectedCourses.some((sc) => sc.id === c.id);
          return `
                    <div class="course-card">
                        <div class="course-info">
                            <div class="course-meta">
                                <span class="course-code">${c.code}</span>
                                <span>•</span>
                                <span>${c.units} Units</span>
                            </div>
                            <h4>${c.title}</h4>
                        </div>
                        <button class="add-btn ${isAdded ? "added-btn" : ""}" 
                                ${isSubmitted ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ""} 
                                onclick="toggleCourse(${c.id})">
                            ${isAdded ? "✓ Added" : "+ Add"}
                        </button>
                    </div>
                `;
        })
        .join("");

      updateSummary();
    };

    // --- IMPROVED SUMMARY FUNCTION WITH CENTRALIZED BUTTON LOGIC ---
    const updateSummary = () => {
      const totalUnits = selectedCourses.reduce((sum, c) => sum + c.units, 0);

      document.getElementById("total-units").textContent = totalUnits;
      document.getElementById("course-count").textContent =
        selectedCourses.length;

      const submitBtn = document.getElementById("submit-reg");
      const selectedContainer = document.getElementById(
        "selected-courses-container",
      );
      const selectedList = document.getElementById("selected-courses-list");
      const unitWarning = document.getElementById("unit-warning");

      // Render selected courses
      if (selectedCourses.length > 0) {
        selectedContainer.classList.remove("hidden");
        selectedList.innerHTML = selectedCourses
          .map(
            (c) => `
                    <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-light); padding: 6px 10px; border-radius: 6px; font-size: 12px;">
                        <span style="font-weight: 600;">
                            ${c.code} 
                            <span style="font-weight: 400; color: #666;">(${c.units}U)</span>
                        </span>
                        ${
                          !isSubmitted
                            ? `
                            <button onclick="toggleCourse(${c.id})" 
                                    style="background: none; border: none; color: #dc2626; cursor: pointer; display: flex; align-items: center;">
                                <span class="material-symbols-outlined" style="font-size: 16px;">delete</span>
                            </button>
                        `
                            : ""
                        }
                    </div>
                `,
          )
          .join("");
      } else {
        selectedContainer.classList.add("hidden");
      }

      // -------- CENTRALIZED BUTTON STATE LOGIC --------
      const hasCourses = selectedCourses.length > 0;
      const exceedsLimit = totalUnits > 24;

      // Show warning if exceeding limit
      if (exceedsLimit) {
        unitWarning.classList.remove("hidden");
      } else {
        unitWarning.classList.add("hidden");
      }

      if (isSubmitted) {
        submitBtn.innerHTML =
          'Registration Submitted <span class="material-symbols-outlined">check_circle</span>';
        submitBtn.disabled = true;
        submitBtn.classList.add("added-btn");
        submitBtn.style.background = "#e2e8f0";
        submitBtn.style.color = "#64748b";
        return;
      }

      // Reset visual state
      submitBtn.textContent = "Submit Registration";
      submitBtn.classList.remove("added-btn");
      submitBtn.style.background = "";
      submitBtn.style.color = "";

      // Disable if:
      // - No courses
      // - Exceeds unit limit
      submitBtn.disabled = !hasCourses || exceedsLimit;
      submitBtn.style.opacity = submitBtn.disabled ? "0.5" : "1";
      // Update mini footer elements (for collapsed view)
      const miniTotal = document.getElementById("mini-total-units");
      const miniCount = document.getElementById("mini-course-count");
      const miniSubmitBtn = document.getElementById("mini-submit");
      if (miniTotal) miniTotal.textContent = totalUnits;
      if (miniCount) miniCount.textContent = selectedCourses.length;
      if (miniSubmitBtn) {
        miniSubmitBtn.disabled = submitBtn.disabled;
        miniSubmitBtn.style.opacity = submitBtn.disabled ? "0.5" : "1";
      }
    };

    window.toggleCourse = (id) => {
      if (isSubmitted) return;
      const course = courses.find((c) => c.id === id);
      const index = selectedCourses.findIndex((sc) => sc.id === id);

      if (index > -1) {
        if (confirm(`Remove ${course.code} from your registration?`)) {
          selectedCourses.splice(index, 1);
        }
      } else {
        const totalUnits = selectedCourses.reduce((sum, c) => sum + c.units, 0);
        if (totalUnits + course.units > 24) {
          alert("Maximum 24 credit units allowed!");
          return;
        }
        selectedCourses.push(course);
      }

      Storage.set(`reg_${user.id}`, selectedCourses);
      renderCourses();
    };

    // Edit Profile Modal Logic
    const modal = document.getElementById("edit-profile-modal");
    const editBtn = document.getElementById("edit-profile-btn");
    const closeBtn = document.getElementById("close-modal");
    const editForm = document.getElementById("edit-profile-form");

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        editForm.name.value = user.name;
        editForm.id.value = user.id;
        editForm.level.value = user.level;
        editForm.department.value = user.department;
        modal.classList.remove("hidden");
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
    }

    if (editForm) {
      editForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const users = Storage.get("futo_users");
        const userIndex = users.findIndex((u) => u.email === user.email);

        // Update user in master list
        users[userIndex].name = editForm.name.value;
        users[userIndex].id = editForm.id.value;
        users[userIndex].level = editForm.level.value;
        users[userIndex].department = editForm.department.value;

        Storage.set("futo_users", users);

        // Update current session
        const updatedUser = users[userIndex];
        Storage.set("futo_session", updatedUser);

        // Update UI immediately without reload
        document.getElementById("user-name").textContent = updatedUser.name;
        document.getElementById("user-id-level").textContent =
          `ID: ${updatedUser.id} • Level ${updatedUser.level}`;
        document.getElementById("user-dept").textContent =
          updatedUser.department;

        // Update the small name in header if it exists
        const smallName = document.getElementById("user-name-small");
        if (smallName) smallName.textContent = updatedUser.name;

        modal.classList.add("hidden");
        alert("Profile updated successfully!");
      });
    }

    // --- IMPROVED SUBMIT HANDLER WITH BETTER VALIDATION ---
    document.getElementById("submit-reg").addEventListener("click", (e) => {
      e.preventDefault(); // Safety if inside form

      // Recalculate fresh state from storage (no stale closure issues)
      const currentStatus = Storage.get(`status_${user.id}`);
      if (currentStatus === "Submitted") return;

      if (selectedCourses.length === 0) {
        alert("Please select at least one course.");
        return;
      }

      const totalUnits = selectedCourses.reduce((sum, c) => sum + c.units, 0);
      if (totalUnits > 24) {
        alert("You cannot exceed 24 credit units.");
        return;
      }

      if (
        !confirm(
          "Are you sure you want to submit your registration? You will not be able to make further changes.",
        )
      ) {
        return;
      }

      // Commit submission
      isSubmitted = true;
      Storage.set(`status_${user.id}`, "Submitted");

      updateSummary();
      renderCourses();

      alert("Registration submitted successfully!");
    });

    // Filters
    ["filter-dept", "filter-level", "filter-sem"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderCourses);
    });
    document
      .getElementById("search-code")
      .addEventListener("input", renderCourses);

    renderCourses();

    // --- Footer toggle (collapse/expand) logic ---
    const footer = document.querySelector(".registration-footer");
    const footerToggle = document.getElementById("footer-toggle");
    const footerIcon = document.getElementById("footer-toggle-icon");
    const footerMini = document.getElementById("footer-mini");
    let footerCollapsed = localStorage.getItem("footer_collapsed") === "true";

    const setFooterState = (collapsed) => {
      footerCollapsed = !!collapsed;
      if (footer) footer.classList.toggle("collapsed", footerCollapsed);
      if (footerToggle)
        footerToggle.setAttribute(
          "aria-expanded",
          (!footerCollapsed).toString(),
        );
      if (footerIcon)
        footerIcon.textContent = footerCollapsed
          ? "expand_less"
          : "expand_more";
      if (footerMini) {
        if (footerCollapsed) footerMini.classList.remove("hidden");
        else footerMini.classList.add("hidden");
      }
      localStorage.setItem("footer_collapsed", footerCollapsed);
    };

    if (footerToggle) {
      footerToggle.addEventListener("click", () =>
        setFooterState(!footerCollapsed),
      );
    }

    // wire mini submit to main submit
    const miniSubmit = document.getElementById("mini-submit");
    if (miniSubmit)
      miniSubmit.addEventListener("click", () =>
        document.getElementById("submit-reg").click(),
      );

    setFooterState(footerCollapsed);
  }
}

// Admin Dashboard
if (document.getElementById("admin-dashboard")) {
  const user = Auth.check("Admin");
  if (user) {
    const renderAdminCourses = () => {
      const courses = Storage.get("futo_courses");
      const list = document.getElementById("admin-course-list");
      document.getElementById("total-courses-count").textContent =
        `${courses.length} Total`;

      list.innerHTML = courses
        .map(
          (c) => `
                <div class="course-card" style="border-left: 4px solid var(--primary); flex-direction: column; align-items: flex-start;">
                    <div style="display: flex; justify-content: space-between; width: 100%; margin-bottom: 10px;">
                        <div>
                            <span style="font-size: 10px; font-weight: 800; background: var(--primary-light); color: var(--primary); padding: 2px 6px; border-radius: 4px;">${c.code}</span>
                            <h3 style="margin-top: 5px; font-size: 16px;">${c.title}</h3>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-size: 14px; font-weight: 600; color: var(--text-muted);">${c.units} Units</span>
                            <p style="font-size: 10px; color: #999; text-transform: uppercase;">${c.semester} SEMESTER</p>
                        </div>
                    </div>
                    <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 15px;">Dept: ${c.department} | Level: ${c.level}</p>
                    <div style="display: flex; gap: 10px; width: 100%;">
                        <button class="btn btn-outline" style="flex: 1; padding: 8px;" onclick="editCourse(${c.id})">Edit</button>
                        <button class="btn btn-danger" style="flex: 1; padding: 8px;" onclick="deleteCourse(${c.id})">Delete</button>
                    </div>
                </div>
            `,
        )
        .join("");
    };

    const form = document.getElementById("add-course-form");
    let editingId = null;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const courses = Storage.get("futo_courses");
      const newCourse = {
        id: editingId || Date.now(),
        code: form.code.value,
        title: form.title.value,
        units: parseInt(form.units.value),
        department: form.department.value,
        level: form.level.value,
        semester: form.semester.value,
      };

      if (editingId) {
        const index = courses.findIndex((c) => c.id === editingId);
        courses[index] = newCourse;
        editingId = null;
        document.getElementById("form-title").textContent = "Add New Course";
        document.getElementById("submit-btn").textContent = "Create Course";
      } else {
        courses.push(newCourse);
      }

      Storage.set("futo_courses", courses);
      form.reset();
      renderAdminCourses();
    });

    window.deleteCourse = (id) => {
      if (confirm("Are you sure you want to delete this course?")) {
        const courses = Storage.get("futo_courses");
        const filtered = courses.filter((c) => c.id !== id);
        Storage.set("futo_courses", filtered);
        renderAdminCourses();
      }
    };

    window.editCourse = (id) => {
      const courses = Storage.get("futo_courses");
      const c = courses.find((course) => course.id === id);
      if (c) {
        editingId = id;
        form.code.value = c.code;
        form.title.value = c.title;
        form.units.value = c.units;
        form.department.value = c.department;
        form.level.value = c.level;
        form.semester.value = c.semester;

        document.getElementById("form-title").textContent = "Edit Course";
        document.getElementById("submit-btn").textContent = "Update Course";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    // Admin Student Registration Management
    const renderStudentRegistrations = () => {
      const users = Storage.get("futo_users").filter(
        (u) => u.role === "Student",
      );
      const list = document.getElementById("student-reg-list");

      list.innerHTML = users
        .map((student) => {
          const regKey = `reg_${student.id}`;
          const registered = Storage.get(regKey) || [];
          const status = Storage.get(`status_${student.id}`) || "Draft";

          return `
                    <div class="card">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                            <div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <h3 style="font-size: 16px; font-weight: 800;">${student.name}</h3>
                                    <span style="font-size: 10px; padding: 2px 6px; border-radius: 4px; background: ${status === "Submitted" ? "#dcfce7" : "#f1f5f9"}; color: ${status === "Submitted" ? "#166534" : "#64748b"}; font-weight: 700;">
                                        ${status}
                                    </span>
                                </div>
                                <p style="font-size: 12px; color: var(--text-muted);">ID: ${student.id} | ${student.department}</p>
                            </div>
                            <div style="text-align: right;">
                                <span style="font-size: 14px; font-weight: 700; color: var(--primary);">${registered.reduce((s, c) => s + c.units, 0)} Units</span>
                                <p style="font-size: 10px; color: var(--text-muted);">${registered.length} Courses</p>
                            </div>
                        </div>
                        <div style="display: flex; flex-direction: column; gap: 8px;">
                            ${
                              registered.length > 0
                                ? registered
                                    .map(
                                      (c) => `
                                <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-light); padding: 8px 12px; border-radius: 8px;">
                                    <div style="font-size: 12px;">
                                        <span style="font-weight: 700; color: var(--primary);">${c.code}</span> - ${c.title}
                                    </div>
                                    <button class="btn btn-danger" style="width: auto; padding: 4px 8px; font-size: 10px;" onclick="adminDeleteStudentCourse('${student.id}', ${c.id})">
                                        Remove
                                    </button>
                                </div>
                            `,
                                    )
                                    .join("")
                                : '<p style="font-size: 12px; color: #999; text-align: center;">No courses registered yet.</p>'
                            }
                        </div>
                        ${
                          status === "Submitted"
                            ? `
                            <button class="btn btn-outline" style="margin-top: 15px; font-size: 12px; padding: 8px;" onclick="adminResetRegistration('${student.id}')">
                                Reset to Draft
                            </button>
                        `
                            : ""
                        }
                    </div>
                `;
        })
        .join("");
    };

    window.adminResetRegistration = (studentId) => {
      if (
        confirm(
          "Reset this student's registration to draft? They will be able to edit it again.",
        )
      ) {
        Storage.set(`status_${studentId}`, "Draft");
        renderStudentRegistrations();
      }
    };

    window.adminDeleteStudentCourse = (studentId, courseId) => {
      if (
        confirm(
          "Are you sure you want to remove this course from the student's registration?",
        )
      ) {
        const regKey = `reg_${studentId}`;
        const registered = Storage.get(regKey) || [];
        const filtered = registered.filter((c) => c.id !== courseId);
        Storage.set(regKey, filtered);
        renderStudentRegistrations();
      }
    };

    // Navigation Logic
    const navCourses = document.getElementById("nav-courses");
    const navStudents = document.getElementById("nav-students");
    const coursesSection = document.querySelector("main section:first-of-type");
    const existingCoursesSection = document.querySelector(
      "main section:nth-of-type(2)",
    );
    const studentsSection = document.getElementById(
      "student-registrations-section",
    );

    if (navCourses && navStudents) {
      navCourses.addEventListener("click", (e) => {
        e.preventDefault();
        navCourses.classList.add("active");
        navStudents.classList.remove("active");
        coursesSection.classList.remove("hidden");
        existingCoursesSection.classList.remove("hidden");
        studentsSection.classList.add("hidden");
      });

      navStudents.addEventListener("click", (e) => {
        e.preventDefault();
        navStudents.classList.add("active");
        navCourses.classList.remove("active");
        coursesSection.classList.add("hidden");
        existingCoursesSection.classList.add("hidden");
        studentsSection.classList.remove("hidden");
        renderStudentRegistrations();
      });
    }

    renderAdminCourses();
  }
}

// Logout Global
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", Auth.logout);
}
