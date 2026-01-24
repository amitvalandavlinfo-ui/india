/* =====================================================
   1. INTRO ANIMATION & PARTICLES
===================================================== */
const canvas = document.getElementById('intro-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.speed = Math.random() * 5 + 2;
        this.angle = Math.random() * Math.PI * 2;
        this.color = ['#FF9933', '#FFFFFF', '#138808'][Math.floor(Math.random() * 3)];
        this.size = Math.random() * 4 + 1;
        this.life = 100;
        this.vx = Math.cos(this.angle) * this.speed;
        this.vy = Math.sin(this.angle) * this.speed;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= 1.5;
        this.size *= 0.96;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function createBlast() {
    for (let i = 0; i < 150; i++) particles.push(new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, i) => {
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
    });
    if (particles.length > 0) requestAnimationFrame(animateParticles);
}

/* =====================================================
   2. MAIN DOM LOGIC
===================================================== */
document.addEventListener('DOMContentLoaded', () => {

    const audio = document.getElementById('bg-music');
    const enterBtn = document.getElementById('enter-btn');
    const overlay = document.getElementById('intro-overlay');
    const musicToggle = document.getElementById('music-toggle');

    /* ---------- AUDIO SETUP (MOBILE SAFE) ---------- */
    audio.volume = 1.0;
    audio.muted = true; // 🔑 MUST for mobile

    let musicStarted = false;

    function startMusic() {
        if (musicStarted) return;

        audio.play().then(() => {
            audio.muted = false;
            musicStarted = true;

            musicToggle.classList.remove('paused');
            musicToggle.classList.add('playing');
        }).catch(err => {
            console.log('Audio blocked:', err);
        });
    }

    // 🔥 REAL USER TAP (overlay + button)
    overlay.addEventListener('touchstart', startMusic, { passive: true });
    overlay.addEventListener('click', startMusic);

    enterBtn.addEventListener('touchstart', startMusic, { passive: true });
    enterBtn.addEventListener('click', startMusic);

    /* ---------- PARTICLES ---------- */
    createBlast();
    animateParticles();

    /* ---------- GSAP INTRO ---------- */
    const tl = gsap.timeline();
    tl.to("#intro-text-1", { opacity: 1, duration: 1.5, y: -20 })
      .to("#intro-text-2", { opacity: 1, duration: 1.5, delay: 0.5 })
      .to("#enter-btn", { opacity: 1, y: 0, duration: 0.8, ease: "back.out(1.7)" }, "-=0.5");

    /* =================================================
       ENTER EXPERIENCE (NO FAKE CLICK)
    ================================================= */
    function startExperience() {
        gsap.to(overlay, {
            opacity: 0,
            duration: 1,
            onComplete: () => {
                overlay.style.display = 'none';
                initScrollAnimations();
            }
        });
    }

    // Manual button click
    enterBtn.addEventListener('click', startExperience);

    // ⏳ AUTO ENTER AFTER 15 SECONDS
    setTimeout(() => {
        startExperience(); // ✅ direct call
    }, 15000);

    /* ---------- MUSIC TOGGLE ---------- */
    musicToggle.addEventListener('click', () => {
        if (audio.paused) {
            audio.play();
            musicToggle.classList.remove('paused');
            musicToggle.classList.add('playing');
        } else {
            audio.pause();
            musicToggle.classList.remove('playing');
            musicToggle.classList.add('paused');
        }
    });

});

/* =====================================================
   3. SCROLL ANIMATIONS
===================================================== */
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    gsap.to("#hero-flag", { opacity: 1, y: 0, duration: 1.2 });
    gsap.to(".hero-text", { opacity: 1, y: 0, duration: 1, delay: 0.3 });

    gsap.utils.toArray('.section-title').forEach(section => {
        gsap.from(section, {
            scrollTrigger: { trigger: section, start: "top 80%" },
            y: 30,
            opacity: 0,
            duration: 0.8
        });
    });

    gsap.utils.toArray('.info-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: { trigger: card, start: "top 85%" },
            y: 50,
            opacity: 0,
            duration: 0.8,
            delay: i * 0.2
        });
    });

    gsap.utils.toArray('.gallery-item').forEach((item, i) => {
        gsap.from(item, {
            scrollTrigger: { trigger: item, start: "top 90%" },
            scale: 0.9,
            opacity: 0,
            duration: 0.6,
            delay: i * 0.1
        });
    });
                          }





/* =====================================================
   4. QUIZ LOGIC (RESTORED)
===================================================== */

const quizData = [
    {
        q: "When did the Constitution of India come into effect?",
        options: ["26 Nov 1949", "15 Aug 1947", "26 Jan 1950", "2 Oct 1948"],
        a: 2
    },
    {
        q: "Who was the Chairman of the Drafting Committee?",
        options: ["Jawaharlal Nehru", "Dr. B.R. Ambedkar", "Sardar Patel", "Dr. Rajendra Prasad"],
        a: 1
    },
    {
        q: "How many spokes does the Ashoka Chakra have?",
        options: ["20", "22", "24", "26"],
        a: 2
    },
    {
        q: "What does the Saffron color in the flag represent?",
        options: ["Peace", "Truth", "Growth", "Strength & Courage"],
        a: 3
    },
    {
        q: "Who takes the military salute during the parade in New Delhi?",
        options: ["The Prime Minister", "The President", "The Chief Justice", "The Defence Minister"],
        a: 1
    }
];

let currentQ = 0;
let score = 0;
let answered = false;

const qContainer = document.getElementById('quiz-container');
const rContainer = document.getElementById('result-container');
const qText = document.getElementById('question-text');
const optContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');
const qNum = document.getElementById('question-number');
const progressBar = document.getElementById('progress-bar');
const feedback = document.getElementById('feedback');

function loadQuiz() {
    answered = false;
    nextBtn.classList.add('hidden');
    feedback.innerHTML = '';

    const data = quizData[currentQ];
    qNum.innerText = `Question ${currentQ + 1} of ${quizData.length}`;
    qText.innerText = data.q;

    progressBar.style.width = `${(currentQ / quizData.length) * 100}%`;

    optContainer.innerHTML = '';
    data.options.forEach((opt, index) => {
        const btn = document.createElement('div');
        btn.className =
            'option-btn border border-gray-200 p-4 rounded-lg cursor-pointer text-gray-700 font-medium hover:bg-orange-50';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(index, btn);
        optContainer.appendChild(btn);
    });
}

function checkAnswer(selected, btnElement) {
    if (answered) return;
    answered = true;

    const correct = quizData[currentQ].a;
    const allOpts = optContainer.children;

    if (selected === correct) {
        score++;
        btnElement.classList.add('correct');
        feedback.innerHTML = '<span class="text-green-600">Correct! 🎉</span>';
    } else {
        btnElement.classList.add('wrong');
        allOpts[correct].classList.add('correct');
        feedback.innerHTML =
            '<span class="text-red-600">Oops! Correct answer highlighted.</span>';
    }

    nextBtn.classList.remove('hidden');
}

nextBtn.onclick = () => {
    currentQ++;
    if (currentQ < quizData.length) {
        loadQuiz();
    } else {
        showResults();
    }
};

function showResults() {
    qContainer.classList.add('hidden');
    rContainer.classList.remove('hidden');
    document.getElementById('final-score').innerText = score;
    progressBar.style.width = '100%';
}

function restartQuiz() {
    score = 0;
    currentQ = 0;
    rContainer.classList.add('hidden');
    qContainer.classList.remove('hidden');
    loadQuiz();
}

// Initial load
loadQuiz();
