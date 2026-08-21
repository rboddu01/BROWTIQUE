// Pushpa's Browtique — small, dependency-free interactions

document.addEventListener('DOMContentLoaded', () => {

  // ---- Footer year ----
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---- Mobile nav toggle ----
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    // Close menu after tapping a link (mobile)
    primaryNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // ---- Thread-line draw-in animation on scroll ----
  const threadPaths = document.querySelectorAll('.thread-path');

  if ('IntersectionObserver' in window && threadPaths.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    threadPaths.forEach(path => observer.observe(path));
  } else {
    // Fallback: just show the lines if IntersectionObserver isn't supported
    threadPaths.forEach(path => path.classList.add('in-view'));
  }

  // ---- Booking form (booking.html) ----
  // NOTE: this is a static site with no backend, so "submitting" the form
  // opens the visitor's email app with a pre-filled message instead of
  // saving to a database. Replace STUDIO_EMAIL with the real inbox to use.
  const STUDIO_EMAIL = 'appointments@pushpasbrowtique.example';

  const bookingForm = document.getElementById('bookingForm');
  const dateInput = document.getElementById('date');
  const formStatus = document.getElementById('formStatus');

  if (dateInput) {
    // Don't allow picking a date in the past
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!bookingForm.checkValidity()) {
        bookingForm.reportValidity();
        return;
      }

      const data = new FormData(bookingForm);
      const name = data.get('fullName');
      const phone = data.get('phone');
      const email = data.get('email');
      const services = data.getAll('service');
      const service = services.length ? services.join(', ') : 'Not specified';
      const date = data.get('date');
      const time = data.get('time');
      const notes = data.get('notes') || '(none)';

      const subject = `Appointment Request — ${name}`;
      const body =
        `New appointment request from the website:\n\n` +
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Email: ${email}\n` +
        `Service: ${service}\n` +
        `Preferred Date: ${date}\n` +
        `Preferred Time: ${time}\n` +
        `Notes: ${notes}`;

      const mailtoLink =
        `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      window.location.href = mailtoLink;

      formStatus.textContent = 'Opening your email app to send this request…';
    });
  }

});
