/**
 * DeeplySky Music Academy - Main Application Controller
 * Version 5.0.1
 */

// ── Obfuscated admin credentials (base64) ──────────────────────────────
// Decode: atob('aW1hbmlyaWhvZGFyaXVzQGdtYWlsLmNvbQ==') → imanirihodarius@gmail.com
// Decode: atob('RGVlcHNreUAyMDI2')                     → Deepsky@2026
const _AC = 'aW1hbmlyaWhvZGFyaXVzQGdtYWlsLmNvbQ==';
const _AP = 'RGVlcHNreUAyMDI2';

class MusicAcademyApp {
  constructor() {
    this.currentStep = 1;
    this.currentUser = null; 
    this.isAdmin = false;
    
    // Form selections
    this.selectedCourse = '';
    this.selectedMelodic = '';

    // Mobile Navigation state
    this.mobileMenuOpen = false;

    // MoMo payment simulation variables
    this.currentMoMoResolve = null;
    this.currentMoMoReject = null;
    this.currentMoMoAmount = 0;
    this.currentMoMoPurpose = '';

    // Exam state
    this.currentExamQuestions = [];

    // Theme: 'dark' (default) or 'light'
    this.theme = localStorage.getItem('deeplysky_theme') || 'dark';

    // Language: 'en' (default) or 'rw'
    this.lang = localStorage.getItem('deeplysky_lang') || 'en';

    this.init();
  }

  init() {
    // Apply persisted theme & language
    this.applyTheme(this.theme);
    this.applyLanguage(this.lang);

    // Start canvas visuals if container exists
    if (typeof window.initVisuals === 'function') {
      window.initVisuals('bg-canvas');
    }

    // Scroll header detector
    window.addEventListener('scroll', () => {
      const header = document.getElementById('header');
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });

    // Populate dashboard details on load
    this.renderHomepageCourses();
    this.renderHomepageAnnouncements();

    // Check sessions (read IDs/status from localStorage, details from Database)
    const savedUserId = localStorage.getItem('deeplysky_session_user_id');
    if (savedUserId) {
      const student = db.getStudentById(savedUserId);
      if (student) {
        this.currentUser = student;
        this.navigate('student-dashboard');
      } else {
        localStorage.removeItem('deeplysky_session_user_id');
      }
    }

    const savedAdmin = localStorage.getItem('deeplysky_session_admin');
    if (savedAdmin === 'true') {
      this.isAdmin = true;
      this.navigate('admin-dashboard');
    }

    // Badge updates in background
    this.updateAdminBadges();
  }

  // --- THEME TOGGLE (Dark / Light) ---
  toggleTheme() {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('deeplysky_theme', this.theme);
    this.applyTheme(this.theme);
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-role="theme-toggle"]').forEach(btn => {
      btn.innerHTML = theme === 'dark'
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
      btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    });
  }

  // --- LANGUAGE TOGGLE (English / Kinyarwanda) ---
  toggleLanguage() {
    this.lang = this.lang === 'en' ? 'rw' : 'en';
    localStorage.setItem('deeplysky_lang', this.lang);
    this.applyLanguage(this.lang);
  }

  applyLanguage(lang) {
    document.querySelectorAll('[data-role="lang-toggle"]').forEach(btn => {
      btn.innerText = lang === 'en' ? 'RW 🇷🇼' : 'EN 🇬🇧';
      btn.title = lang === 'en' ? 'Hindura Ururimi → Kinyarwanda' : 'Switch Language → English';
    });
    // Translate all elements with data-en / data-rw attributes
    document.querySelectorAll('[data-en]').forEach(el => {
      el.textContent = lang === 'rw' ? (el.getAttribute('data-rw') || el.getAttribute('data-en')) : el.getAttribute('data-en');
    });
  }

  // --- RESPONSIVE MOBILE NAV BAR ---
  toggleMobileMenu() {
    const navLinks = document.getElementById('nav-menu-links');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileBtns = document.querySelector('.mobile-only-btns');

    this.mobileMenuOpen = !this.mobileMenuOpen;

    if (this.mobileMenuOpen) {
      navLinks.classList.add('active');
      mobileBtn.classList.add('active');
      if (mobileBtns) mobileBtns.style.display = 'flex';
    } else {
      navLinks.classList.remove('active');
      mobileBtn.classList.remove('active');
      if (mobileBtns) mobileBtns.style.display = 'none';
    }
  }

  closeMobileMenu() {
    if (this.mobileMenuOpen) {
      this.toggleMobileMenu();
    }
  }

  // --- GENERAL NAVIGATION & ROUTING ---
  navigate(viewName) {
    this.closeMobileMenu();
    const mainView = document.getElementById('main-view');
    const studentView = document.getElementById('student-portal-view');
    const adminView = document.getElementById('admin-portal-view');

    // Reset navbar active statuses
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));

    // Handle admin security timer cleanups
    this.clearAdminSessionTimer();

    if (viewName === 'home') {
      mainView.style.display = 'block';
      studentView.style.display = 'none';
      adminView.style.display = 'none';
      
      this.renderHomepageCourses();
      this.renderHomepageAnnouncements();
    } else if (viewName === 'student-dashboard') {
      if (!this.currentUser) {
        this.openModal('login-modal');
        return;
      }
      mainView.style.display = 'none';
      studentView.style.display = 'block';
      adminView.style.display = 'none';
      this.renderStudentDashboard();
    } else if (viewName === 'admin-dashboard') {
      if (!this.isAdmin) {
        this.openModal('admin-login-modal');
        return;
      }
      mainView.style.display = 'none';
      studentView.style.display = 'none';
      adminView.style.display = 'block';
      this.renderAdminDashboard();
      // Admin session timer DISABLED — admin stays logged in indefinitely
    }
  }

  scrollToSection(id) {
    this.navigate('home');
    setTimeout(() => {
      const elem = document.getElementById(id);
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }

  // --- MODALS TOGGLER ---
  openModal(id) {
    this.closeMobileMenu();
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('active');
      if (id === 'apply-modal') {
        this.resetApplyForm();
      } else if (id === 'register-modal') {
        this.resetRegisterForm();
      } else if (id === 'enrollment-course-modal') {
        this.populateEnrollmentCourses();
      }
    }
  }

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('active');
    }
  }

  closeModalOnOutsideClick(e, id) {
    if (e.target.id === id) {
      this.closeModal(id);
    }
  }

  // --- PASSWORD EYE TOGGLE (SVG open ↔ off) ---
  togglePassword(inputId, btnElement) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';

    // Swap SVG icons inside the button
    const eyeOpen = btnElement.querySelector('.eye-open');
    const eyeOff  = btnElement.querySelector('.eye-off');
    if (eyeOpen) eyeOpen.style.display = isHidden ? 'none'   : '';
    if (eyeOff)  eyeOff.style.display  = isHidden ? ''       : 'none';

    // Colour hint: blue when visible, muted when hidden
    btnElement.style.color = isHidden ? 'var(--sky-blue)' : 'var(--text-secondary)';
  }

  // --- INTERACTIVE SELECTION COMPONENT ---
  selectOption(element, category, value) {
    let containerId = '';
    if (category === 'app-course') {
      containerId = 'step-course-cards';
      this.selectedCourse = value;
      document.getElementById('app-course-val').value = value;
    } else if (category === 'app-melodic') {
      containerId = 'step-melodic-cards';
      this.selectedMelodic = value;
      document.getElementById('app-melodic-val').value = value;
    }

    const cards = document.querySelectorAll(`#${containerId} .selectable-card`);
    cards.forEach(c => c.classList.remove('selected'));
    element.classList.add('selected');
  }

  // --- FILE BASE64 PREVIEW HANDLER ---
  handleFilePreview(input, previewId, pdfLabelId = '') {
    const file = input.files[0];
    const preview = document.getElementById(previewId);
    const pdfLabel = pdfLabelId ? document.getElementById(pdfLabelId) : null;
    
    if (file) {
      if (file.type === 'application/pdf') {
        if (preview) preview.classList.remove('active');
        if (pdfLabel) {
          pdfLabel.style.display = 'block';
          pdfLabel.innerText = `📄 ${file.name} Loaded`;
        }
        // Save placeholder text or file name for PDF simulation
        input.setAttribute('data-base64', 'data:application/pdf;base64,PDF_PLACEHOLDER');
      } else {
        if (pdfLabel) pdfLabel.style.display = 'none';
        const reader = new FileReader();
        reader.onload = function(e) {
          if (preview) {
            preview.src = e.target.result;
            preview.classList.add('active');
          }
          input.setAttribute('data-base64', e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  }

  // --- DYNAMIC COURSE POPULATORS ---
  populateWizardCourses() {
    const container = document.getElementById('step-course-cards');
    if (!container) return;
    const courses = db.getCourses();
    const subtitleMap = {
      solfage: 'Theory & Sight',
      piano: 'Keyboard',
      guitar: 'Strings',
      violine: 'Strings',
      tolomplet: 'Trumpet / Brass',
      drooms: 'Drums'
    };
    container.innerHTML = courses.map(c => {
      const subtitle = subtitleMap[c.id] || 'Instrument';
      return `
        <div class="selectable-card" onclick="app.selectOption(this, 'app-course', '${c.id}')">
          <div class="card-title">${c.name}</div>
          <div class="card-subtitle">${subtitle}</div>
        </div>
      `;
    }).join('');
  }

  populateEnrollmentCourses() {
    const select = document.getElementById('enroll-course-select');
    if (!select) return;
    const courses = db.getCourses();
    select.innerHTML = courses.map(c => `
      <option value="${c.id}">${c.name} (${c.price.toLocaleString()} FRW for ${c.duration})</option>
    `).join('');
    this.updateEnrollmentPriceDisplay();
  }

  // --- MULTI-STEP APPLY FORM WIZARD ---
  resetApplyForm() {
    this.currentStep = 1;
    this.populateWizardCourses();
    document.getElementById('admission-application-form').reset();
    
    const previews = ['profile-preview-elem', 'cert-preview-elem'];
    previews.forEach(p => {
      const elem = document.getElementById(p);
      if (elem) {
        elem.src = '#';
        elem.classList.remove('active');
      }
    });

    const pdfLabel = document.getElementById('cert-pdf-label');
    if (pdfLabel) pdfLabel.style.display = 'none';

    document.querySelectorAll('.selectable-card').forEach(c => c.classList.remove('selected'));
    document.getElementById('app-course-val').value = '';
    document.getElementById('app-melodic-val').value = '';
    this.selectedCourse = '';
    this.selectedMelodic = '';

    this.showStep(this.currentStep);
  }

  showStep(step) {
    for (let i = 1; i <= 4; i++) {
      const section = document.getElementById(`sec-step-${i}`);
      const node = document.getElementById(`node-${i}`);
      if (i === step) {
        if (section) section.classList.add('active');
        if (node) {
          node.classList.add('active');
          node.classList.remove('complete');
        }
      } else {
        if (section) section.classList.remove('active');
        if (node) {
          if (i < step) {
            node.classList.add('complete');
            node.classList.remove('active');
          } else {
            node.classList.remove('active', 'complete');
          }
        }
      }
    }

    const backBtn = document.getElementById('apply-back-btn');
    const nextBtn = document.getElementById('apply-next-btn');

    if (step === 1) {
      backBtn.style.visibility = 'hidden';
    } else {
      backBtn.style.visibility = 'visible';
    }

    if (step === 4) {
      nextBtn.innerText = 'Pay & Submit';
      nextBtn.style.background = 'linear-gradient(135deg, var(--red-gold) 0%, #D4AF37 100%)';
      nextBtn.style.boxShadow = 'var(--glow-gold)';
    } else {
      nextBtn.innerText = 'Next Step';
      nextBtn.style.background = '';
      nextBtn.style.boxShadow = '';
    }
  }

  validateStep(step) {
    if (step === 1) {
      const name = document.getElementById('app-fullname').value.trim();
      const email = document.getElementById('app-email').value.trim();
      const phone = document.getElementById('app-phone').value.trim();
      const gender = document.getElementById('app-gender').value;
      const nationalid = document.getElementById('app-nationalid').value.trim();
      const prov = document.getElementById('app-province').value.trim();
      const dist = document.getElementById('app-district').value.trim();
      const sec = document.getElementById('app-sector').value.trim();
      const cell = document.getElementById('app-cell').value.trim();
      const vill = document.getElementById('app-village').value.trim();

      if (!name || !email || !phone || !gender || !nationalid || !prov || !dist || !sec || !cell || !vill) {
        alert("Please complete all address details.");
        return false;
      }
      return true;
    }
    
    if (step === 2) {
      const combination = document.getElementById('app-combination').value.trim();
      const gradYear = document.getElementById('app-gradyear').value.trim();
      const profile = document.getElementById('app-profile-input').files[0];
      const cert = document.getElementById('app-cert-input').files[0];

      if (!combination || !gradYear) {
        alert("Please specify school combination details.");
        return false;
      }
      if (!profile || !cert) {
        alert("Please upload your Profile Picture and Certificate.");
        return false;
      }
      return true;
    }

    if (step === 3) {
      const course = document.getElementById('app-course-val').value;
      const melodic = document.getElementById('app-melodic-val').value;
      
      if (!course) {
        alert("Please select the instrument course you wish to learn.");
        return false;
      }
      if (!melodic) {
        alert("Please select your preferred melodic genre style.");
        return false;
      }
      return true;
    }

    return true;
  }

  nextFormStep() {
    if (!this.validateStep(this.currentStep)) return;

    if (this.currentStep < 4) {
      this.currentStep++;
      this.showStep(this.currentStep);
    } else {
      // Trigger USSD Momo Pull Payment first
      this.closeModal('apply-modal');
      this.triggerMomoCheckout(2500, 'Candidate Application Admission Fee').then((txnId) => {
        // Continue application submission
        this.submitApplication(txnId);
      }).catch(() => {
        alert("Payment cancelled. Application submission suspended.");
      });
    }
  }

  prevFormStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      this.showStep(this.currentStep);
    }
  }

  submitApplication(txnId) {
    const appData = {
      fullName: document.getElementById('app-fullname').value.trim(),
      email: document.getElementById('app-email').value.trim(),
      phone: document.getElementById('app-phone').value.trim(),
      gender: document.getElementById('app-gender').value,
      nationalId: document.getElementById('app-nationalid').value.trim(),
      province: document.getElementById('app-province').value.trim(),
      district: document.getElementById('app-district').value.trim(),
      sector: document.getElementById('app-sector').value.trim(),
      cell: document.getElementById('app-cell').value.trim(),
      village: document.getElementById('app-village').value.trim(),
      
      combination: document.getElementById('app-combination').value.trim(),
      graduationYear: parseInt(document.getElementById('app-gradyear').value),
      profilePic: document.getElementById('app-profile-input').getAttribute('data-base64') || '',
      certificateDoc: document.getElementById('app-cert-input').getAttribute('data-base64') || '',
      
      courseId: document.getElementById('app-course-val').value,
      melodic: document.getElementById('app-melodic-val').value,
      wayOfStudying: document.getElementById('app-studying-way').value,
      schedule: document.getElementById('app-schedule').value,
      
      applicationFeeTxn: txnId
    };

    const newApp = db.addApplication(appData);

    // Toast/Notifications simulation (SMS and Email sent to applying candidate)
    this.sendToastNotification('sms', appData.phone, `DeeplySky SMS Alert:\nApplication APP-${newApp.id} received. Cleared application fee: 2,500 FRW. Admin review is underway.`);
    this.sendToastNotification('email', appData.email, `DeeplySky Music Academy Admission:\n\nHello ${appData.fullName},\n\nWe have received your admission application APP-${newApp.id} for the ${appData.courseId} faculty. Your transaction ID ${txnId} has been successfully validated.\n\nWe will notify you immediately once the director clearance is complete.`);

    alert(`Application Successfully Submitted!\nYour Application ID is: ${newApp.id}\n\nPlease check your notifications for confirmation.`);
    this.updateAdminBadges();
  }

  // --- REGISTRATION & LOGIN PROCESS ---
  resetRegisterForm() {
    document.getElementById('student-registration-form').reset();
    const feedback = document.getElementById('reg-verification-feedback');
    const fields = document.getElementById('reg-details-fields');
    if (feedback) {
      feedback.style.display = 'none';
      feedback.innerHTML = '';
    }
    if (fields) {
      fields.style.display = 'none';
    }
  }

  verifyApplicationForRegistration() {
    const appId = document.getElementById('reg-appid').value.trim().toUpperCase();
    const feedback = document.getElementById('reg-verification-feedback');
    const fields = document.getElementById('reg-details-fields');
    
    if (!appId) {
      alert("Please enter a valid Admission Application ID.");
      return;
    }

    const application = db.getApplicationById(appId);
    feedback.style.display = 'block';

    if (!application) {
      feedback.style.border = '1px solid rgba(239, 68, 68, 0.4)';
      feedback.style.background = 'rgba(239, 68, 68, 0.05)';
      feedback.innerHTML = `
        <h4 style="color: #ef4444; font-size: 0.95rem; font-weight: 700; margin-bottom: 0.25rem;">❌ Application ID Not Found</h4>
        <p style="color: var(--text-secondary); font-size: 0.8rem;">We could not locate <strong>${appId}</strong> in our academy admissions registry. Please verify the ID on your receipt.</p>
      `;
      fields.style.display = 'none';
      return;
    }

    if (application.status === 'pending') {
      feedback.style.border = '1px solid rgba(255, 172, 28, 0.4)';
      feedback.style.background = 'rgba(255, 172, 28, 0.05)';
      feedback.innerHTML = `
        <h4 style="color: var(--red-gold); font-size: 0.95rem; font-weight: 700; margin-bottom: 0.25rem;">⚠️ Admission Pending Approval</h4>
        <p style="color: var(--text-secondary); font-size: 0.8rem;">Your application for <strong>${application.fullName}</strong> is still waiting for the Director's transaction clearance.</p>
      `;
      fields.style.display = 'none';
      return;
    }

    if (application.status === 'rejected') {
      feedback.style.border = '1px solid rgba(239, 68, 68, 0.4)';
      feedback.style.background = 'rgba(239, 68, 68, 0.05)';
      feedback.innerHTML = `
        <h4 style="color: #ef4444; font-size: 0.95rem; font-weight: 700; margin-bottom: 0.25rem;">❌ Admission Request Denied</h4>
        <p style="color: var(--text-secondary); font-size: 0.8rem;">We regret to inform you that your application for admission has been declined.</p>
      `;
      fields.style.display = 'none';
      return;
    }

    if (application.status === 'approved') {
      const registered = db.data.students.find(s => s.applicationId === appId);
      if (registered) {
        feedback.style.border = '1px solid rgba(0, 210, 255, 0.4)';
        feedback.style.background = 'rgba(0, 210, 255, 0.05)';
        feedback.innerHTML = `
          <h4 style="color: var(--sky-blue); font-size: 0.95rem; font-weight: 700; margin-bottom: 0.25rem;">✓ Already Registered</h4>
          <p style="color: var(--text-secondary); font-size: 0.8rem;">An online account has already been registered for this Application ID. Please use the Student Portal Login dialog to sign in.</p>
        `;
        fields.style.display = 'none';
        return;
      }

      feedback.style.border = '1px solid rgba(16, 185, 129, 0.4)';
      feedback.style.background = 'rgba(16, 185, 129, 0.05)';
      feedback.innerHTML = `
        <h4 style="color: #10b981; font-size: 0.95rem; font-weight: 700; margin-bottom: 0.25rem;">✓ Admission ID Verified!</h4>
        <p style="color: var(--text-secondary); font-size: 0.8rem;">Welcome to the academy, <strong>${application.fullName}</strong>. Please set a secure password below to activate your student workspace credentials.</p>
      `;

      document.getElementById('reg-fullname').value = application.fullName;
      document.getElementById('reg-email').value = application.email;
      fields.style.display = 'block';
    }
  }

  submitStudentRegister(e) {
    e.preventDefault();
    const appRefId = document.getElementById('reg-appid').value.trim().toUpperCase();
    const password = document.getElementById('reg-password').value;

    const application = db.getApplicationById(appRefId);
    if (!application || application.status !== 'approved') {
      alert("Verification Error: Mismatched or non-approved admission ID.");
      return;
    }

    try {
      const student = db.registerStudent(application.fullName, application.email, password, appRefId);
      
      this.sendToastNotification('system', student.id, `Workspace activated! Welcome student: ${student.name}. Use Student ID ${student.id} or email to login.`);

      alert(`Workspace Created Successfully!\nYour Student ID is: ${student.id}\n\nPlease proceed to clear your course tuition and unlock classroom modules.`);
      this.closeModal('register-modal');
      
      // Auto Login
      this.currentUser = student;
      localStorage.setItem('deeplysky_session_user_id', student.id);
      
      this.navigate('student-dashboard');
      setTimeout(() => {
        this.openModal('enrollment-course-modal');
      }, 500);

    } catch (error) {
      alert("Registration Failed: " + error.message);
    }
  }

  submitStudentLogin(e) {
    e.preventDefault();
    const emailOrId = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    const student = db.loginStudent(emailOrId, password);
    if (student) {
      this.currentUser = student;
      localStorage.setItem('deeplysky_session_user_id', student.id);
      this.closeModal('login-modal');
      this.navigate('student-dashboard');
    } else {
      alert("Invalid student ID/email or password. Please verify credentials.");
    }
  }

  submitAdminLogin(e) {
    e.preventDefault();
    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;

    // Compare against base64-obfuscated credentials
    if (email.toLowerCase() === atob(_AC) && password === atob(_AP)) {
      this.isAdmin = true;
      localStorage.setItem('deeplysky_session_admin', 'true');
      db.logActivity('Admin', 'Login', 'Director authenticated successfully.');
      this.closeModal('admin-login-modal');
      this.navigate('admin-dashboard');
    } else {
      alert("Authentication Failed. Access Denied.");
    }
  }

  logout() {
    if (this.isAdmin) {
      db.logActivity('Admin', 'Logout', 'Director logged out.');
    } else if (this.currentUser) {
      db.logActivity('Student: ' + this.currentUser.name, 'Logout', 'Signed out from student workspace.');
    }
    this.currentUser = null;
    this.isAdmin = false;
    localStorage.removeItem('deeplysky_session_user_id');
    localStorage.removeItem('deeplysky_session_admin');
    this.clearAdminSessionTimer();
    this.navigate('home');
  }

  // --- HOMEPAGE RENDERERS ---
  renderHomepageCourses() {
    const grid = document.getElementById('homepage-courses-grid');
    if (!grid) return;

    const courses = db.getCourses();
    grid.innerHTML = courses.map(c => `
      <div class="course-card glass-panel" style="background: linear-gradient(180deg, rgba(12, 17, 34, 0.45) 0%, rgba(6, 9, 19, 0.9) 100%);">
        <img src="${c.image || 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400'}" alt="${c.name} Class" style="width: 100%; height: 180px; object-fit: cover; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid var(--border-glass);">
        <div class="course-header">
          <span class="course-badge">${c.id}</span>
          <div class="course-price">
            <div class="price-val">${c.price.toLocaleString()} FRW</div>
            <div class="price-period">For ${c.duration}</div>
          </div>
        </div>
        <h3>${c.name} Class</h3>
        <p>${c.description}</p>
        <button class="course-btn" onclick="app.openModal('apply-modal')">Apply for Course</button>
      </div>
    `).join('');
  }

  renderHomepageAnnouncements() {
    const container = document.getElementById('homepage-announcements-list');
    if (!container) return;

    const anns = db.getAnnouncements();
    if (anns.length === 0) {
      container.innerHTML = `<p style="color: var(--text-secondary)">No announcements published at this time.</p>`;
      return;
    }

    container.innerHTML = anns.map(a => `
      <div class="announcement-item glass-panel">
        <div class="announcement-meta">
          <span>${a.category}</span>
          <span class="date">${a.date}</span>
        </div>
        <h3>${a.title}</h3>
        <p>${a.content}</p>
      </div>
    `).join('');
  }

  // --- SUPPORT/CONTACT SUBMISSIONS ---
  submitSupport(e) {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    const query = db.addSupportRequest(name, email, message);
    this.sendToastNotification('system', query.id, `Support ticket logged: ${query.id}. We will follow up via email.`);
    
    alert("Thank you! Ubutumwa bwanyu bwoherejwe neza. Tuzagusubiza vuba bishoboka.");
    document.getElementById('contact-form').reset();
    this.updateAdminBadges();
  }

  // --- TUITION ENROLLMENT FLOW ---
  updateEnrollmentPriceDisplay() {
    const selectedVal = document.getElementById('enroll-course-select').value;
    const courses = db.getCourses();
    const course = courses.find(c => c.id === selectedVal);
    
    if (course) {
      document.getElementById('enroll-charge-val').innerText = course.price.toLocaleString() + ' FRW';
    }
  }

  submitCourseEnroll(e) {
    e.preventDefault();
    if (!this.currentUser) return;

    const courseId = document.getElementById('enroll-course-select').value;
    const melodic = document.getElementById('enroll-melodic').value;
    const wayOfStudying = document.getElementById('enroll-way').value;
    const schedule = document.getElementById('enroll-schedule').value;

    const course = db.getCourses().find(c => c.id === courseId);
    if (!course) return;

    // Trigger MoMo Pull Payment Simulation
    this.closeModal('enrollment-course-modal');
    this.triggerMomoCheckout(course.price, `Course Tuition: ${course.name} Class`).then((txnId) => {
      try {
        db.enrollStudentInCourse(this.currentUser.id, {
          courseId, melodic, wayOfStudying, schedule
        });

        db.recordPayment(this.currentUser.id, courseId, course.price, txnId);

        // Refresh Current User Profile from Database
        this.currentUser = db.getStudentById(this.currentUser.id);

        // Toast/Notification Alerts
        this.sendToastNotification('sms', this.currentUser.phone || '0780000000', `MTN MoMo Alert:\nCharged ${course.price} FRW. Tuition fees cleared for course: ${course.name}. Faculty unlocked.`);

        alert(`Tuition Paid Successfully! Course "${course.name}" has been unlocked.`);
        
        // Reset enrollment form
        document.getElementById('course-enrollment-form').reset();
        
        // Redraw student workspace
        this.renderStudentDashboard();

      } catch (err) {
        alert("Enrollment Failed: " + err.message);
      }
    }).catch(() => {
      alert("Payment cancelled. Tuition enrollment aborted.");
    });
  }

  // --- STUDENT DASHBOARD PANEL RENDERER ---
  switchDashboardTab(role, tabId, element) {
    const items = element.parentElement.querySelectorAll('.sidebar-item');
    items.forEach(i => i.classList.remove('active'));
    element.classList.add('active');

    const sections = document.querySelectorAll(`#${role}-portal-view .dashboard-section`);
    sections.forEach(s => s.classList.remove('active'));

    const activeSec = document.getElementById(`${role}-sec-${tabId}`);
    if (activeSec) {
      activeSec.classList.add('active');
    }
  }

  renderStudentDashboard() {
    if (!this.currentUser) return;

    // Fetch latest user details from database
    const freshUser = db.getStudentById(this.currentUser.id);
    if (freshUser) {
      this.currentUser = freshUser;
    }

    const s = this.currentUser;
    
    document.getElementById('stu-profile-name').innerText = s.name;
    document.getElementById('stu-profile-email').innerText = s.email;
    document.getElementById('stu-profile-id').innerText = s.id;
    
    const profileImg = document.getElementById('stu-profile-pic');
    if (s.profilePic) {
      profileImg.src = s.profilePic;
    } else {
      profileImg.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150';
    }

    // Calc summary details
    const enrolled = s.enrolledCourses || [];
    document.getElementById('stu-card-enrolled-count').innerText = enrolled.length;
    document.getElementById('stu-card-joined').innerText = s.registeredDate;

    const payments = db.getPaymentsByStudent(s.id);
    const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);
    document.getElementById('stu-card-paid').innerText = totalPaid.toLocaleString() + ' FRW';

    // Populate enrolled classes table
    const tableBody = document.getElementById('stu-courses-table-body');
    if (enrolled.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">You are not enrolled in any physical or online modules. Click "Tuition Payments" to enroll.</td></tr>`;
    } else {
      tableBody.innerHTML = enrolled.map(c => `
        <tr>
          <td style="font-weight: 700; color: #fff;">${c.name}</td>
          <td>${c.melodic}</td>
          <td><span class="badge-status approved" style="font-size: 0.7rem">${c.wayOfStudying}</span></td>
          <td>${c.schedule}</td>
          <td>${c.enrolledAt}</td>
        </tr>
      `).join('');
    }

    // Populate Virtual Classroom Tab
    this.renderStudentClassroom();

    // Populate payments tab table
    const payTableBody = document.getElementById('stu-payments-table-body');
    if (payments.length === 0) {
      payTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">No payment transaction records found.</td></tr>`;
    } else {
      payTableBody.innerHTML = payments.map(p => `
        <tr>
          <td style="font-family: monospace; font-weight: 700; color: var(--sky-blue);">${p.transactionId}</td>
          <td style="text-transform: uppercase;">${p.courseId}</td>
          <td style="font-weight: 700;">${p.amount.toLocaleString()} FRW</td>
          <td>${p.method}</td>
          <td>${p.date}</td>
        </tr>
      `).join('');
    }

    // Populate Dashboard Broadcasts
    const stuAnnList = document.getElementById('stu-announcements-list');
    const anns = db.getAnnouncements();
    if (anns.length === 0) {
      stuAnnList.innerHTML = `<p style="color: var(--text-secondary)">No active academy announcements.</p>`;
    } else {
      stuAnnList.innerHTML = anns.map(a => `
        <div class="announcement-item glass-panel" style="margin-bottom: 1.5rem;">
          <div class="announcement-meta">
            <span>${a.category}</span>
            <span class="date">${a.date}</span>
          </div>
          <h3>${a.title}</h3>
          <p>${a.content}</p>
        </div>
      `).join('');
    }
  }

  renderStudentClassroom() {
    const emptyWrapper = document.getElementById('student-classroom-empty');
    const contentWrapper = document.getElementById('student-classroom-content');
    const scroller = document.getElementById('classroom-lessons-scroller');
    
    const enrolled = this.currentUser.enrolledCourses || [];
    if (enrolled.length === 0) {
      emptyWrapper.style.display = 'block';
      contentWrapper.style.display = 'none';
      return;
    }

    emptyWrapper.style.display = 'none';
    contentWrapper.style.display = 'grid';

    // Grab lessons matching enrolled instruments
    const lessons = db.getLessons();
    const enrolledIds = enrolled.map(c => c.courseId);
    const eligibleLessons = lessons.filter(l => enrolledIds.includes(l.courseId));

    if (eligibleLessons.length === 0) {
      scroller.innerHTML = `<p style="color: var(--text-muted); padding: 1rem;">No digital syllabus modules uploaded by admin for your courses yet.</p>`;
      document.getElementById('classroom-player-wrapper').innerHTML = `<div style="padding: 4rem; text-align: center; color: var(--text-secondary)">Awaiting syllabus syllabus streams.</div>`;
      document.getElementById('classroom-lesson-title').innerText = 'Course Awaiting Content';
      document.getElementById('classroom-lesson-desc').innerText = 'The academy admins are preparing digital instructional materials for your class.';
      
      document.getElementById('classroom-audio-player').src = '';
      document.getElementById('classroom-books-list').innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted)">No PDF reference books.</p>`;
      
      // Hide sections that require lessons
      const audioBox = document.querySelector('.audio-practice-box');
      if (audioBox) audioBox.style.display = 'none';
      const booksBox = document.querySelector('.books-resource-box');
      if (booksBox) booksBox.style.display = 'none';
      const examBox = document.querySelector('.exam-portal-box');
      if (examBox) examBox.style.display = 'none';
      const certBox = document.getElementById('classroom-cert-box');
      if (certBox) certBox.style.display = 'none';
      return;
    }

    // Restore section visibility if lessons exist
    const audioBox = document.querySelector('.audio-practice-box');
    if (audioBox) audioBox.style.display = 'flex';
    const booksBox = document.querySelector('.books-resource-box');
    if (booksBox) booksBox.style.display = 'block';
    const examBox = document.querySelector('.exam-portal-box');
    if (examBox) examBox.style.display = 'block';

    // Draw catalog scroller
    scroller.innerHTML = eligibleLessons.map((l, index) => `
      <div class="lesson-nav-card ${index === 0 ? 'active' : ''}" onclick="app.loadClassroomLesson('${l.id}', this)">
        <h5 style="color: var(--sky-blue); text-transform: uppercase; font-size: 0.75rem;">${l.courseId}</h5>
        <h4 style="margin-top: 0.25rem;">${l.title}</h4>
      </div>
    `).join('');

    // Load initial lesson
    this.loadClassroomLesson(eligibleLessons[0].id);
  }

  loadClassroomLesson(lessonId, element) {
    if (element) {
      const cards = element.parentElement.querySelectorAll('.lesson-nav-card');
      cards.forEach(c => c.classList.remove('active'));
      element.classList.add('active');
    }

    const lesson = db.getLessons().find(l => l.id === lessonId);
    if (!lesson) return;

    // Load Youtube video frame safely
    const frameWrapper = document.getElementById('classroom-player-wrapper');
    frameWrapper.innerHTML = `
      <iframe src="${lesson.videoUrl}" 
              title="YouTube video player" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              allowfullscreen>
      </iframe>
    `;

    document.getElementById('classroom-lesson-title').innerText = lesson.title;
    document.getElementById('classroom-lesson-desc').innerText = lesson.content;

    // Load audio track
    const audioPlayer = document.getElementById('classroom-audio-player');
    if (audioPlayer) {
      audioPlayer.src = lesson.audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
    }

    // Populate Books references
    const booksList = document.getElementById('classroom-books-list');
    const courseBooks = db.getBooksByCourse(lesson.courseId);
    if (courseBooks.length === 0) {
      booksList.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); font-style: italic;">No reference library books uploaded for this faculty yet.</p>`;
    } else {
      booksList.innerHTML = courseBooks.map(b => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: rgba(255,255,255,0.02); border: 1px solid var(--border-glass); border-radius: 8px;">
          <div>
            <span style="font-size: 0.9rem; font-weight: 600; color: #fff;">${b.title}</span>
            <span style="font-size: 0.75rem; color: var(--text-secondary); display: block;">${b.description}</span>
          </div>
          <button class="sm-btn inspect" onclick="app.downloadReferenceBook('${b.id}')" style="padding: 0.35rem 0.75rem; font-size: 0.75rem;">Download PDF</button>
        </div>
      `).join('');
    }

    // Reset Exam section UI for this module
    this.resetAIExamUI(lesson.courseId, lesson.title);
  }

  downloadReferenceBook(bookId) {
    const book = db.getBooks().find(b => b.id === bookId);
    if (!book) return;
    
    // Simulate dynamic download of base64 PDF document
    const link = document.createElement('a');
    link.href = book.fileData;
    link.download = book.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // --- AI INTERACTIVE EXAMS & DIPLOMA CERTIFICATES ---
  resetAIExamUI(courseId, moduleTitle) {
    const statusBox = document.getElementById('classroom-exam-status-box');
    const questionsContainer = document.getElementById('classroom-exam-questions-container');
    const certBox = document.getElementById('classroom-cert-box');

    if (!statusBox || !questionsContainer || !certBox) return;

    statusBox.style.display = 'block';
    questionsContainer.style.display = 'none';
    questionsContainer.innerHTML = '';
    
    // Check if student has already passed an exam for this course module
    const attempts = db.getExamAttemptsByStudent(this.currentUser.id);
    const passedAttempt = attempts.find(e => e.courseId === courseId && e.passed);

    if (passedAttempt) {
      statusBox.innerHTML = `
        <div style="border: 1px solid rgba(16, 185, 129, 0.4); background: rgba(16, 185, 129, 0.05); padding: 1rem; border-radius: 8px;">
          <h5 style="color: #10b981; font-weight: 700; margin-bottom: 0.25rem;">✓ Module Qualified</h5>
          <p style="font-size: 0.8rem; color: var(--text-secondary);">You passed the exam with score <strong>${passedAttempt.score}/5 (${passedAttempt.percentage}%)</strong> on ${passedAttempt.date}.</p>
        </div>
      `;
      certBox.style.display = 'block';
    } else {
      statusBox.innerHTML = `
        <button class="nav-btn" onclick="app.generateAIExam('${courseId}', '${moduleTitle}')">Generate Exam Paper</button>
      `;
      certBox.style.display = 'none';
    }
  }

  generateAIExam(courseId, moduleTitle) {
    const questionsContainer = document.getElementById('classroom-exam-questions-container');
    const statusBox = document.getElementById('classroom-exam-status-box');

    if (!questionsContainer || !statusBox) return;

    statusBox.innerHTML = `<p style="color: var(--text-muted); font-size: 0.85rem;">🤖 AI Support Agent parsing syllabus content and compiling questions...</p>`;
    
    setTimeout(() => {
      // Pull questions from database question pool
      const rawQuestions = db.getQuizQuestionsForCourse(courseId);
      this.currentExamQuestions = rawQuestions.slice(0, 5); // Pick 5 questions

      statusBox.style.display = 'none';
      questionsContainer.style.display = 'block';

      questionsContainer.innerHTML = `
        <h4 style="color: #fff; font-size: 1.1rem; margin-bottom: 1.5rem; text-transform: uppercase;">Examination Paper: ${moduleTitle}</h4>
        <form id="active-exam-form" onsubmit="app.submitExamAnswers(event, '${courseId}', '${moduleTitle}')">
          ${this.currentExamQuestions.map((q, idx) => `
            <div class="exam-question-item" style="margin-bottom: 1.5rem;">
              <p style="font-weight: 600; color: #fff; margin-bottom: 0.5rem;">Question ${idx + 1}: ${q.q}</p>
              <div style="display: flex; flex-direction: column; gap: 0.5rem; padding-left: 0.5rem;">
                ${q.o.map((o, optIdx) => `
                  <label style="text-transform: none; display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-secondary); font-weight: normal;">
                    <input type="radio" name="question-${idx}" value="${optIdx}" required style="width: auto;">
                    ${o}
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <button type="submit" class="nav-btn" style="width: 100%;">Submit Exam Sheet</button>
        </form>
      `;
    }, 1200);
  }

  submitExamAnswers(e, courseId, moduleTitle) {
    e.preventDefault();
    if (!this.currentUser) return;

    const form = document.getElementById('active-exam-form');
    if (!form) return;

    let score = 0;
    const answers = [];

    this.currentExamQuestions.forEach((q, idx) => {
      const selected = form.querySelector(`input[name="question-${idx}"]:checked`);
      const selectedVal = selected ? parseInt(selected.value) : -1;
      answers.push(selectedVal);

      if (selectedVal === q.a) {
        score++;
      }
    });

    const attempt = db.recordExamAttempt(this.currentUser.id, courseId, moduleTitle, score, 5, answers);

    alert(`Exam Finished!\nYour Score: ${attempt.score}/5 (${attempt.percentage}%)\nResult: ${attempt.passed ? 'PASSED (Graduate Status Cleared)' : 'FAILED (Needs >= 80% to qualify)'}`);

    // Update DB UI
    this.resetAIExamUI(courseId, moduleTitle);
    this.renderStudentDashboard();
  }

  showDiplomaCertificate() {
    const activeCard = document.getElementById('classroom-lessons-scroller').querySelector('.lesson-nav-card.active h5');
    if (!activeCard) {
      alert("Error: Active lesson syllabus card not selected.");
      return;
    }
    const courseId = activeCard.innerText.toLowerCase();
    const course = db.getCourses().find(c => c.id === courseId);
    if (!course) return;

    const certContainer = document.getElementById('certificate-canvas-container');
    const serial = 'DS-' + Math.floor(100000 + Math.random() * 900000);
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    // Render Academic Certificate as premium vector SVG
    certContainer.innerHTML = `
      <svg id="svg-diploma-cert" width="100%" height="450" viewBox="0 0 800 600" fill="none" xmlns="http://www.w3.org/2000/svg" style="background:#FFFDF6; border: 15px double #cc8800; box-shadow: inset 0 0 100px rgba(204,136,0,0.08); font-family: 'Playfair Display', Georgia, serif;">
        <!-- Certificate Borders -->
        <rect x="20" y="20" width="760" height="560" fill="none" stroke="#cc8800" stroke-width="2"/>
        <rect x="25" y="25" width="750" height="550" fill="none" stroke="#cc8800" stroke-width="1" stroke-dasharray="10 5"/>
        
        <!-- Header logo -->
        <g transform="translate(385, 60)">
          <path d="M9 18V5l12-2v13" stroke="#00D2FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="6" cy="18" r="3" fill="#00D2FF"/>
          <circle cx="18" cy="16" r="3" fill="#00D2FF"/>
        </g>
        
        <!-- Headers -->
        <text x="400" y="145" text-anchor="middle" font-size="28" font-weight="bold" fill="#0c1020" font-family="'Playfair Display', Georgia, serif" letter-spacing="3">DEEPLYSKY MUSIC ACADEMY</text>
        <text x="400" y="175" text-anchor="middle" font-size="14" font-weight="600" fill="#cc8800" letter-spacing="5">KAYONZA, RWANDA</text>
        <line x1="250" y1="195" x2="550" y2="195" stroke="#cc8800" stroke-width="1.5"/>
        
        <!-- Body -->
        <text x="400" y="240" text-anchor="middle" font-size="16" font-style="italic" fill="#6B7280">This academic credential certifies that</text>
        <text x="400" y="295" text-anchor="middle" font-size="36" font-weight="bold" fill="#060913" text-decoration="underline" font-family="'Playfair Display', Georgia, serif">${this.currentUser.name}</text>
        <text x="400" y="340" text-anchor="middle" font-size="16" fill="#6B7280">has completed all virtual syllabus exams and masterclasses for</text>
        <text x="400" y="380" text-anchor="middle" font-size="24" font-weight="bold" fill="#cc8800">${course.name.toUpperCase()} FACULTY</text>
        <text x="400" y="415" text-anchor="middle" font-size="14" fill="#6B7280">demonstrating professional performance mastery and harmonic reading.</text>
        
        <!-- Signatures & Seals -->
        <g transform="translate(150, 480)">
          <line x1="0" y1="0" x2="160" y2="0" stroke="#9CA3AF" stroke-width="1"/>
          <text x="80" y="20" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c1020">${dateStr}</text>
          <text x="80" y="35" text-anchor="middle" font-size="10" fill="#9CA3AF">DATE OF CONFERRAL</text>
        </g>
        
        <!-- Golden Seal -->
        <g transform="translate(400, 480)">
          <circle cx="0" cy="0" r="32" fill="#cc8800" opacity="0.1"/>
          <circle cx="0" cy="0" r="28" fill="none" stroke="#cc8800" stroke-width="2"/>
          <polygon points="0,-20 6,-6 20,-6 10,4 14,18 0,10 -14,18 -10,4 -20,-6 -6,-6" fill="#cc8800"/>
          <text x="0" y="45" text-anchor="middle" font-size="9" font-weight="bold" fill="#cc8800" letter-spacing="1">GOLD SEAL</text>
        </g>

        <g transform="translate(490, 480)">
          <line x1="0" y1="0" x2="160" y2="0" stroke="#9CA3AF" stroke-width="1"/>
          <text x="80" y="-10" text-anchor="middle" font-size="14" font-style="italic" fill="#cc8800" font-family="'Playfair Display', Georgia, serif">Darius Imaniriho</text>
          <text x="80" y="20" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c1020">Darius Imaniriho</text>
          <text x="80" y="35" text-anchor="middle" font-size="10" fill="#9CA3AF">ACADEMY DIRECTOR</text>
        </g>
        
        <!-- Serial footer -->
        <text x="40" y="560" font-size="10" font-family="monospace" fill="#9CA3AF">CREDENTIAL ID: ${serial}</text>
        <text x="760" y="560" text-anchor="end" font-size="10" font-family="monospace" fill="#9CA3AF">VERIFY: DEEPLYSKY.EDU</text>
      </svg>
    `;

    this.openModal('certificate-view-modal');
  }

  printCertificate() {
    const certSVG = document.getElementById('certificate-canvas-container').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>DeeplySky Music Academy - Print Certificate</title>
          <style>
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; background: #fff; }
            @media print {
              body { margin: 0; }
              #print-box { border: none; box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div id="print-box" style="width: 800px; height: 600px;">
            ${certSVG}
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  // --- FLOATING AI ASSISTANT CHATBOT ---
  toggleChatbot() {
    const chatWin = document.getElementById('ai-chatbot-window');
    chatWin.classList.toggle('active');
  }

  sendChatbotMessage() {
    const input = document.getElementById('chatbot-user-input');
    const msgList = document.getElementById('chatbot-msg-list');
    
    if (!input || !msgList) return;
    const text = input.value.trim();
    if (!text) return;

    // Append user message
    const userDiv = document.createElement('div');
    userDiv.className = 'chat-msg user';
    userDiv.innerText = text;
    msgList.appendChild(userDiv);
    
    input.value = '';
    msgList.scrollTop = msgList.scrollHeight;

    // Compute response
    setTimeout(() => {
      const response = this.getChatbotResponse(text);
      const systemDiv = document.createElement('div');
      systemDiv.className = 'chat-msg system';
      systemDiv.innerText = response;
      msgList.appendChild(systemDiv);
      msgList.scrollTop = msgList.scrollHeight;
    }, 800);
  }

  getChatbotResponse(msg) {
    const q = msg.toLowerCase();
    
    if (q.includes('solfage') || q.includes('solfeggio')) {
      return "Solfage is our core music theory, sight-singing, and ear-training faculty. It costs 50,000 FRW for 3 months.";
    }
    if (q.includes('piano') || q.includes('keyboard')) {
      return "Our piano lessons cover proper hand posture, major/minor scales, and classical playing. It costs 50,000 FRW for 3 months.";
    }
    if (q.includes('guitar')) {
      return "Our guitar lessons cover acoustic chords (G, C, D), strumming progressions, and fingerstyle. It costs 50,000 FRW for 3 months.";
    }
    if (q.includes('violine') || q.includes('violin')) {
      return "Violin classical course covers bow posture, vibrato, and pitch accuracy. It costs 80,000 FRW for 3 months.";
    }
    if (q.includes('trumpet') || q.includes('tolomplet')) {
      return "Trumpet (Tolomplet) teaches embouchure, breathing exercises, and brass performance. It costs 80,000 FRW for 3 months.";
    }
    if (q.includes('drum') || q.includes('drooms')) {
      return "Drums (Drooms) covers 4/4 rhythm timing, basic drum fills, and stick controls. It costs 50,000 FRW for 3 months.";
    }
    if (q.includes('kayonza') || q.includes('mukarange') || q.includes('location') || q.includes('address') || q.includes('ishuri')) {
      return "DeeplySky Music Academy is physically located in Kayonza, Mukarange sector, East Province, Rwanda. We also offer online lessons!";
    }
    if (q.includes('fee') || q.includes('cost') || q.includes('tuition') || q.includes('price') || q.includes('frw') || q.includes('payment')) {
      return "Tuition is 50,000 FRW for 3 months (Solfage, Piano, Guitar, Drums) and 80,000 FRW for 3 months (Violin, Trumpet). The candidate admission application fee is 2,500 FRW.";
    }
    if (q.includes('online') || q.includes('digital') || q.includes('internet')) {
      return "Yes! Online students can study via their dashboard, download PDF reference books, play practice audio loops, and take AI-generated exams.";
    }
    if (q.includes('exam') || q.includes('quiz') || q.includes('test') || q.includes('cert') || q.includes('certificate')) {
      return "You can generate an AI exam for your course from the classroom dashboard. Score >= 80% (4/5) to qualify for your official diploma certificate!";
    }
    if (q.includes('hello') || q.includes('hi') || q.includes('yego')) {
      return "Hello! How can I help you today? Ask me about our courses, schedules, fees, or location!";
    }
    
    return "I'd be glad to help! You can ask me about our courses (Piano, Violin, Guitar, etc.), pricing, location in Kayonza, or taking exams!";
  }

  // --- MOBILE MONEY SIMULATOR ENGINE (REAL PAYMENT PUSH) ---
  triggerMomoCheckout(amount, purpose) {
    this.currentMoMoAmount = amount;
    this.currentMoMoPurpose = purpose;

    const modal = document.getElementById('momo-payment-modal');
    if (modal) modal.classList.add('active');

    document.getElementById('momo-checkout-amount').innerText = amount.toLocaleString() + ' FRW';
    document.getElementById('momo-step-input').style.display = 'block';
    document.getElementById('momo-step-waiting').style.display = 'none';
    document.getElementById('momo-step-ussd').style.display = 'none';
    document.getElementById('momo-step-success').style.display = 'none';
    
    document.getElementById('momo-phone-number').value = '';
    document.getElementById('momo-ussd-pin').value = '';

    return new Promise((resolve, reject) => {
      this.currentMoMoResolve = resolve;
      this.currentMoMoReject = reject;
    });
  }

  initiateMoMoPush() {
    const phone = document.getElementById('momo-phone-number').value.trim();
    if (!phone || phone.length < 10) {
      alert("Please enter a valid MTN or Airtel Mobile Money phone number.");
      return;
    }

    document.getElementById('momo-target-phone').innerText = phone;
    document.getElementById('momo-step-input').style.display = 'none';
    document.getElementById('momo-step-waiting').style.display = 'block';

    // Simulate Network push latency of 2 seconds
    setTimeout(() => {
      document.getElementById('momo-step-waiting').style.display = 'none';
      document.getElementById('momo-step-ussd').style.display = 'block';
      document.getElementById('momo-prompt-amount').innerText = this.currentMoMoAmount.toLocaleString();
    }, 2000);
  }

  submitMoMoPIN() {
    const pin = document.getElementById('momo-ussd-pin').value;
    if (!pin || pin.length < 4) {
      alert("Invalid Mobile Money PIN. Please try again.");
      return;
    }

    document.getElementById('momo-step-ussd').style.display = 'none';
    
    // Simulate payment clearing spinner
    const headerTitle = document.getElementById('momo-checkout-title');
    const headerDesc = headerTitle.nextElementSibling;
    headerDesc.innerText = "Verifying transaction settlement...";

    setTimeout(() => {
      headerDesc.innerText = "Transaction Settled!";
      document.getElementById('momo-step-success').style.display = 'block';
      
      const referenceId = 'TXN-' + Math.floor(10000000 + Math.random() * 90000000);
      if (this.currentMoMoResolve) {
        this.currentMoMoResolve(referenceId);
      }
    }, 1500);
  }

  closeMoMoModal() {
    this.closeModal('momo-payment-modal');
    if (this.currentMoMoReject) {
      this.currentMoMoReject();
    }
    this.currentMoMoResolve = null;
    this.currentMoMoReject = null;
  }

  closeMoMoModalOnly() {
    this.closeModal('momo-payment-modal');
    this.currentMoMoResolve = null;
    this.currentMoMoReject = null;
  }

  // --- TOAST/NOTIFICATION ALERTS (SMS & EMAILS) ---
  sendToastNotification(type, target, message) {
    const container = document.getElementById('toast-notifications-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-card ${type}`;
    
    let icon = '🔔';
    let title = 'System Alert';
    if (type === 'sms') {
      icon = '📱';
      title = `SMS to ${target}`;
    } else if (type === 'email') {
      icon = '✉️';
      title = `Email to ${target}`;
    }

    toast.innerHTML = `
      <div style="display: flex; gap: 0.75rem; align-items: flex-start;">
        <span style="font-size: 1.5rem;">${icon}</span>
        <div style="flex-grow: 1;">
          <h5 style="font-weight: 700; color: #fff; margin-bottom: 0.25rem;">${title}</h5>
          <p style="color: var(--text-secondary); font-size: 0.8rem; line-height: 1.4; white-space: pre-wrap;">${message}</p>
        </div>
      </div>
      <button onclick="this.parentElement.remove()" style="background:none; border:none; color: var(--text-muted); cursor:pointer; font-size: 1.1rem; position:absolute; top: 0.5rem; right: 0.5rem;">&times;</button>
    `;

    container.appendChild(toast);

    // Auto dismiss after 6 seconds
    setTimeout(() => {
      if (toast.parentElement) {
        toast.remove();
      }
    }, 6000);
  }

  // --- ADMIN CONSOLE SECURITY TIMER (DISABLED — sessions are persistent) ---
  startAdminSessionTimer() { /* Timer disabled per director's request */ }
  extendAdminSession()     { /* No-op */ }
  clearAdminSessionTimer() { /* No-op */ }

  // --- ADMIN PORTAL RENDERER & ACTIONS ---
  updateAdminBadges() {
    const appsBadge = document.getElementById('admin-apps-badge');
    const supportBadge = document.getElementById('admin-support-badge');

    if (appsBadge) {
      const pendingApps = db.getApplications().filter(a => a.status === 'pending').length;
      if (pendingApps > 0) {
        appsBadge.style.display = 'inline-block';
      } else {
        appsBadge.style.display = 'none';
      }
    }

    if (supportBadge) {
      const openSupport = db.getSupportRequests().filter(s => s.status === 'open').length;
      if (openSupport > 0) {
        supportBadge.style.display = 'inline-block';
      } else {
        supportBadge.style.display = 'none';
      }
    }
  }

  renderAdminDashboard() {
    if (!this.isAdmin) return;

    this.renderAdminApplications();
    this.renderAdminLearners();
    this.renderAdminSupport();
    this.renderAdminLogs();
    this.renderAdminCourseOptions();
    this.updateAdminBadges();
  }

  renderAdminApplications() {
    const tableBody = document.getElementById('admin-applications-table-body');
    const apps = db.getApplications();
    const pendingApps = apps.filter(a => a.status === 'pending');

    if (pendingApps.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted)">No pending admission requests found.</td></tr>`;
      return;
    }

    tableBody.innerHTML = pendingApps.map(a => `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: var(--red-gold);">${a.id}</td>
        <td style="font-weight: 700; color: #fff;">${a.fullName}</td>
        <td>${a.email}</td>
        <td style="text-transform: uppercase;">${a.courseId}</td>
        <td>${a.wayOfStudying} (${a.schedule})</td>
        <td style="font-family: monospace;">${a.applicationFeeTxn}</td>
        <td>
          <div class="action-btn-group">
            <button class="sm-btn inspect" onclick="app.inspectApplication('${a.id}')">Inspect</button>
            <button class="sm-btn approve" onclick="app.adminApproveApplication('${a.id}')">Approve</button>
            <button class="sm-btn reject" onclick="app.adminRejectApplication('${a.id}')">Reject</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  inspectApplication(id) {
    const app = db.getApplicationById(id);
    if (!app) return;

    const modalBody = document.getElementById('inspect-modal-body');
    
    // Draw applicant history timeline
    const historyHTML = app.history.map(h => `
      <div style="border-left: 2px solid var(--sky-blue); padding-left: 1rem; margin-bottom: 0.75rem; position: relative;">
        <span style="width: 8px; height: 8px; background: var(--sky-blue); border-radius: 50%; display: inline-block; position: absolute; left: -5px; top: 5px;"></span>
        <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: bold; display: block;">${h.date}</span>
        <span style="font-size: 0.85rem; color: #fff; font-weight: 600;">Status: ${h.status.toUpperCase()}</span>
        <p style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">${h.note}</p>
      </div>
    `).join('');

    modalBody.innerHTML = `
      <div style="display: grid; grid-template-columns: 140px 1fr; gap: 2rem; margin-bottom: 2rem;">
        <div>
          <img src="${app.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150'}" 
               style="width: 140px; height: 140px; border-radius: 12px; border: 2px solid var(--sky-blue); object-fit: cover;">
          <h4 style="text-align: center; margin-top: 0.75rem; color: var(--text-secondary); font-size: 0.8rem;">Profile Image</h4>
        </div>
        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <h3 style="color: #fff; font-size: 1.5rem;">${app.fullName}</h3>
          <p><strong style="color: var(--sky-blue)">Applicant ID:</strong> ${app.id}</p>
          <p><strong>Email Address:</strong> ${app.email}</p>
          <p><strong>Gender (Igitsina):</strong> ${app.gender || 'Not specified'}</p>
          <p><strong>Phone Number:</strong> ${app.phone}</p>
          <p><strong>National ID:</strong> ${app.nationalId}</p>
          <p><strong>Highschool Combination:</strong> ${app.combination} (Year ${app.graduationYear})</p>
        </div>
      </div>
      
      <h4 style="border-bottom: 1px solid var(--border-glass); padding-bottom: 0.5rem; margin-bottom: 1rem;">Address Information</h4>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem;">
        <div><span style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">Province</span><p>${app.province}</p></div>
        <div><span style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">District</span><p>${app.district}</p></div>
        <div><span style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">Sector</span><p>${app.sector}</p></div>
        <div><span style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">Cell</span><p>${app.cell}</p></div>
        <div><span style="color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase;">Village</span><p>${app.village}</p></div>
      </div>

      <h4 style="border-bottom: 1px solid var(--border-glass); padding-bottom: 0.5rem; margin-bottom: 1rem;">Curriculum Preferences & Fee Payments</h4>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-bottom: 2rem;">
        <div>
          <p><strong>Selected Instrument:</strong> <span style="text-transform: uppercase; color: var(--sky-blue); font-weight: 700;">${app.courseId}</span></p>
          <p><strong>Melodic Style:</strong> ${app.melodic}</p>
          <p><strong>Study Preference:</strong> ${app.wayOfStudying} (${app.schedule})</p>
        </div>
        <div style="border-left: 2px solid var(--border-glow-gold); padding-left: 1rem;">
          <p><strong>Application Fee:</strong> 2500 FRW</p>
          <p><strong>Mobile Money Txn Transaction ID:</strong> <span style="font-family: monospace; color: var(--red-gold); font-weight: 700;">${app.applicationFeeTxn}</span></p>
        </div>
      </div>

      <h4 style="border-bottom: 1px solid var(--border-glass); padding-bottom: 0.5rem; margin-bottom: 1rem;">Applicant Attached Certificate</h4>
      <div style="margin-bottom: 2rem; border-radius: 8px; border: 1px solid var(--border-glass); overflow: hidden; background: rgba(0,0,0,0.2); padding: 1rem; text-align: center;">
        ${app.certificateDoc ? (
          app.certificateDoc.startsWith('data:application/pdf') ? 
            `<div style="padding: 2rem; color: var(--sky-blue); font-size: 1.1rem; font-weight: bold;">📄 PDF Document Attached</div>` :
            `<img src="${app.certificateDoc}" style="max-width: 100%; max-height: 300px; object-fit: contain; border-radius: 4px;">`
        ) : `<p style="color: var(--text-muted)">No preview document uploaded.</p>`}
      </div>

      <h4 style="border-bottom: 1px solid var(--border-glass); padding-bottom: 0.5rem; margin-bottom: 1rem;">Application History Logs</h4>
      <div style="margin-bottom: 2rem; max-height: 150px; overflow-y: auto;">
        ${historyHTML}
      </div>

      <div style="display: flex; gap: 1rem; justify-content: flex-end;">
        <button class="nav-btn secondary" style="width: auto; padding: 0.75rem 1.5rem;" onclick="app.adminRejectApplication('${app.id}'); app.closeModal('admin-inspect-modal');">Reject Candidate</button>
        <button class="nav-btn" style="width: auto; padding: 0.75rem 1.5rem;" onclick="app.adminApproveApplication('${app.id}'); app.closeModal('admin-inspect-modal');">Approve & Admit</button>
      </div>
    `;

    this.openModal('admin-inspect-modal');
  }

  adminApproveApplication(id) {
    if (confirm("Are you sure you want to approve this candidate's application?")) {
      db.updateApplicationStatus(id, 'approved', 'Admitted to Academy by Director Darius.');
      
      const appRef = db.getApplicationById(id);
      if (appRef) {
        // Trigger Toast notifications (SMS & Email alerts to student)
        this.sendToastNotification('sms', appRef.phone, `DeeplySky SMS Alert:\nCongratulations ${appRef.fullName}! Your application APP-${id} has been approved. Register workspace with this ID.`);
        this.sendToastNotification('email', appRef.email, `DeeplySky Admission Approved:\n\nHello ${appRef.fullName},\n\nWe are delighted to inform you that your application for admission has been approved by the Director!\n\nYou can now register an account in our online student workspace using the Admission ID: ${id}.`);
      }

      alert("Application Approved! Candidate has been notified via phone & email.");
      this.renderAdminDashboard();
    }
  }

  adminRejectApplication(id) {
    if (confirm("Are you sure you want to reject this candidate's application?")) {
      db.updateApplicationStatus(id, 'rejected', 'Application declined by administrative committee.');
      
      const appRef = db.getApplicationById(id);
      if (appRef) {
        this.sendToastNotification('sms', appRef.phone, `DeeplySky SMS Alert:\nWe regret to inform you that your application for admission APP-${id} has been declined.`);
      }

      alert("Application Rejected successfully.");
      this.renderAdminDashboard();
    }
  }

  renderAdminLearners() {
    const tableBody = document.getElementById('admin-learners-table-body');
    const learners = db.data.students;

    if (learners.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted)">No active registered learners enrolled in the database.</td></tr>`;
      return;
    }

    tableBody.innerHTML = learners.map(l => `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: var(--sky-blue);">${l.id}</td>
        <td style="font-weight: 700; color: #fff;">${l.name}</td>
        <td>${l.email}</td>
        <td>${l.registeredDate}</td>
        <td style="font-weight: 700; text-align: center;">${(l.enrolledCourses || []).length}</td>
        <td>
          <button class="sm-btn inspect" onclick="app.viewLearnerDetails('${l.id}')">View Details & Grades</button>
        </td>
      </tr>
    `).join('');
  }

  viewLearnerDetails(studentId) {
    const s = db.getStudentById(studentId);
    if (!s) return;

    const modalBody = document.getElementById('inspect-modal-body');
    const courses = s.enrolledCourses || [];
    const payments = db.getPaymentsByStudent(s.id);
    const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);

    // Pull exam results
    const examAttempts = db.getExamAttemptsByStudent(s.id);

    modalBody.innerHTML = `
      <div style="display: flex; gap: 2rem; margin-bottom: 2rem; border-bottom: 1px solid var(--border-glass); padding-bottom: 1.5rem;">
        <img src="${s.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150'}" 
             style="width: 90px; height: 90px; border-radius: 50%; object-fit: cover; border: 2px solid var(--sky-blue);">
        <div>
          <h3 style="color: #fff; margin-bottom: 0.25rem;">${s.name}</h3>
          <p><strong>Student ID:</strong> ${s.id} | <strong>Email:</strong> ${s.email}</p>
          <p><strong>Admission Link ID:</strong> ${s.applicationId} | <strong>Registered On:</strong> ${s.registeredDate}</p>
        </div>
      </div>

      <h4 style="margin-bottom: 1rem; color: var(--sky-blue)">Active Course Subscriptions (${courses.length})</h4>
      <div class="table-wrapper" style="margin-bottom: 2rem;">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Melodic</th>
              <th>Way of Studying</th>
              <th>Schedule</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${courses.length === 0 ? `
              <tr><td colspan="5" style="text-align: center; color: var(--text-muted)">Not enrolled in active courses.</td></tr>
            ` : courses.map(c => `
              <tr>
                <td style="font-weight: 700; color: #fff;">${c.name}</td>
                <td>${c.melodic}</td>
                <td>${c.wayOfStudying}</td>
                <td>${c.schedule}</td>
                <td>${c.enrolledAt}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h4 style="margin-bottom: 1rem; color: var(--red-gold)">Syllabus Exams & Grades Performance Log</h4>
      <div class="table-wrapper" style="margin-bottom: 2rem;">
        <table>
          <thead>
            <tr>
              <th>Exam Reference</th>
              <th>Course</th>
              <th>Module Module</th>
              <th>Grade Score</th>
              <th>Status</th>
              <th>Date Taken</th>
            </tr>
          </thead>
          <tbody>
            ${examAttempts.length === 0 ? `
              <tr><td colspan="6" style="text-align: center; color: var(--text-muted)">No interactive exams attempted by this learner yet.</td></tr>
            ` : examAttempts.map(e => `
              <tr>
                <td style="font-family: monospace;">${e.id}</td>
                <td style="text-transform: uppercase;">${e.courseId}</td>
                <td>${e.moduleTitle}</td>
                <td style="font-weight: 700;">${e.score}/5 (${e.percentage}%)</td>
                <td><span class="badge-status ${e.passed ? 'approved' : 'rejected'}">${e.passed ? 'PASSED' : 'FAILED'}</span></td>
                <td>${e.date}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <h4 style="margin-bottom: 1rem; color: var(--red-gold)">Payments & Tuition Logs (Total: ${totalPaid.toLocaleString()} FRW)</h4>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Txn Transaction ID</th>
              <th>Course</th>
              <th>Amount Paid</th>
              <th>Payment Date</th>
            </tr>
          </thead>
          <tbody>
            ${payments.length === 0 ? `
              <tr><td colspan="4" style="text-align: center; color: var(--text-muted)">No tuition payment logs recorded.</td></tr>
            ` : payments.map(p => `
              <tr>
                <td style="font-family: monospace; color: var(--sky-blue); font-weight:700;">${p.transactionId}</td>
                <td style="text-transform: uppercase;">${p.courseId}</td>
                <td style="font-weight:700;">${p.amount.toLocaleString()} FRW</td>
                <td>${p.date}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    this.openModal('admin-inspect-modal');
  }

  submitAnnouncement(e) {
    e.preventDefault();
    const title = document.getElementById('ann-title').value.trim();
    const category = document.getElementById('ann-category').value;
    const content = document.getElementById('ann-content').value.trim();

    db.addAnnouncement(title, content, category);
    alert("News Broadcast Announcement Published Successfully!");
    document.getElementById('admin-ann-form').reset();
    this.renderAdminDashboard();
  }

  submitLesson(e) {
    e.preventDefault();
    const courseId = document.getElementById('lesson-course').value;
    const title = document.getElementById('lesson-title').value.trim();
    const videoUrl = document.getElementById('lesson-video').value.trim();
    const content = document.getElementById('lesson-desc').value.trim();

    db.addLesson(courseId, title, videoUrl, content);
    alert("Virtual Syllabus Lesson Uploaded Successfully!");
    document.getElementById('admin-lesson-form').reset();
    this.renderAdminDashboard();
  }

  renderAdminSupport() {
    const tableBody = document.getElementById('admin-support-table-body');
    const queries = db.getSupportRequests();

    if (queries.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted)">Support inbox is currently empty.</td></tr>`;
      return;
    }

    tableBody.innerHTML = queries.map(q => `
      <tr>
        <td style="font-family: monospace; font-weight: 700; color: var(--sky-blue);">${q.id}</td>
        <td style="font-weight: 700; color: #fff;">${q.name}</td>
        <td>${q.email}</td>
        <td>${q.date}</td>
        <td>
          <span class="badge-status ${q.status === 'open' ? 'pending' : 'approved'}">
            ${q.status}
          </span>
        </td>
        <td>
          <div class="action-btn-group">
            <button class="sm-btn inspect" onclick="app.inspectSupportQuery('${q.id}')">Inspect Message</button>
            ${q.status === 'open' ? `
              <button class="sm-btn approve" onclick="app.resolveSupportQuery('${q.id}')">Solve</button>
            ` : ''}
          </div>
        </td>
      </tr>
    `).join('');
  }

  inspectSupportQuery(id) {
    const q = db.getSupportRequests().find(x => x.id === id);
    if (!q) return;

    const modalBody = document.getElementById('inspect-modal-body');
    modalBody.innerHTML = `
      <div style="margin-bottom: 2rem;">
        <h3 style="color: #fff; margin-bottom: 0.5rem;">Support Query Details</h3>
        <p><strong>Query reference:</strong> ${q.id} | <strong>Date Received:</strong> ${q.date}</p>
        <p><strong>Sender Name:</strong> ${q.name} | <strong>Email Address:</strong> <a href="mailto:${q.email}" style="color: var(--sky-blue);">${q.email}</a></p>
      </div>
      
      <h4 style="border-bottom: 1px solid var(--border-glass); padding-bottom: 0.5rem; margin-bottom: 1rem;">Customer Written Message</h4>
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-glass); padding: 1.5rem; border-radius: 8px; color: #fff; line-height: 1.6; margin-bottom: 2rem; white-space: pre-wrap;">
        ${q.message}
      </div>

      <div style="display: flex; gap: 1rem; justify-content: flex-end;">
        <button class="nav-btn secondary" style="width: auto; padding: 0.75rem 1.5rem;" onclick="app.closeModal('admin-inspect-modal')">Close Window</button>
        ${q.status === 'open' ? `
          <button class="nav-btn" style="width: auto; padding: 0.75rem 1.5rem;" onclick="app.resolveSupportQuery('${q.id}'); app.closeModal('admin-inspect-modal');">Mark Resolved</button>
        ` : ''}
      </div>
    `;

    this.openModal('admin-inspect-modal');
  }

  resolveSupportQuery(id) {
    db.resolveSupportRequest(id);
    alert("Support request resolved successfully.");
    this.renderAdminDashboard();
  }

  // --- ADMIN MATERIALS & SYSTEM LOGS ---
  renderAdminLogs() {
    const tableBody = document.getElementById('admin-logs-table-body');
    if (!tableBody) return;
    const logs = db.getLogs();

    if (logs.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted)">No activity logs recorded.</td></tr>`;
      return;
    }

    tableBody.innerHTML = logs.map(l => `
      <tr>
        <td style="color: var(--text-muted); font-size: 0.8rem; font-family: monospace;">${l.timestamp}</td>
        <td style="color: var(--sky-blue); font-weight: 700;">${l.actor}</td>
        <td style="color: var(--red-gold); font-weight: 700; font-size: 0.8rem; text-transform: uppercase;">${l.action}</td>
        <td style="color: #fff;">${l.details}</td>
      </tr>
    `).join('');
  }

  renderAdminCourseOptions() {
    const bookSelect = document.getElementById('book-course');
    const lessonSelect = document.getElementById('lesson-course');
    
    if (!bookSelect) return;
    const courses = db.getCourses();

    const options = courses.map(c => `<option value="${c.id}">${c.name} (${c.id.toUpperCase()})</option>`).join('');
    bookSelect.innerHTML = options;
    if (lessonSelect) {
      lessonSelect.innerHTML = options;
    }
  }

  handleBookFileSelect(input) {
    const file = input.files[0];
    const label = document.getElementById('book-file-label');
    
    if (file) {
      if (file.type !== 'application/pdf') {
        alert("Please upload a PDF format book file.");
        input.value = '';
        if (label) label.innerText = "Click to select PDF file";
        return;
      }
      
      if (label) label.innerText = `📄 ${file.name} Selected`;
      
      const reader = new FileReader();
      reader.onload = function(e) {
        input.setAttribute('data-base64', e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  submitBookUpload(e) {
    e.preventDefault();
    const courseId = document.getElementById('book-course').value;
    const title = document.getElementById('book-title').value.trim();
    const desc = document.getElementById('book-desc').value.trim();
    const fileInput = document.getElementById('book-file-input');
    const base64 = fileInput.getAttribute('data-base64');

    if (!base64) {
      alert("Please upload a valid PDF document.");
      return;
    }

    db.addBook(courseId, title, base64, desc);
    alert("Reference PDF book uploaded successfully to library!");
    
    document.getElementById('admin-book-form').reset();
    document.getElementById('book-file-label').innerText = "Click to select PDF file";
    fileInput.removeAttribute('data-base64');
    
    this.renderAdminDashboard();
  }

  submitFacultyUpload(e) {
    e.preventDefault();
    const name = document.getElementById('fac-name').value.trim();
    const price = document.getElementById('fac-price').value.trim();
    const duration = document.getElementById('fac-duration').value.trim();
    const desc = document.getElementById('fac-desc').value.trim();
    const image = document.getElementById('fac-image').value.trim();

    db.addCourse(name, price, duration, desc, image);
    alert("New instrument course faculty created successfully!");
    
    document.getElementById('admin-faculty-form').reset();
    this.renderAdminDashboard();
  }
}

// Wait for Database to initialize before launching the application
db.init().then(() => {
  const app = new MusicAcademyApp();
  window.app = app;
}).catch(err => {
  console.error("Database initialization failed", err);
});
