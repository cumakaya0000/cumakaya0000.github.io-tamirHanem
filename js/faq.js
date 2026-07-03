/* ============================================
   Tamiranem - FAQ Accordion
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!question) return;

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all others in the same container
      const container = item.closest('.faq-list, .faq-container, section');
      if (container) {
        container.querySelectorAll('.faq-item.open').forEach(openItem => {
          if (openItem !== item) {
            openItem.classList.remove('open');
            const btn = openItem.querySelector('.faq-question');
            const openAnswer = openItem.querySelector('.faq-answer');
            if (btn) btn.setAttribute('aria-expanded', 'false');
            if (openAnswer) openAnswer.setAttribute('hidden', '');
          }
        });
      }

      item.classList.toggle('open');
      question.setAttribute('aria-expanded', String(!isOpen));

      if (answer) {
        if (isOpen) {
          answer.setAttribute('hidden', '');
        } else {
          answer.removeAttribute('hidden');
        }
      }
    });

    // Keyboard accessibility
    question.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        question.click();
      }
    });
  });
});
