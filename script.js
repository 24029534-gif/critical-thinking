/* ============================================
   批判性思维训练网站 - 交互脚本 v2
   ============================================ */

(function() {
  'use strict';

  // ==========================================
  // 1. 主题切换（亮/暗）
  // ==========================================
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('ct-theme') || 'light';
  document.body.setAttribute('data-theme', savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.body.getAttribute('data-theme');
      const next = current === 'light' ? 'dark' : 'light';
      document.body.setAttribute('data-theme', next);
      localStorage.setItem('ct-theme', next);
    });
  }

  // ==========================================
  // 2. 移动端导航
  // ==========================================
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  // ==========================================
  // 3. 案例库筛选
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const caseCards = document.querySelectorAll('.case-card');
  if (filterBtns.length && caseCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        caseCards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = '';
            card.style.animation = 'fadeInUp .5s var(--ease)';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // ==========================================
  // 4. 测验引擎
  // ==========================================
  class Quiz {
    constructor(container, questions) {
      this.container = container;
      this.questions = questions;
      this.currentIndex = 0;
      this.answers = new Array(questions.length).fill(null);
      this.score = 0;
      this.render();
    }
    render() {
      const q = this.questions[this.currentIndex];
      const total = this.questions.length;
      const progressPct = ((this.currentIndex) / total) * 100;

      this.container.innerHTML = `
        <div class="quiz-card">
          <div class="quiz-progress">
            <span>Question <strong>${String(this.currentIndex + 1).padStart(2, '0')}</strong> / ${String(total).padStart(2, '0')}</span>
            <div class="quiz-progress-bar">
              <div class="quiz-progress-fill" style="width:${progressPct}%"></div>
            </div>
            <span>Score: <strong>${this.score}</strong></span>
          </div>
          <div class="quiz-question">${q.question}</div>
          ${q.context ? `<div class="quiz-context">${q.context}</div>` : ''}
          <div class="quiz-options" id="quizOptions">
            ${q.options.map((opt, i) => `
              <button class="quiz-option" data-index="${i}">
                <span class="option-letter">${String.fromCharCode(65 + i)}</span>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>
          <div class="quiz-explain" id="quizExplain">
            <strong class="quiz-explain-title">点击选项查看对错</strong>
            <p>${q.explanation}</p>
          </div>
          <div class="quiz-actions" id="quizActions" style="display:none;">
            <button class="btn btn-primary" id="nextBtn">
              ${this.currentIndex < total - 1 ? '下一题 →' : '查看结果'}
            </button>
          </div>
        </div>
      `;

      const options = this.container.querySelectorAll('.quiz-option');
      const explain = this.container.querySelector('#quizExplain');
      const actions = this.container.querySelector('#quizActions');
      const nextBtn = this.container.querySelector('#nextBtn');

      options.forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.answers[this.currentIndex] !== null) return;
          const selected = parseInt(btn.dataset.index);
          this.answers[this.currentIndex] = selected;
          if (selected === q.correct) this.score++;

          // 动态更新对错文字（之前是模板字符串里写死，现在在点击时更新）
          const explainTitle = this.container.querySelector('.quiz-explain-title');
          if (explainTitle) {
            explainTitle.textContent = selected === q.correct ? '✓ 答对了' : '✗ 答错了';
          }

          options.forEach((b, i) => {
            b.disabled = true;
            if (i === q.correct) b.classList.add('correct');
            else if (i === selected) b.classList.add('wrong');
          });

          explain.classList.add('show');
          actions.style.display = 'flex';
        });
      });

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (this.currentIndex < total - 1) {
            this.currentIndex++;
            this.render();
          } else {
            this.showResult();
          }
        });
      }
    }

    showResult() {
      const total = this.questions.length;
      const pct = Math.round((this.score / total) * 100);
      const grade = pct >= 90 ? '独立思考者' :
                    pct >= 70 ? '批判新星' :
                    pct >= 50 ? '正在路上' : '需要练习';

      const stats = JSON.parse(localStorage.getItem('ct-stats') || '{}');
      stats.quizzesTaken = (stats.quizzesTaken || 0) + 1;
      stats.totalCorrect = (stats.totalCorrect || 0) + this.score;
      stats.totalQuestions = (stats.totalQuestions || 0) + total;
      localStorage.setItem('ct-stats', JSON.stringify(stats));

      this.container.innerHTML = `
        <div class="quiz-card" style="text-align:center;">
          <div style="font-size:72px; margin-bottom:16px; font-family:'Fraunces',serif; color:var(--vermillion);">${pct >= 70 ? '◈' : '◇'}</div>
          <h2 style="font-family:'Fraunces',serif; font-size:48px; font-weight:500; margin-bottom:12px; letter-spacing:-.02em;">${grade}</h2>
          <p style="font-size:18px; color:var(--ash); margin-bottom:40px; font-family:'Fraunces',serif; font-style:italic;">
            你答对了 <strong style="color:var(--vermillion);">${this.score}</strong> / ${total} 题（${pct}%）
          </p>
          <div class="progress-stats" style="max-width:480px; margin:0 auto 32px;">
            <div class="progress-stat">
              <div class="progress-stat-num ok">${this.score}</div>
              <div class="progress-stat-label">答对</div>
            </div>
            <div class="progress-stat">
              <div class="progress-stat-num accent">${total - this.score}</div>
              <div class="progress-stat-label">答错</div>
            </div>
            <div class="progress-stat">
              <div class="progress-stat-num">${pct}<span style="font-size:24px; opacity:.5">%</span></div>
              <div class="progress-stat-label">正确率</div>
            </div>
          </div>
          <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
            <button class="btn btn-primary" id="retryBtn">再来一次 →</button>
            <a href="cases.html" class="btn btn-ghost">看更多案例</a>
          </div>
        </div>
      `;
      this.container.querySelector('#retryBtn').addEventListener('click', () => {
        this.currentIndex = 0;
        this.answers = new Array(this.questions.length).fill(null);
        this.score = 0;
        this.render();
      });
    }
  }

  // ==========================================
  // 5. 启动测验
  // ==========================================
  const quizContainer = document.getElementById('quizContainer');
  if (quizContainer && typeof window.CT_QUIZ_DATA !== 'undefined') {
    new Quiz(quizContainer, window.CT_QUIZ_DATA);
  }

  // ==========================================
  // 6. 滚动进入动画
  // ==========================================
  const animTargets = document.querySelectorAll(
    '.knowledge-card, .case-card, .pain-card, .unit-card, .pull-quote, .path-step, .section-header, .stat-strip-item'
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    animTargets.forEach(c => observer.observe(c));
  }

  // ==========================================
  // 7. 进度统计展示
  // ==========================================
  const stats = JSON.parse(localStorage.getItem('ct-stats') || '{}');
  const statsBox = document.getElementById('progressStats');
  if (statsBox) {
    const total = stats.totalQuestions || 0;
    const correct = stats.totalCorrect || 0;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    statsBox.innerHTML = `
      <div class="progress-stat">
        <div class="progress-stat-num">${stats.quizzesTaken || 0}</div>
        <div class="progress-stat-label">完成测验</div>
      </div>
      <div class="progress-stat">
        <div class="progress-stat-num ok">${correct}</div>
        <div class="progress-stat-label">累计答对</div>
      </div>
      <div class="progress-stat">
        <div class="progress-stat-num accent">${pct}<span style="font-size:24px; opacity:.5">%</span></div>
        <div class="progress-stat-label">正确率</div>
      </div>
    `;
  }

  // ==========================================
  // 8. 平滑滚动
  // ==========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ==========================================
  // 9. 关键动画
  // ==========================================
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .knowledge-card, .case-card, .pain-card, .unit-card, .pull-quote, .path-step, .section-header, .stat-strip-item {
      opacity: 0;
      transform: translateY(20px);
      transition: opacity .8s var(--ease), transform .8s var(--ease);
    }
    .in-view {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    .section-header { transition-delay: .05s; }
  `;
  document.head.appendChild(styleSheet);
})();
