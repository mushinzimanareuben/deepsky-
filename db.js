/**
 * DeeplySky Music Academy — Database Engine
 * Version 5.1.0 — Firebase Firestore + IndexedDB Hybrid
 *
 * PRIMARY: Firebase Firestore (cloud, real-time, multi-device)
 * FALLBACK: IndexedDB (browser local storage when Firebase not configured)
 *
 * API is fully synchronous for the app (reads from in-memory cache).
 * Writes update cache immediately, then persist to Firestore or IndexedDB async.
 */

// ═══════════════════════════════════════════════════════════════
//  SEED / DEFAULT DATA
// ═══════════════════════════════════════════════════════════════

const DEFAULT_COURSES = [
  { id: 'solfage',  name: 'Solfage',            price: 50000, duration: '3 Months', description: 'Master sheet music reading, sight-singing, and ear training.',               image: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400' },
  { id: 'piano',    name: 'Piano',               price: 50000, duration: '3 Months', description: 'Learn finger techniques, scales, classical melodies, and modern accompaniment.', image: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?auto=format&fit=crop&w=400' },
  { id: 'guitar',   name: 'Guitar',              price: 50000, duration: '3 Months', description: 'Cover acoustic & electric styles, strumming patterns, chord shapes, and tabs.', image: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=400' },
  { id: 'violine',  name: 'Violine',             price: 80000, duration: '3 Months', description: 'Bow handling, pitch accuracy, vibrato, and beautiful classical arrangements.',   image: 'https://images.unsplash.com/photo-1612222869069-a104627a7b0b?auto=format&fit=crop&w=400' },
  { id: 'tolomplet',name: 'Tolomplet (Trumpet)', price: 80000, duration: '3 Months', description: 'Embouchure development, breath control, and brass performance skills.',          image: 'https://images.unsplash.com/photo-1573627130096-74c1775a744a?auto=format&fit=crop&w=400' },
  { id: 'drooms',   name: 'Drooms (Drums)',      price: 50000, duration: '3 Months', description: 'Rhythm foundations, fills, stick controls, and full-set dynamic drumming.',      image: 'https://images.unsplash.com/photo-1543443374-b6fe10a6ab7b?auto=format&fit=crop&w=400' }
];

const DEFAULT_ANNOUNCEMENTS = [
  { id: 'ann-1', title: 'Registration for Q2 2026 Intake is Live!', content: 'We are excited to welcome new students for our digital and physical classes. Complete your application and join the community!', date: '2026-05-20', category: 'General' },
  { id: 'ann-2', title: 'Kayonza Physical Campus Extension',          content: 'Our physical training center in Kayonza (Mukarange Sector) has added new practice booths for Piano and Violin students. Drop by to practice!', date: '2026-05-22', category: 'Campus' }
];

const DEFAULT_LESSONS = [
  { id: 'les-1', courseId: 'piano',    title: 'Lesson 1: Introduction to Keys & Posture',        videoUrl: 'https://www.youtube.com/embed/g2J03H2J0rM', content: 'In this session, learn proper hand positioning and identify the white and black keys on the keyboard. Proper wrist elevation and curved fingers are essential.',     audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', pdfUrl: '#' },
  { id: 'les-2', courseId: 'solfage',  title: 'Lesson 1: Understanding the Treble Clef',         videoUrl: 'https://www.youtube.com/embed/V6W4eB_33Ww', content: 'An essential foundation for reading music notes on the treble staff. Master note placement and sight-singing with do-re-mi solfège syllables.',                  audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', pdfUrl: '#' },
  { id: 'les-3', courseId: 'guitar',   title: 'Lesson 1: First Chords — G, C, D Major',          videoUrl: 'https://www.youtube.com/embed/k5k0E_e2d7I', content: 'Unlock thousands of songs with these three fundamental guitar chords. Practice clean finger placement and smooth chord transitions.',                             audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', pdfUrl: '#' },
  { id: 'les-4', courseId: 'violine',  title: 'Lesson 1: Holding the Bow & Open Strings',        videoUrl: 'https://www.youtube.com/embed/5DgNMAnCBzM', content: 'Learn the correct bow hold (Franco-Belgian grip), relaxed shoulder posture, and how to draw a straight, resonant tone across the open G, D, A, and E strings. Focus on even bow pressure and smooth arm movement.', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', pdfUrl: '#' },
  { id: 'les-5', courseId: 'tolomplet',title: 'Lesson 1: Embouchure & First Notes on Trumpet',   videoUrl: 'https://www.youtube.com/embed/U88c-YMQ0mI', content: 'Develop your embouchure — the correct way to shape your lips and direct your airstream into the mouthpiece. Practice producing clear open tones: G4, C5, and E5. Learn proper breath support and tongue articulation (Ta-Ka method).', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', pdfUrl: '#' }
];

const MOCK_QUIZ_QUESTIONS = {
  solfage:   [ { q: 'What note is on the second line of the treble clef staff?',                o: ['A','B','G','C'],           a: 2 }, { q: 'How many beats does a quarter note get in 4/4?',                         o: ['1','2','4','0.5'],        a: 0 }, { q: 'What is the interval between C and G?',                                 o: ['Third','Fifth','Fourth','Octave'], a: 1 }, { q: 'What does Solfeggio help develop?',                                      o: ['Finger speed','Sight-singing & ear training','Breath power','Drumming speed'], a: 1 }, { q: 'What note rests on the middle line of the treble clef?',                 o: ['B','D','F','G'],          a: 0 } ],
  piano:     [ { q: 'How many keys are on a standard acoustic grand piano?',                   o: ['76','88','61','92'],       a: 1 }, { q: 'Proper hand posture on the piano is:',                                   o: ['Flat fingers','Curved fingers as if holding an apple','Stiff wrists','Thumb under palm'], a: 1 }, { q: 'Where is Middle C located?',                                             o: ['Far left','Far right','Middle near the brand logo','On any black key'], a: 2 }, { q: 'Which pedal is the sustain pedal?',                                      o: ['Left','Middle','Right','None'], a: 2 }, { q: 'A C-major scale has how many black keys?',                               o: ['0','1','3','5'],          a: 0 } ],
  guitar:    [ { q: 'Standard tuning notes for guitar (6th to 1st string)?',                   o: ['E A D G B E','E B G D A E','A D G C F A','E A C G D E'], a: 0 }, { q: 'Chords in a standard 3-chord G Major progression?',                      o: ['G, C, D','G, Am, Bm','C, F, G','A, D, E'], a: 0 }, { q: 'How many frets does a typical acoustic guitar have?',                    o: ['12','19-21','24','15'],   a: 1 }, { q: 'Purpose of a guitar capo?',                                              o: ['Tuning','Raising pitch of all strings','Sustaining notes','Muting vibration'], a: 1 }, { q: 'Which finger plays the bass string in standard fingerstyle?',            o: ['Index','Middle','Ring','Thumb'], a: 3 } ],
  violine:   [ { q: 'Standard open strings on a violin (lowest to highest)?',                  o: ['G, D, A, E','C, G, D, A','E, A, D, G','G, C, E, A'], a: 0 }, { q: 'Violin bow hair is traditionally made from?',                             o: ['Nylon','Horsehair','Steel wire','Silk'], a: 1 }, { q: 'Where does the violinist place their chin?',                             o: ['Fingerboard','Chin rest','Bridge','Tailpiece'], a: 1 }, { q: 'Vibrato does what to the sound?',                                        o: ['Makes it louder','Causes slight rapid pitch variation','Stops sound','Mutes volume'], a: 1 }, { q: 'Violins do NOT have which of the following?',                            o: ['Frets','Pegs','F-holes','Bridge'], a: 0 } ],
  tolomplet: [ { q: 'How many valves does a standard B-flat trumpet have?',                    o: ['3','4','2','5'],           a: 0 }, { q: 'The lip technique for brass instruments is called?',                     o: ['Embouchure','Vibrato','Staccato','Glissando'], a: 0 }, { q: 'What key is the standard orchestral trumpet in?',                        o: ['C','B-flat','E-flat','F'], a: 1 }, { q: 'How do you change pitch besides pressing valves?',                       o: ['Adjusting tuning slide','Varying lip tension and air speed','Blowing harder','Moving the bell'], a: 1 }, { q: 'Which brass instrument is higher in pitch than the trumpet?',            o: ['French Horn','Trombone','None (trumpet is highest)','Tuba'], a: 2 } ],
  drooms:    [ { q: 'What drum is typically played using a foot pedal?',                        o: ['Snare','Bass drum (kick)','Tom-tom','Floor tom'], a: 1 }, { q: 'Standard drumstick size for general playing?',                           o: ['5A','2B','7A','5B'],      a: 0 }, { q: 'Which part consists of two cymbals facing each other?',                  o: ['Crash','Ride','Hi-hat','Splash'], a: 2 }, { q: 'Hitting the drumhead and rim simultaneously is called?',                 o: ['Rimshot','Flam','Roll','Paradiddle'], a: 0 }, { q: 'A paradiddle sticking pattern is?',                                      o: ['RLRR LRLL','RLRL RLRL','RRLL RRLL','RLLR LRRL'], a: 0 } ]
};

// ═══════════════════════════════════════════════════════════════
//  INDEXEDDB CONSTANTS (Fallback)
// ═══════════════════════════════════════════════════════════════
const IDB_NAME    = 'DeeplySkyDB';
const IDB_VERSION = 2;
const IDB_STORE   = 'music_academy_store';
const IDB_KEY     = 'state_document';

// ═══════════════════════════════════════════════════════════════
//  DATABASE CLASS
// ═══════════════════════════════════════════════════════════════
class DeeplySkyDB {
  constructor() {
    this.data        = null;
    this.initialized = false;
    this.useFirebase = false;
    this.fsDB        = null;   // Firestore instance
  }

  // ─── PUBLIC INIT ──────────────────────────────────────────────
  async init() {
    const firebaseReady = (typeof firebase !== 'undefined') &&
                          (typeof FIREBASE_CONFIG !== 'undefined') &&
                          (typeof FIREBASE_CONFIGURED !== 'undefined') &&
                          FIREBASE_CONFIGURED;

    if (firebaseReady) {
      try {
        if (!firebase.apps.length) {
          firebase.initializeApp(FIREBASE_CONFIG);
        }
        this.fsDB        = firebase.firestore();
        this.useFirebase = true;
        await this._loadFromFirestore();
        this.logActivity('System', 'DB Init', '🔥 Connected to Firebase Firestore cloud database.');
        console.log('%c[DeeplySky DB] 🔥 Firebase Firestore connected', 'color:#00D2FF;font-weight:bold');
        return;
      } catch (err) {
        console.warn('[DeeplySky DB] Firebase failed, falling back to IndexedDB:', err.message);
        this.useFirebase = false;
      }
    }

    await this._loadFromIndexedDB();
    this.logActivity('System', 'DB Init', '💾 Running on IndexedDB (local storage).');
    console.log('%c[DeeplySky DB] 💾 IndexedDB mode (local)', 'color:#FFAC1C;font-weight:bold');
  }

  // ─── PRIVATE: FIRESTORE LOAD ───────────────────────────────────
  async _loadFromFirestore() {
    const fs = this.fsDB;

    const [appsSnap, studSnap, annSnap, lesSnap, crsSnap,
           paySnap,  supSnap,  logSnap,  bkSnap, exSnap] = await Promise.all([
      fs.collection('applications').get(),
      fs.collection('students').get(),
      fs.collection('announcements').get(),
      fs.collection('lessons').get(),
      fs.collection('courses').get(),
      fs.collection('payments').get(),
      fs.collection('support').get(),
      fs.collection('logs').orderBy('ts', 'desc').limit(100).get().catch(() => ({ docs: [] })),
      fs.collection('books').get(),
      fs.collection('exams').get()
    ]);

    const snap2arr = snap => snap.docs.map(d => ({ _id: d.id, ...d.data() }));

    this.data = {
      applications: snap2arr(appsSnap),
      students:     snap2arr(studSnap),
      announcements: annSnap.empty ? DEFAULT_ANNOUNCEMENTS : snap2arr(annSnap),
      lessons:       lesSnap.empty ? DEFAULT_LESSONS        : snap2arr(lesSnap),
      courses:       crsSnap.empty ? DEFAULT_COURSES        : snap2arr(crsSnap),
      payments:      snap2arr(paySnap),
      support:       snap2arr(supSnap),
      logs:          snap2arr(logSnap),
      books:         snap2arr(bkSnap),
      exams:         snap2arr(exSnap),
      faculties:     []
    };

    // Seed default collections if empty
    if (annSnap.empty) await this._seedCollection('announcements', DEFAULT_ANNOUNCEMENTS);
    if (lesSnap.empty) await this._seedCollection('lessons',       DEFAULT_LESSONS);
    if (crsSnap.empty) await this._seedCollection('courses',       DEFAULT_COURSES);

    this.initialized = true;
  }

  async _seedCollection(name, items) {
    try {
      const batch = this.fsDB.batch();
      items.forEach(item => {
        batch.set(this.fsDB.collection(name).doc(item.id), item);
      });
      await batch.commit();
    } catch (err) {
      console.warn('[DeeplySky DB] Seed error for', name, err);
    }
  }

  // ─── PRIVATE: FIRESTORE WRITE (fire-and-forget) ────────────────
  _fsWrite(collection, docId, data) {
    if (!this.useFirebase || !this.fsDB) return;
    // Remove internal _id field before writing
    const { _id, ...clean } = data;
    this.fsDB.collection(collection).doc(docId).set(clean, { merge: true })
      .catch(err => console.warn('[DeeplySky DB] Write error:', err));
  }

  _fsUpdate(collection, docId, fields) {
    if (!this.useFirebase || !this.fsDB) return;
    this.fsDB.collection(collection).doc(docId).update(fields)
      .catch(err => console.warn('[DeeplySky DB] Update error:', err));
  }

  _fsDelete(collection, docId) {
    if (!this.useFirebase || !this.fsDB) return;
    this.fsDB.collection(collection).doc(docId).delete()
      .catch(err => console.warn('[DeeplySky DB] Delete error:', err));
  }

  // ─── PRIVATE: INDEXEDDB FALLBACK ──────────────────────────────
  _loadFromIndexedDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);

      req.onupgradeneeded = e => {
        const idb = e.target.result;
        if (!idb.objectStoreNames.contains(IDB_STORE)) {
          idb.createObjectStore(IDB_STORE);
        }
      };

      req.onsuccess = e => {
        const idb = e.target.result;
        const tx  = idb.transaction(IDB_STORE, 'readonly');
        const get = tx.objectStore(IDB_STORE).get(IDB_KEY);

        get.onsuccess = () => {
          const state = get.result;
          if (!state) {
            this.data = {
              applications: [], students: [],
              announcements: DEFAULT_ANNOUNCEMENTS,
              lessons:       DEFAULT_LESSONS,
              courses:       DEFAULT_COURSES,
              payments: [], support: [], logs: [],
              books: [], exams: [], faculties: []
            };
          } else {
            this.data = state;
            // Schema migration guards
            ['applications','students','announcements','lessons','courses',
             'payments','support','logs','books','exams','faculties'].forEach(k => {
              if (!this.data[k]) this.data[k] = (k === 'announcements') ? DEFAULT_ANNOUNCEMENTS :
                                                 (k === 'lessons')       ? DEFAULT_LESSONS       :
                                                 (k === 'courses')       ? DEFAULT_COURSES       : [];
            });

            // Self-heal/merge missing default lessons & courses
            let didUpdate = false;
            DEFAULT_LESSONS.forEach(dl => {
              if (!this.data.lessons.some(l => l.id === dl.id)) {
                this.data.lessons.push(dl);
                didUpdate = true;
              }
            });
            DEFAULT_COURSES.forEach(dc => {
              if (!this.data.courses.some(c => c.id === dc.id)) {
                this.data.courses.push(dc);
                didUpdate = true;
              }
            });
            if (didUpdate) {
              this._saveToIndexedDB();
            }
          }
          this.initialized = true;
          resolve();
        };
        get.onerror = () => reject(get.error);
      };
      req.onerror = e => reject(e.target.error);
    });
  }

  _saveToIndexedDB() {
    if (this.useFirebase || !this.data) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onsuccess = e => {
        const idb = e.target.result;
        const tx  = idb.transaction(IDB_STORE, 'readwrite');
        const put = tx.objectStore(IDB_STORE).put(this.data, IDB_KEY);
        put.onsuccess = () => resolve();
        put.onerror   = () => reject(put.error);
      };
      req.onerror = e => reject(e.target.error);
    });
  }

  // Unified save — routes to correct backend
  save() {
    if (this.useFirebase) return Promise.resolve(); // Firestore writes happen per-operation
    return this._saveToIndexedDB();
  }

  // ═══════════════════════════════════════════════════════════════
  //  LOGGING ENGINE
  // ═══════════════════════════════════════════════════════════════
  logActivity(actor, action, details) {
    if (!this.data) return;
    const entry = {
      id:        'LOG-' + Date.now() + '-' + Math.floor(1000 + Math.random() * 9000),
      ts:        Date.now(),
      timestamp: new Date().toLocaleString(),
      actor, action, details
    };
    this.data.logs.unshift(entry);
    if (this.data.logs.length > 200) this.data.logs = this.data.logs.slice(0, 200);
    this._fsWrite('logs', entry.id, entry);
    this._saveToIndexedDB();
    return entry;
  }

  getLogs() { return this.data.logs; }

  // ═══════════════════════════════════════════════════════════════
  //  APPLICATIONS
  // ═══════════════════════════════════════════════════════════════
  addApplication(appData) {
    const newApp = {
      id:        'APP-' + Math.floor(100000 + Math.random() * 900000),
      timestamp: new Date().toISOString(),
      status:    'pending',
      history:   [{ status: 'pending', date: new Date().toLocaleString(), note: 'Application submitted, pending review.' }],
      ...appData
    };
    this.data.applications.push(newApp);
    this._fsWrite('applications', newApp.id, newApp);
    this.logActivity('Candidate: ' + appData.fullName, 'Applied', `Submitted application for course ${appData.courseId}.`);
    this.save();
    return newApp;
  }

  getApplications()          { return this.data.applications; }
  getApplicationById(id)     { return this.data.applications.find(a => a.id === id); }
  getApplicationByEmail(em)  { return this.data.applications.find(a => a.email?.toLowerCase() === em.toLowerCase()); }

  updateApplicationStatus(id, status, notes = '') {
    const app = this.getApplicationById(id);
    if (!app) return false;
    app.status = status;
    app.history.push({ status, date: new Date().toLocaleString(), note: notes || `Status changed to ${status}.` });
    this._fsWrite('applications', id, app);
    this.logActivity('Admin', 'Update Application', `Application ${id} → ${status}.`);
    this.save();
    return true;
  }

  // ═══════════════════════════════════════════════════════════════
  //  STUDENTS
  // ═══════════════════════════════════════════════════════════════
  registerStudent(name, email, password, appRefId) {
    if (this.data.students.find(s => s.email?.toLowerCase() === email.toLowerCase())) {
      throw new Error('A student account with this email already exists.');
    }
    const appRef = this.getApplicationById(appRefId);
    if (!appRef)                       throw new Error('Admission application not found.');
    if (appRef.status !== 'approved')  throw new Error('Your application has not been approved yet.');

    const student = {
      id:              'deepsky-' + Math.floor(10000 + Math.random() * 90000),
      name,
      email:           email.toLowerCase(),
      password,
      applicationId:   appRefId,
      profilePic:      appRef.profilePic || '',
      enrolledCourses: [],
      registeredDate:  new Date().toISOString().split('T')[0]
    };
    this.data.students.push(student);
    this._fsWrite('students', student.id, student);
    this.logActivity('Student: ' + name, 'Registration', `Account registered. ID: ${student.id}.`);
    this.save();
    return student;
  }

  loginStudent(emailOrId, password) {
    const key = (emailOrId || '').toLowerCase();
    const student = this.data.students.find(
      s => (s.email?.toLowerCase() === key || s.id?.toLowerCase() === key) && s.password === password
    );
    if (student) this.logActivity('Student: ' + student.name, 'Login', 'Signed in to student workspace.');
    return student || null;
  }

  getStudentById(id) { return this.data.students.find(s => s.id === id); }

  enrollStudentInCourse(studentId, sel) {
    const student = this.getStudentById(studentId);
    if (!student) throw new Error('Student not found.');
    const course = this.getCourses().find(c => c.id === sel.courseId);
    if (!course)  throw new Error('Course not found.');

    if (!student.enrolledCourses) student.enrolledCourses = [];
    if (student.enrolledCourses.find(c => c.courseId === course.id)) {
      throw new Error('Already enrolled in this course.');
    }

    const enrollment = {
      courseId:      course.id,
      name:          course.name,
      price:         course.price,
      duration:      course.duration,
      melodic:       sel.melodic,
      wayOfStudying: sel.wayOfStudying,
      schedule:      sel.schedule,
      enrolledAt:    new Date().toISOString().split('T')[0],
      status:        'active'
    };
    student.enrolledCourses.push(enrollment);
    this._fsWrite('students', studentId, student);
    this.logActivity('Student: ' + student.name, 'Enrollment', `Enrolled in ${course.name} (${sel.wayOfStudying}).`);
    this.save();
    return enrollment;
  }

  // ═══════════════════════════════════════════════════════════════
  //  ANNOUNCEMENTS
  // ═══════════════════════════════════════════════════════════════
  addAnnouncement(title, content, category) {
    const ann = {
      id:       'ann-' + Date.now(),
      title, content,
      category: category || 'General',
      date:     new Date().toISOString().split('T')[0]
    };
    this.data.announcements.unshift(ann);
    this._fsWrite('announcements', ann.id, ann);
    this.logActivity('Admin', 'Broadcast', `Published announcement: "${title}".`);
    this.save();
    return ann;
  }

  getAnnouncements() { return this.data.announcements; }

  // ═══════════════════════════════════════════════════════════════
  //  LESSONS & COURSES
  // ═══════════════════════════════════════════════════════════════
  addLesson(courseId, title, videoUrl, content, audioUrl = '', pdfUrl = '') {
    const lesson = {
      id:       'les-' + Date.now(),
      courseId, title, videoUrl, content,
      audioUrl: audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      pdfUrl:   pdfUrl   || '#'
    };
    this.data.lessons.push(lesson);
    this._fsWrite('lessons', lesson.id, lesson);
    this.logActivity('Admin', 'Upload Lesson', `Uploaded "${title}" for ${courseId}.`);
    this.save();
    return lesson;
  }

  getLessons()                 { return this.data.lessons; }
  getLessonsByCourse(courseId) { return this.data.lessons.filter(l => l.courseId === courseId); }

  addCourse(name, price, duration, description, image = '') {
    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const course = {
      id, name,
      price:       parseInt(price),
      duration, description,
      image: image || 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400'
    };
    this.data.courses.push(course);
    this._fsWrite('courses', id, course);
    this.logActivity('Admin', 'New Faculty', `Created course: ${name}.`);
    this.save();
    return course;
  }

  getCourses() {
    // Merge static seed + dynamic courses stored in data
    const seededIds  = new Set(DEFAULT_COURSES.map(c => c.id));
    const dynamic    = (this.data.courses || []).filter(c => !seededIds.has(c.id));
    return [...DEFAULT_COURSES, ...dynamic];
  }

  // ═══════════════════════════════════════════════════════════════
  //  PAYMENTS
  // ═══════════════════════════════════════════════════════════════
  recordPayment(studentId, courseId, amount, transactionId, method) {
    const payment = {
      id:            'TXN-' + Math.floor(100000 + Math.random() * 900000),
      studentId, courseId, amount, transactionId,
      method:        method || 'MTN Mobile Money',
      date:          new Date().toISOString().split('T')[0]
    };
    this.data.payments.push(payment);
    this._fsWrite('payments', payment.id, payment);
    this.logActivity('System', 'Payment', `${amount.toLocaleString()} FRW from student ${studentId} for ${courseId}.`);
    this.save();
    return payment;
  }

  getPayments()                     { return this.data.payments; }
  getPaymentsByStudent(studentId)   { return this.data.payments.filter(p => p.studentId === studentId); }

  // ═══════════════════════════════════════════════════════════════
  //  SUPPORT REQUESTS
  // ═══════════════════════════════════════════════════════════════
  addSupportRequest(name, email, message) {
    const query = {
      id:     'SUP-' + Math.floor(1000 + Math.random() * 9000),
      name, email, message,
      status: 'open',
      date:   new Date().toISOString().split('T')[0]
    };
    this.data.support.push(query);
    this._fsWrite('support', query.id, query);
    this.logActivity('User: ' + name, 'Support Ticket', `Ticket ${query.id} submitted.`);
    this.save();
    return query;
  }

  getSupportRequests() { return this.data.support; }

  resolveSupportRequest(id) {
    const q = this.data.support.find(x => x.id === id);
    if (!q) return false;
    q.status = 'resolved';
    this._fsUpdate('support', id, { status: 'resolved' });
    this.logActivity('Admin', 'Resolve Ticket', `Ticket ${id} resolved.`);
    this.save();
    return true;
  }

  // ═══════════════════════════════════════════════════════════════
  //  REFERENCE BOOKS (PDF Library)
  // ═══════════════════════════════════════════════════════════════
  addBook(courseId, title, fileBase64, description) {
    const book = {
      id:          'BK-' + Date.now(),
      courseId, title,
      fileName:    title.replace(/\s+/g, '_') + '.pdf',
      fileData:    fileBase64,
      description,
      date:        new Date().toISOString().split('T')[0]
    };
    if (!this.data.books) this.data.books = [];
    this.data.books.push(book);
    this._fsWrite('books', book.id, book);
    this.logActivity('Admin', 'Upload Book', `Uploaded "${title}" for ${courseId}.`);
    this.save();
    return book;
  }

  getBooks()                   { return this.data.books  || []; }
  getBooksByCourse(courseId)   { return (this.data.books || []).filter(b => b.courseId === courseId); }

  // ═══════════════════════════════════════════════════════════════
  //  EXAM ENGINE
  // ═══════════════════════════════════════════════════════════════
  getQuizQuestionsForCourse(courseId) {
    return MOCK_QUIZ_QUESTIONS[courseId] || [
      { q: 'What is the primary rhythm notation unit?', o: ['Whole Note','Staff','Clef','Tuning'],           a: 0 },
      { q: 'Consistent practice includes:',             o: ['Speed training','Regular schedule','Loud volumes','Stiff fingers'], a: 1 },
      { q: 'Recommended daily practice for beginners?', o: ['30–60 minutes','5 hours','10 minutes','None'], a: 0 },
      { q: 'In music, "tempo" refers to:',              o: ['Volume','Speed','Harmony','Intervals'],         a: 1 },
      { q: 'A melody is composed of:',                  o: ['Single pitches in succession','Chords','Drum syncs','Rest marks'], a: 0 }
    ];
  }

  recordExamAttempt(studentId, courseId, moduleTitle, score, totalQuestions, answers) {
    const attempt = {
      id:            'EXM-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900),
      studentId, courseId, moduleTitle,
      score, totalQuestions,
      percentage:    Math.round((score / totalQuestions) * 100),
      answers,
      date:          new Date().toLocaleString(),
      passed:        (score / totalQuestions) >= 0.8
    };
    if (!this.data.exams) this.data.exams = [];
    this.data.exams.push(attempt);
    this._fsWrite('exams', attempt.id, attempt);
    this.logActivity('Student: ' + studentId, 'Exam', `${moduleTitle} — ${score}/${totalQuestions} (${attempt.percentage}%) ${attempt.passed ? 'PASS' : 'FAIL'}.`);
    this.save();
    return attempt;
  }

  getExamAttempts()                   { return this.data.exams || []; }
  getExamAttemptsByStudent(studentId) { return (this.data.exams || []).filter(e => e.studentId === studentId); }

  // ─── Utility ───────────────────────────────────────────────────
  clearAll() {
    return new Promise(resolve => {
      const req = indexedDB.deleteDatabase(IDB_NAME);
      req.onsuccess = () => this.init().then(resolve);
      req.onerror   = () => this.init().then(resolve);
    });
  }
}

// ═══════════════════════════════════════════════════════════════
//  GLOBAL INSTANCE
// ═══════════════════════════════════════════════════════════════
const db = new DeeplySkyDB();
window.db = db;
