"use strict";

// home page stuff

const closeModal = document.getElementById("closeModal");
const openModal = document.getElementById("studentButton");
const modalContainer = document.getElementById("modal-container");

if (closeModal && modalContainer) {
  closeModal.onclick = () => (modalContainer.style.display = "none");
}

if (openModal && modalContainer) {
  openModal.onclick = () => (modalContainer.style.display = "flex");
}

const buttons = document.querySelectorAll(".home-button");
const images = document.querySelectorAll(".image-container img");

//
if (images.length > 0) {
  images[0].classList.add("active");
}

buttons.forEach((button) => {
  button.addEventListener("mouseenter", () => {
    const targetId = button.getAttribute("data-target");

    // hide all images first
    images.forEach((img) => img.classList.remove("active"));

    // show the right image when button is hovered
    const targetImage = document.getElementById(targetId);
    if (targetImage) {
      targetImage.classList.add("active");
    }
  });
});
// modals for examiner and admin
const lecturerModal = document.getElementById("lecturer-modal-container");
const adminModal = document.getElementById("admin-modal-container");

const lecturerBtn = document.getElementById("ExaminerButton");
const adminBtn = document.getElementById("adminButton");

// open modals
if (lecturerBtn && lecturerModal) {
  lecturerBtn.onclick = () => (lecturerModal.style.display = "flex");
}
if (adminBtn && adminModal) {
  adminBtn.onclick = () => (adminModal.style.display = "flex");
}

// close modals
document.querySelectorAll(".closeModal").forEach((btn) => {
  btn.onclick = () => {
    btn.closest("section").style.display = "none";
  };
});

// close when clicking outside
window.onclick = function (event) {
  if (event.target.classList.contains("modal-container")) {
    event.target.style.display = "none";
  }
};

const hamburger = document.getElementById("hamburger");
const sidebar = document.querySelector(".sidebar");

if (hamburger && sidebar) {
  hamburger.addEventListener("click", () => {
    sidebar.classList.toggle("active");
  });

  // close sidebar if you click outside
  document.addEventListener("click", (e) => {
    if (
      !sidebar.contains(e.target) &&
      !hamburger.contains(e.target) &&
      sidebar.classList.contains("active")
    ) {
      sidebar.classList.remove("active");
    }
  });
}

// registration stuff
const registerModal = document.getElementById("register-modal-container");
const registerRoleSelect = document.getElementById("registerRole");

if (registerRoleSelect) {
  const params = new URLSearchParams(window.location.search);
  const roleParam = params.get("role");
  if (roleParam) {
    registerRoleSelect.value = roleParam;
  }
}

// open register page with role selected
document.querySelectorAll(".registerBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const role = btn.getAttribute("data-role") || "Student";
    window.location.href = `registration.html?role=${encodeURIComponent(role)}`;
  });
});

// registration form
const registerFormSubmit = document.getElementById("submitRegister");
if (registerFormSubmit) {
  registerFormSubmit.addEventListener("click", async (e) => {
    e.preventDefault();
    const username = document.getElementById("registerUsername").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirm = document.getElementById("registerConfirm").value;
    const role = registerRoleSelect ? registerRoleSelect.value : "Student";

    if (!username || !email || !password || !confirm) {
      alert("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const result = await UserAPI.register({ username, email, password, role });
      if (result.success) {
        setCurrentUser(result.user);
        if (registerModal) registerModal.style.display = "none";
        alert(`Welcome, ${username}! Account created.`);
        if (role === "Student") {
          window.location.href = "student-dashboard.html";
        } else if (role === "Examiner") {
          window.location.href = "examiner-dashboard.html";
        } else if (role === "Admin") {
          window.location.href = "admin-dashboard.html";
        }
      }
    } catch (error) {
      alert(error.message || "Registration failed. Please try again.");
    }
  });
}

// login for different roles
function getLoginInputsByRole(role) {
  if (role === "Student") {
    return {
      email: document.getElementById("studentEmail")?.value.trim() || "",
      password: document.getElementById("studentPassword")?.value || "",
    };
  }
  if (role === "Examiner") {
    return {
      email: document.getElementById("lecturerEmail")?.value.trim() || "",
      password: document.getElementById("lecturerPassword")?.value || "",
    };
  }
  return {
    email: document.getElementById("adminEmail")?.value.trim() || "",
    password: document.getElementById("adminPassword")?.value || "",
  };
}

document.querySelectorAll(".login[data-role]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const role = btn.getAttribute("data-role");
    const { email, password } = getLoginInputsByRole(role);
    if (!email || !password) {
      alert("Enter email and password.");
      return;
    }
    
    try {
      const result = await AuthAPI.login(email, password, role);
      if (result.success) {
        setCurrentUser(result.user);
        alert(`Logged in as ${result.user.role}.`);
        if (role === "Student") {
          window.location.href = "student-dashboard.html";
        } else if (role === "Examiner") {
          window.location.href = "examiner-dashboard.html";
        } else if (role === "Admin") {
          window.location.href = "admin-dashboard.html";
        }
      }
    } catch (error) {
      alert(error.message || "Invalid credentials.");
    }
  });
});

// logout button
document.querySelectorAll(".logout").forEach((logoutBtn) => {
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    clearCurrentUser();
    window.location.href = "index.html";
  });
});

// update profile card on dashboard
function updateDashboardProfileCard(user) {
  window.localStorage.setItem('profileUpdated', JSON.stringify({
    userId: user.id,
    username: user.username,
    email: user.email,
    timestamp: Date.now()
  }));
  
  // update if dashboard is open
  if (document.getElementById("student-dashboard") || document.body.id === "student-dashboard") {
    const profileCard = document.querySelector(".profile-card");
    if (profileCard) {
      const profileUsername = profileCard.querySelector("h3");
      const profileEmail = profileCard.querySelector("p");
      
      if (profileUsername) {
        profileUsername.textContent = user.username || "Username";
      }
      if (profileEmail) {
        profileEmail.textContent = user.email || "example@gmail.com";
      }
    }
  }
}

// student dashboard stuff
if (document.getElementById("student-dashboard") || document.body.id === "student-dashboard") {
  const currentUser = getCurrentUser();
  if (currentUser) {
    updateDashboardProfileCard(currentUser);
  }
  
  // update profile if changed in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === 'profileUpdated') {
      const updateData = JSON.parse(e.newValue);
      const currentUser = getCurrentUser();
      if (currentUser && String(currentUser.id) === String(updateData.userId)) {
        setCurrentUser({
          ...currentUser,
          username: updateData.username,
          email: updateData.email
        });
        updateDashboardProfileCard({
          id: currentUser.id,
          username: updateData.username,
          email: updateData.email
        });
      }
    }
  });
  
  // refresh when coming back to page
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const currentUser = getCurrentUser();
      if (currentUser) {
        UserAPI.getById(currentUser.id).then(user => {
          if (user && !user.error) {
            setCurrentUser(user);
            updateDashboardProfileCard(user);
          }
        }).catch(err => {
          console.error('Error refreshing profile:', err);
        });
      }
    }
  });
  
  // load exams
  async function loadAvailableExams() {
    const container = document.getElementById('exams-content');
    if (!container) return;
    
    try {
      const exams = await ExamAPI.getAll();
      
      // Filter exams that have questions assigned
      const examsWithQuestions = exams.filter(exam => 
        exam.question_count && exam.question_count > 0
      );
      
      if (examsWithQuestions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">No exams available at this time.</p>';
        return;
      }
      
      container.innerHTML = examsWithQuestions.map(exam => {
        const durationText = exam.duration === 1 ? 'hour' : 'hours';
        return `
          <div class="exam-card">
            <p><strong>Subject:</strong> ${exam.subject || 'N/A'}</p>
            <p><strong>Title:</strong> ${exam.title || 'N/A'}</p>
            <p><strong>Marks:</strong> ${exam.marks || 0}</p>
            <p><strong>Duration:</strong> ${exam.duration || 0} ${durationText}</p>
            <button class="view-btn" data-exam-id="${exam.id}">View Exam</button>
          </div>
        `;
      }).join('');
      
      // Add click handlers to View Exam buttons
      container.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const examId = btn.getAttribute('data-exam-id');
          openExamModal(examId);
        });
      });
    } catch (error) {
      container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">Error loading exams. Please try again.</p>';
      console.error('Error loading exams:', error);
    }
  }
  
  // load results
  async function loadStudentResults() {
    const container = document.getElementById('results-content');
    if (!container) return;
    
    if (!currentUser) {
      container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">Please log in to view your results.</p>';
      return;
    }
    
    try {
      const submissions = await SubmissionAPI.getAll(currentUser.id);
      
      if (submissions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">You have not completed any examinations yet.</p>';
        return;
      }
      
      container.innerHTML = submissions.map(submission => {
        const examSubject = submission.exam_subject || 'Unknown Subject';
        const examTitle = submission.exam_title || 'Unknown Exam';
        const score = submission.score || 0;
        
        return `
          <div class="result-item">
            <div class="result-info">
              <h4>${examSubject}</h4>
              <p>${examTitle}</p>
            </div>
            <div class="result-score">${score}</div>
          </div>
        `;
      }).join('');
    } catch (error) {
      container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">Error loading results. Please try again.</p>';
      console.error('Error loading results:', error);
    }
  }
  
  // load everything on page load
  loadAvailableExams();
  loadStudentResults();
}

// exams page
// Section switching
document.querySelectorAll('[data-section]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const section = link.getAttribute('data-section');
    
    // Update active state
    document.querySelectorAll('[data-section]').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    
    // Show/hide sections
    if (section === 'exam-management') {
      document.getElementById('exam-management-section').style.display = 'block';
      document.getElementById('question-bank-section').style.display = 'none';
    } else if (section === 'question-bank') {
      document.getElementById('exam-management-section').style.display = 'none';
      document.getElementById('question-bank-section').style.display = 'block';
    }
  });
});

// Exam form submission
const examForm = document.getElementById('exam-form');
if (examForm) {
  examForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const subject = document.getElementById('exam-subject').value.trim();
    const title = document.getElementById('exam-title').value.trim();
    const marks = parseInt(document.getElementById('exam-marks').value);
    const duration = parseInt(document.getElementById('exam-duration').value);
    const currentUser = getCurrentUser();
    
    if (!subject || !title || !marks || !duration) {
      alert('Please fill in all fields');
      return;
    }
    
    try {
      const result = await ExamAPI.create({
        subject,
        title,
        marks,
        duration,
        created_by: currentUser ? currentUser.id : null
      });
      
      if (result.success) {
        examForm.reset();
        displayExams();
        alert('Exam created successfully!');
      }
    } catch (error) {
      alert(error.message || 'Failed to create exam');
    }
  });
}

// Question form submission
const questionForm = document.getElementById('question-form');
if (questionForm) {
  questionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const questionText = document.getElementById('question-text').value.trim();
    const subject = document.getElementById('question-subject').value.trim();
    const option1 = document.getElementById('option1').value.trim();
    const option2 = document.getElementById('option2').value.trim();
    const option3 = document.getElementById('option3').value.trim();
    const option4 = document.getElementById('option4').value.trim();
    const correctAnswer = document.querySelector('input[name="correct-answer"]:checked')?.value;
    const currentUser = getCurrentUser();
    
    if (!questionText || !subject || !option1 || !option2 || !option3 || !option4 || !correctAnswer) {
      alert('Please fill in all fields and select the correct answer');
      return;
    }
    
    try {
      const result = await QuestionAPI.create({
        question: questionText,
        subject,
        option1,
        option2,
        option3,
        option4,
        correct_answer: correctAnswer,
        created_by: currentUser ? currentUser.id : null
      });
      
      if (result.success) {
        questionForm.reset();
        displayQuestions();
        alert('Question added successfully!');
      }
    } catch (error) {
      alert(error.message || 'Failed to add question');
    }
  });
}

// Display exams
async function displayExams() {
  const container = document.getElementById('exams-list-container');
  if (!container) return;
  
  try {
    const exams = await ExamAPI.getAll();
    
    if (exams.length === 0) {
      container.innerHTML = '<p>No exams created yet.</p>';
      return;
    }
    
    container.innerHTML = exams.map(exam => {
      const questionCount = exam.question_count || 0;
      return `
      <div class="exam-item">
        <h4>${exam.title}</h4>
        <div class="exam-details">
          <p><strong>Subject:</strong> ${exam.subject}</p>
          <p><strong>Marks:</strong> ${exam.marks}</p>
          <p><strong>Duration:</strong> ${exam.duration} minutes</p>
          <p><strong>Questions:</strong> ${questionCount}</p>
        </div>
        <button class="add-questions-btn" data-exam-id="${exam.id}">Add Questions</button>
      </div>
    `;
    }).join('');
    
    // Add event listeners to "Add Questions" buttons
    container.querySelectorAll('.add-questions-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const examId = btn.getAttribute('data-exam-id');
        openQuestionSelectionModal(examId);
      });
    });
  } catch (error) {
    container.innerHTML = '<p>Error loading exams. Please try again.</p>';
    console.error(error);
  }
}

// Display questions
async function displayQuestions() {
  const container = document.getElementById('questions-list-container');
  if (!container) return;
  
  try {
    const questions = await QuestionAPI.getAll();
    
    if (questions.length === 0) {
      container.innerHTML = '<p>No questions added yet.</p>';
      return;
    }
    
    container.innerHTML = questions.map(q => `
      <div class="question-item">
        <h4>${q.question}</h4>
        <p><strong>Subject:</strong> ${q.subject}</p>
        <div class="question-details">
          <p><strong>Option 1:</strong> ${q.option1} ${q.correct_answer === 'option1' ? '✓ (Correct)' : ''}</p>
          <p><strong>Option 2:</strong> ${q.option2} ${q.correct_answer === 'option2' ? '✓ (Correct)' : ''}</p>
          <p><strong>Option 3:</strong> ${q.option3} ${q.correct_answer === 'option3' ? '✓ (Correct)' : ''}</p>
          <p><strong>Option 4:</strong> ${q.option4} ${q.correct_answer === 'option4' ? '✓ (Correct)' : ''}</p>
        </div>
      </div>
    `).join('');
  } catch (error) {
    container.innerHTML = '<p>Error loading questions. Please try again.</p>';
    console.error(error);
  }
}

// Open question selection modal
async function openQuestionSelectionModal(examId) {
  try {
    const exam = await ExamAPI.getById(examId);
    if (!exam) {
      alert('Exam not found');
      return;
    }
    
    const questions = await QuestionAPI.getAll(exam.subject);
    const matchingQuestions = questions.filter(q => q.subject.toLowerCase() === exam.subject.toLowerCase());
    
    if (matchingQuestions.length === 0) {
      alert(`No questions found for subject "${exam.subject}". Please create questions for this subject first.`);
      return;
    }
    
    // Get current exam questions
    const currentQuestionIds = exam.questions ? exam.questions.map(q => q.id.toString()) : [];
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'question-selection-modal';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Add Questions to: ${exam.title}</h3>
          <button class="close-modal">&times;</button>
        </div>
        <div class="modal-body">
          <p><strong>Subject:</strong> ${exam.subject}</p>
          <p>Select questions to add to this exam:</p>
          <div class="questions-selection-list">
            ${matchingQuestions.map(q => {
              const isSelected = currentQuestionIds.includes(q.id.toString());
              return `
                <div class="question-selection-item">
                  <input type="checkbox" id="q-${q.id}" value="${q.id}" ${isSelected ? 'checked' : ''}>
                  <label for="q-${q.id}">
                    <strong>${q.question}</strong>
                    <div class="question-options-preview">
                      <span>A. ${q.option1}</span>
                      <span>B. ${q.option2}</span>
                      <span>C. ${q.option3}</span>
                      <span>D. ${q.option4}</span>
                    </div>
                  </label>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn">Cancel</button>
          <button class="save-questions-btn" data-exam-id="${examId}">Save Questions</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal handlers
    modal.querySelector('.close-modal').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    
    modal.querySelector('.cancel-btn').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    
    // Save questions handler
    modal.querySelector('.save-questions-btn').addEventListener('click', async () => {
      const selectedQuestions = Array.from(modal.querySelectorAll('input[type="checkbox"]:checked'))
        .map(cb => cb.value);
      
      try {
        await ExamAPI.updateQuestions(examId, selectedQuestions);
        displayExams(); // Refresh display
        alert(`Successfully added ${selectedQuestions.length} question(s) to the exam!`);
        document.body.removeChild(modal);
      } catch (error) {
        alert(error.message || 'Failed to update exam questions');
      }
    });
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
  } catch (error) {
    alert(error.message || 'Failed to load exam data');
  }
}

// Load exams and questions on page load
if (document.body.id === 'exams-page') {
  displayExams();
  displayQuestions();
}

// examiner dashboard submissions
if (document.body.id === 'examiner-dashboard') {
  // Load and display student submissions
  async function loadSubmissions() {
    const container = document.querySelector('.submissions-brief-container');
    const answersList = document.querySelector('.student-answers ul');
    
    if (!container) return;
    
    try {
      const submissions = await SubmissionAPI.getAll();
      
      if (submissions.length === 0) {
        container.innerHTML = '<p>No submissions yet.</p>';
        if (answersList) {
          answersList.innerHTML = '<p>No submissions yet.</p>';
        }
        return;
      }
      
      container.innerHTML = submissions.map(submission => {
        const examTitle = submission.exam_title || 'Unknown Exam';
        const studentName = submission.student_name || 'Unknown Student';
        const totalMarks = submission.total_marks || 0;
        
        return `
          <div class="submissions-brief-content" data-submission-id="${submission.id}">
            <h3>${studentName}</h3>
            <p><strong>${examTitle}</strong></p>
            <div>${submission.score || 0} / ${totalMarks}</div>
          </div>
        `;
      }).join('');
      
      // Show initial message if there are submissions but none selected
      if (answersList) {
        answersList.innerHTML = '<li style="text-align: center; padding: 2em; color: #666; font-style: italic;">Click on a submission to view marks</li>';
      }
      
      // Add click handlers
      container.querySelectorAll('.submissions-brief-content').forEach(item => {
        item.addEventListener('click', () => {
          const submissionId = item.getAttribute('data-submission-id');
          displayStudentAnswers(submissionId, submissions);
          
          // Update active state
          container.querySelectorAll('.submissions-brief-content').forEach(i => i.classList.remove('active'));
          item.classList.add('active');
        });
      });
    } catch (error) {
      container.innerHTML = '<p>Error loading submissions. Please try again.</p>';
      console.error(error);
    }
  }
  
  // Display student answers for a submission
  async function displayStudentAnswers(submissionId, submissions) {
    const submission = submissions.find(s => s.id == submissionId);
    
    if (!submission) {
      return;
    }
    
    const answersList = document.querySelector('.student-answers ul');
    if (!answersList) return;
    
    try {
      const exam = await ExamAPI.getById(submission.exam_id);
      if (!exam || !exam.questions) {
        answersList.innerHTML = '<li>No questions found for this exam.</li>';
        return;
      }
      
      answersList.innerHTML = exam.questions.map((question, index) => {
        const studentAnswer = submission.answers && submission.answers[question.id];
        const correctAnswer = question.correct_answer;
        const isCorrect = studentAnswer === correctAnswer;
        const answerClass = isCorrect ? 'correctAnswer' : 'incorrectAnswer';
        
        // Get the actual answer text
        let answerText = 'Not answered';
        if (studentAnswer) {
          const answerKey = studentAnswer;
          if (question[answerKey]) {
            answerText = question[answerKey];
          }
        }
        
        // Get correct answer text
        const correctAnswerText = question[correctAnswer] || correctAnswer;
        
        return `
          <li>
            Question ${index + 1}: ${question.question}
            <br>
            <span class="${answerClass}">Student Answer: ${answerText}</span>
            ${!isCorrect ? `<br><span style="color: #27ae60;">Correct Answer: ${correctAnswerText}</span>` : ''}
          </li>
        `;
      }).join('');
    } catch (error) {
      answersList.innerHTML = '<li>Error loading answers. Please try again.</li>';
      console.error(error);
    }
  }
  
  // Initialize on page load
  loadSubmissions();
}

// student profile page
if (document.body.id === 'student-profile') {
  // Load current user data
  async function loadProfileData() {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
      alert('Please log in to view your profile.');
      window.location.href = 'index.html';
      return;
    }
    
    try {
      const user = await UserAPI.getById(currentUser.id);
      if (user) {
        document.getElementById('profile-username').value = user.username || '';
        document.getElementById('profile-email').value = user.email || '';
      }
    } catch (error) {
      alert('Error loading profile data');
      console.error(error);
    }
  }
  
  // Profile form submission
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('profile-username').value.trim();
      const email = document.getElementById('profile-email').value.trim();
      const currentUser = getCurrentUser();
      
      if (!username || !email) {
        alert('Please fill in all fields');
        return;
      }
      
      if (!currentUser) {
        alert('Please log in to update your profile.');
        return;
      }
      
      try {
        // Check if email/username exists (excluding current user)
        const allUsers = await UserAPI.getAll();
        // Use loose comparison to handle string/number ID differences
        const emailExists = allUsers.some(u => 
          String(u.id) !== String(currentUser.id) && 
          u.email.toLowerCase() === email.toLowerCase()
        );
        if (emailExists) {
          alert('Email is already in use by another account.');
          return;
        }
        
        const usernameExists = allUsers.some(u => 
          String(u.id) !== String(currentUser.id) && 
          u.username.toLowerCase() === username.toLowerCase()
        );
        if (usernameExists) {
          alert('Username is already in use by another account.');
          return;
        }
        
        // Update profile via API
        const result = await UserAPI.update({
          id: currentUser.id,
          username,
          email
        });
        
        if (result.success && result.user) {
          // Update session with new user data
          setCurrentUser(result.user);
          
          // Update profile card on dashboard if it's open
          updateDashboardProfileCard(result.user);
          
          alert('Profile updated successfully!');
        } else {
          throw new Error(result.error || 'Failed to update profile');
        }
      } catch (error) {
        const errorMessage = error.message || 'Error updating profile';
        alert(`Error updating profile: ${errorMessage}`);
        console.error('Profile update error:', error);
      }
    });
  }
  
  // Password reset form submission
  const passwordForm = document.getElementById('password-form');
  if (passwordForm) {
    passwordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById('current-password').value;
      const newPassword = document.getElementById('new-password').value;
      const confirmPassword = document.getElementById('confirm-password').value;
      const currentUser = getCurrentUser();
      
      if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Please fill in all fields');
        return;
      }
      
      if (newPassword !== confirmPassword) {
        alert('New passwords do not match');
        return;
      }
      
      if (newPassword.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }
      
      if (!currentUser) {
        alert('Please log in to change your password.');
        return;
      }
      
      try {
        // Verify current password by attempting login
        await AuthAPI.login(currentUser.email, currentPassword, currentUser.role);
        
        // Note: Password update API endpoint would need to be added
        alert('Password change functionality requires API endpoint. Please contact administrator.');
        passwordForm.reset();
      } catch (error) {
        alert('Current password is incorrect');
      }
    });
  }
  
  // Load profile data on page load
  loadProfileData();
}

// student exams page
if (document.body.id === 'student-exams') {
  async function loadAvailableExams() {
    const container = document.getElementById('exams-list-container');
    
    if (!container) return;
    
    try {
      const exams = await ExamAPI.getAll();
      
      // Filter exams that have questions assigned
      const examsWithQuestions = exams.filter(exam => 
        exam.question_count && exam.question_count > 0
      );
      
      if (examsWithQuestions.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>There are no exams available at this time.</p>
          </div>
        `;
        return;
      }
      
      container.innerHTML = examsWithQuestions.map(exam => {
        const durationText = exam.duration === 1 ? 'hour' : 'hours';
        return `
          <div class="exam-card">
            <p><strong>Subject:</strong> ${exam.subject || 'N/A'}</p>
            <p><strong>Title:</strong> ${exam.title || 'N/A'}</p>
            <p><strong>Total Marks:</strong> ${exam.marks || 0}</p>
            <p><strong>Duration:</strong> ${exam.duration || 0} ${durationText}</p>
            <p><strong>Questions:</strong> ${exam.question_count || 0}</p>
            <button class="view-btn" data-exam-id="${exam.id}">Start Exam</button>
          </div>
        `;
      }).join('');
      
      // Add click handlers to View Exam buttons
      container.querySelectorAll('.view-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const examId = btn.getAttribute('data-exam-id');
          openExamModal(examId);
        });
      });
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading exams. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  // Load exams on page load
  loadAvailableExams();
}

// student results page
if (document.body.id === 'student-results') {
  async function loadStudentResults() {
    const currentUser = getCurrentUser();
    const container = document.getElementById('results-list-container');
    
    if (!container) return;
    
    if (!currentUser) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Please log in to view your results.</p>
        </div>
      `;
      return;
    }
    
    try {
      const submissions = await SubmissionAPI.getAll(currentUser.id);
      
      if (submissions.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>You have not completed any examinations yet.</p>
          </div>
        `;
        return;
      }
      
      container.innerHTML = submissions.map(submission => {
        const examTitle = submission.exam_title || 'Unknown Exam';
        const examSubject = submission.exam_subject || 'Unknown Subject';
        const totalMarks = submission.total_marks || 0;
        const percentage = totalMarks > 0 ? ((submission.score / totalMarks) * 100).toFixed(1) : 0;
        
        return `
          <div class="result-item">
            <div class="result-info">
              <h4>${examSubject}</h4>
              <p>${examTitle}</p>
              <p style="font-size: 0.9rem; color: #666;">Score: ${submission.score} / ${totalMarks} (${percentage}%)</p>
            </div>
            <div class="result-score">
              ${submission.score}
            </div>
          </div>
        `;
      }).join('');
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading results. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  // Load results on page load
  loadStudentResults();
}

// examiner results page
if (document.body.id === 'examiner-results') {
  async function loadAllResults() {
    const container = document.getElementById('results-container');
    
    if (!container) return;
    
    try {
      const submissions = await SubmissionAPI.getAll();
      
      if (submissions.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>No student submissions have been received yet.</p>
          </div>
        `;
        return;
      }
      
      container.innerHTML = submissions.map(submission => {
        const examTitle = submission.exam_title || 'Unknown Exam';
        const examSubject = submission.exam_subject || 'Unknown Subject';
        const studentName = submission.student_name || 'Unknown Student';
        const studentEmail = submission.student_email || 'N/A';
        const totalMarks = submission.total_marks || 0;
        const percentage = totalMarks > 0 ? ((submission.score / totalMarks) * 100).toFixed(1) : 0;
        const submittedDate = submission.submitted_at;
        const dateStr = submittedDate ? new Date(submittedDate).toLocaleDateString() : 'N/A';
        
        return `
          <div class="result-item">
            <div class="result-info">
              <h4>${examSubject} - ${examTitle}</h4>
              <p><strong>Student:</strong> ${studentName} (${studentEmail})</p>
              <p><strong>Submitted:</strong> ${dateStr}</p>
              <p style="font-size: 0.9rem; color: #666;"><strong>Score:</strong> ${submission.score} / ${totalMarks} (${percentage}%)</p>
            </div>
            <div class="result-score">
              ${submission.score}
            </div>
          </div>
        `;
      }).join('');
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading results. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  // Load results on page load
  loadAllResults();
}

// admin users page
if (document.body.id === 'admin-users') {
  async function loadUsers() {
    const container = document.getElementById('users-container');
    
    if (!container) return;
    
    try {
      const users = await UserAPI.getAll();
      const currentUser = getCurrentUser();
      
      // Filter out the current admin user (don't allow deleting yourself)
      const displayUsers = users.filter(u => !currentUser || u.id != currentUser.id);
      
      if (displayUsers.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>No users registered yet.</p>
          </div>
        `;
        return;
      }
      
      // Sort users by role, then by name
      const sortedUsers = [...displayUsers].sort((a, b) => {
        if (a.role !== b.role) {
          const roleOrder = { 'Admin': 0, 'Examiner': 1, 'Student': 2 };
          return (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99);
        }
        return (a.username || '').localeCompare(b.username || '');
      });
      
      container.innerHTML = sortedUsers.map(user => {
        const isAdmin = user.role === 'Admin';
        return `
          <div class="userinfo" data-user-id="${user.id}">
            <div class="user-details">
              <div class="user-name">${user.username || 'N/A'}</div>
              <div class="user-email">${user.email || 'N/A'}</div>
              <div class="user-role">${user.role || 'N/A'}</div>
            </div>
            ${isAdmin ? '<span style="color: #999; font-style: italic;">Cannot remove</span>' : `<button class="remove-user-btn" data-user-id="${user.id}">Remove</button>`}
          </div>
        `;
      }).join('');
      
      // Add event listeners for remove buttons
      container.querySelectorAll('.remove-user-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const userId = btn.getAttribute('data-user-id');
          removeUser(userId);
        });
      });
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading users. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  async function removeUser(userId) {
    if (!confirm('Are you sure you want to remove this user? This action cannot be undone.')) {
      return;
    }
    
    try {
      await UserAPI.delete(userId);
      alert('User removed successfully!');
      loadUsers(); // Refresh the list
    } catch (error) {
      alert(error.message || 'Failed to remove user');
    }
  }
  
  // Load users on page load
  loadUsers();
}

// admin dashboard
if (document.body.id === 'admin-dashboard') {
  // Update student and examiner counts
  async function updateCounts() {
    try {
      const users = await UserAPI.getAll();
      const studentCount = users.filter(u => u.role === 'Student').length;
      const examinerCount = users.filter(u => u.role === 'Examiner').length;
      
      const studentCountEl = document.getElementById('studentCount');
      const examinerCountEl = document.getElementById('examinerCount');
      
      if (studentCountEl) {
        studentCountEl.textContent = studentCount;
      }
      if (examinerCountEl) {
        examinerCountEl.textContent = examinerCount;
      }
    } catch (error) {
      console.error('Error loading counts:', error);
    }
  }
  
  // Load subjects and exams
  async function loadSubjectsAndExams() {
    try {
      const exams = await ExamAPI.getAll();
      const subjectsContent = document.querySelector('.subjects-content');
      const examsContent = document.querySelector('.exams-content-admin');
      
      // Get unique subjects
      const subjects = [...new Set(exams.map(e => e.subject).filter(s => s))];
      
      if (subjectsContent) {
        if (subjects.length === 0) {
          subjectsContent.innerHTML = '<p style="text-align: center; color: #666; padding: 1em;">No subjects created yet.</p>';
        } else {
          subjectsContent.innerHTML = subjects.map(subject => `
            <div>${subject}</div>
          `).join('');
        }
      }
      
      if (examsContent) {
        if (exams.length === 0) {
          examsContent.innerHTML = '<p style="text-align: center; color: #666; padding: 1em;">No exams created yet.</p>';
        } else {
          examsContent.innerHTML = exams.map(exam => `
            <div>
              <strong>${exam.title || 'Untitled Exam'}</strong> - ${exam.subject || 'No Subject'}
            </div>
          `).join('');
        }
      }
    } catch (error) {
      console.error('Error loading subjects and exams:', error);
    }
  }
  
  // Initialize on page load
  updateCounts();
  loadSubjectsAndExams();
}

// admin subjects page
if (document.body.id === 'admin-subjects') {
  // Load all subjects from exams
  async function loadSubjects() {
    const container = document.getElementById('subjects-container');
    
    if (!container) return;
    
    try {
      const exams = await ExamAPI.getAll();
      
      // Get unique subjects from exams
      const subjects = [...new Set(exams.map(e => e.subject).filter(s => s))];
      
      if (subjects.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>No subjects created yet.</p>
          </div>
        `;
        return;
      }
      
      // Sort subjects alphabetically
      const sortedSubjects = [...subjects].sort();
      
      container.innerHTML = sortedSubjects.map(subject => {
        // Check if subject is used in any exams
        const examsUsingSubject = exams.filter(e => e.subject === subject);
        const canRemove = examsUsingSubject.length === 0;
        
        return `
          <div class="subject-item" data-subject="${subject}">
            <div class="subject-name">${subject}</div>
            <div style="display: flex; align-items: center; gap: 1em;">
              <span style="color: #666; font-size: 0.9rem;">Used in ${examsUsingSubject.length} exam(s)</span>
              <button class="remove-subject-btn" data-subject="${subject}" ${!canRemove ? 'disabled' : ''}>
                ${canRemove ? 'Remove' : 'In Use'}
              </button>
            </div>
          </div>
        `;
      }).join('');
      
      // Add event listeners for remove buttons
      container.querySelectorAll('.remove-subject-btn:not(:disabled)').forEach(btn => {
        btn.addEventListener('click', () => {
          const subject = btn.getAttribute('data-subject');
          removeSubject(subject);
        });
      });
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading subjects. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  function removeSubject(subject) {
    if (!confirm(`Are you sure you want to remove "${subject}"? This action cannot be undone.`)) {
      return;
    }
    
    // Subjects are derived from exams, so we can't actually remove them
    // This is just for display purposes - subjects exist as long as exams reference them
    alert('Note: Subjects are automatically managed based on exams. Remove all exams for a subject to remove it.');
    loadSubjects(); // Refresh
  }
  
  // Add subject form handler
  const addSubjectForm = document.getElementById('add-subject-form');
  if (addSubjectForm) {
    addSubjectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subjectName = document.getElementById('subject-name').value.trim();
      
      if (!subjectName) {
        alert('Please enter a subject name');
        return;
      }
      
      try {
        await SubjectAPI.create(subjectName);
        alert(`Subject "${subjectName}" created successfully!`);
        addSubjectForm.reset();
        loadSubjects();
      } catch (error) {
        alert(error.message || 'Failed to create subject');
      }
    });
  }
  
  // Load subjects on page load
  loadSubjects();
}

// admin exams page
if (document.body.id === 'admin-exams') {
  async function loadAllExams() {
    const container = document.getElementById('exams-container');
    
    if (!container) return;
    
    try {
      const exams = await ExamAPI.getAll();
      
      if (exams.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>No exams have been created yet.</p>
          </div>
        `;
        return;
      }
      
      container.innerHTML = exams.map(exam => {
        const examinerName = exam.created_by_name || 'Unknown';
        const questionCount = exam.question_count || 0;
        const durationText = exam.duration === 1 ? 'hour' : 'hours';
        const createdDate = exam.created_at ? new Date(exam.created_at).toLocaleDateString() : 'N/A';
        
        return `
          <div class="exam-overview-item">
            <h4>${exam.title || 'Untitled Exam'}</h4>
            <p><strong>Subject:</strong> ${exam.subject || 'N/A'}</p>
            <p><strong>Created by:</strong> ${examinerName}</p>
            <div class="exam-meta">
              <span><strong>Total Marks:</strong> ${exam.marks || 0}</span>
              <span><strong>Duration:</strong> ${exam.duration || 0} ${durationText}</span>
              <span><strong>Questions:</strong> ${questionCount}</span>
              <span><strong>Created:</strong> ${createdDate}</span>
            </div>
          </div>
        `;
      }).join('');
    } catch (error) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Error loading exams. Please try again.</p>
        </div>
      `;
      console.error(error);
    }
  }
  
  // Load exams on page load
  loadAllExams();
}

// exam modal stuff
let currentExam = null;

// open exam modal
async function openExamModal(examId) {
  const modal = document.getElementById('exam-modal');
  if (!modal) return;
  
  try {
    // Load exam details
    const exam = await ExamAPI.getById(examId);
    if (!exam || exam.error) {
      alert('Exam not found');
      return;
    }
    
    if (!exam.questions || exam.questions.length === 0) {
      alert('This exam has no questions assigned yet.');
      return;
    }
    
    currentExam = exam;
    
    // Show exam info
    document.getElementById('exam-modal-title').textContent = exam.title || 'Exam';
    document.getElementById('exam-subject').textContent = exam.subject || 'N/A';
    document.getElementById('exam-title').textContent = exam.title || 'N/A';
    document.getElementById('exam-duration').textContent = `${exam.duration} ${exam.duration === 1 ? 'hour' : 'hours'}`;
    document.getElementById('exam-marks').textContent = exam.marks || 0;
    
    // Show info section, hide questions and results
    document.getElementById('exam-info').style.display = 'block';
    document.getElementById('exam-questions-container').style.display = 'none';
    document.getElementById('exam-results').style.display = 'none';
    
    // Show modal
    modal.style.display = 'flex';
  } catch (error) {
    alert('Error loading exam: ' + error.message);
    console.error(error);
  }
}

// Start exam
function startExam() {
  if (!currentExam || !currentExam.questions) return;
  
  // Hide info, show questions
  document.getElementById('exam-info').style.display = 'none';
  document.getElementById('exam-questions-container').style.display = 'block';
  
  // Display questions
  const questionsList = document.getElementById('questions-list');
  questionsList.innerHTML = currentExam.questions.map((question, index) => {
    return `
      <div class="question-item">
        <h4>Question ${index + 1}: ${question.question}</h4>
        <div class="question-options">
          <label class="question-option">
            <input type="radio" name="question_${question.id}" value="option1">
            <span>${question.option1}</span>
          </label>
          <label class="question-option">
            <input type="radio" name="question_${question.id}" value="option2">
            <span>${question.option2}</span>
          </label>
          <label class="question-option">
            <input type="radio" name="question_${question.id}" value="option3">
            <span>${question.option3}</span>
          </label>
          <label class="question-option">
            <input type="radio" name="question_${question.id}" value="option4">
            <span>${question.option4}</span>
          </label>
        </div>
      </div>
    `;
  }).join('');
  
  // radio button listeners
  questionsList.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', function() {
      const option = this.closest('.question-option');
      option.classList.add('selected');
      // remove selected from other options
      option.parentElement.querySelectorAll('.question-option').forEach(opt => {
        if (opt !== option) opt.classList.remove('selected');
      });
    });
  });
}

// Submit exam
async function submitExam() {
  if (!currentExam) return;
  
  const currentUser = getCurrentUser();
  if (!currentUser) {
    alert('Please log in to submit the exam.');
    return;
  }
  
  // get all answers
  const answers = {};
  currentExam.questions.forEach(question => {
    const selected = document.querySelector(`input[name="question_${question.id}"]:checked`);
    if (selected) {
      answers[question.id] = selected.value;
    }
  });
  
  // disable button while submitting
  const submitBtn = document.getElementById('submit-exam-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';
  
  try {
    const result = await SubmissionAPI.submit(currentExam.id, currentUser.id, answers);
    
    if (result.success) {
      showExamResults(result);
    } else {
      throw new Error(result.error || 'Failed to submit exam');
    }
  } catch (error) {
    alert('Error submitting exam: ' + error.message);
    console.error(error);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Exam';
  }
}

// show results after exam
function showExamResults(result) {
  document.getElementById('exam-questions-container').style.display = 'none';
  document.getElementById('exam-results').style.display = 'block';
  
  const resultsContent = document.getElementById('results-content-modal');
  const score = result.submission?.score || result.score || 0;
  const totalMarks = currentExam.marks || 0;
  const percentage = totalMarks > 0 ? ((score / totalMarks) * 100).toFixed(1) : 0;
  
  // count how many answered and correct
  let answered = 0;
  let correct = 0;
  
  if (currentExam && currentExam.questions) {
    currentExam.questions.forEach(question => {
      const selected = document.querySelector(`input[name="question_${question.id}"]:checked`);
      if (selected) {
        answered++;
        if (selected.value === question.correct_answer) {
          correct++;
        }
      }
    });
  }
  
  resultsContent.innerHTML = `
    <div class="result-score-display">${score} / ${totalMarks}</div>
    <div class="result-details">
      <p><strong>Percentage:</strong> ${percentage}%</p>
      <p><strong>Total Questions:</strong> ${currentExam.questions.length}</p>
      <p><strong>Answered:</strong> ${answered}</p>
      <p><strong>Correct:</strong> ${correct}</p>
    </div>
  `;
  
  // refresh dashboard results
  setTimeout(() => {
    if (document.body.id === 'student-dashboard') {
      const currentUser = getCurrentUser();
      if (currentUser) {
        refreshDashboardResults();
      }
    }
  }, 1000);
}

// refresh results on dashboard
async function refreshDashboardResults() {
  const container = document.getElementById('results-content');
  if (!container) return;
  
  const currentUser = getCurrentUser();
  if (!currentUser) {
    container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">Please log in to view your results.</p>';
    return;
  }
  
  try {
    const submissions = await SubmissionAPI.getAll(currentUser.id);
    
    if (submissions.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">You have not completed any examinations yet.</p>';
      return;
    }
    
    container.innerHTML = submissions.map(submission => {
      const examSubject = submission.exam_subject || 'Unknown Subject';
      const examTitle = submission.exam_title || 'Unknown Exam';
      const score = submission.score || 0;
      
      return `
        <div class="result-item">
          <div class="result-info">
            <h4>${examSubject}</h4>
            <p>${examTitle}</p>
          </div>
          <div class="result-score">${score}</div>
        </div>
      `;
    }).join('');
  } catch (error) {
    container.innerHTML = '<p style="text-align: center; color: #666; padding: 2em;">Error loading results. Please try again.</p>';
    console.error('Error loading results:', error);
  }
}

// close exam modal
function closeExamModal() {
  const modal = document.getElementById('exam-modal');
  if (modal) {
    modal.style.display = 'none';
  }
  
  currentExam = null;
}

// exam modal event listeners
document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('start-exam-btn');
  if (startBtn) {
    startBtn.addEventListener('click', startExam);
  }
  
  const submitBtn = document.getElementById('submit-exam-btn');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitExam);
  }
  
  document.querySelectorAll('.close-exam-modal').forEach(btn => {
    btn.addEventListener('click', closeExamModal);
  });
  
  const closeResultsBtn = document.getElementById('close-exam-results');
  if (closeResultsBtn) {
    closeResultsBtn.addEventListener('click', closeExamModal);
  }
  
  // close when clicking outside
  const modal = document.getElementById('exam-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeExamModal();
      }
    });
  }
});