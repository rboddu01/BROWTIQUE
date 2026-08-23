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
  const STUDIO_EMAIL = 'rboddu02@gmail.com';
  const STUDIO_PHONE = '+19166738741';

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

      // Offer a follow-up text message too — sms: links can't be fired
      // automatically alongside mailto:, so this is a second manual step.
      const textFollowup = document.getElementById('textFollowup');
      const textLink = document.getElementById('textLink');
      if (textFollowup && textLink) {
        const smsBody = `Appointment request from ${name} (${phone}): ${service}, ${date} ${time}. ${notes !== '(none)' ? 'Notes: ' + notes : ''}`;
        // sms: URI format varies slightly by platform; this works on iOS and Android
        textLink.href = `sms:${STUDIO_PHONE}?body=${encodeURIComponent(smsBody)}`;
        textFollowup.hidden = false;
      }
    });
  }

  // ---- Rebooking reminders (adds an event to the visitor's own calendar) ----
  const reminderButtons = document.querySelectorAll('.reminder-btn');
  const reminderStatus = document.getElementById('reminderStatus');

  reminderButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const dateVal = dateInput ? dateInput.value : '';

      if (!dateVal) {
        reminderStatus.textContent = 'Pick your appointment date above first, then choose a reminder.';
        return;
      }

      const days = parseInt(btn.dataset.days, 10);
      const apptDate = new Date(dateVal + 'T00:00:00');
      const reminderDate = new Date(apptDate);
      reminderDate.setDate(reminderDate.getDate() + days);

      const toGCalDate = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}${m}${day}`;
      };

      const startStr = toGCalDate(reminderDate);
      const nextDay = new Date(reminderDate);
      nextDay.setDate(nextDay.getDate() + 1);
      const endStr = toGCalDate(nextDay);

      const calUrl =
        'https://www.google.com/calendar/render?action=TEMPLATE' +
        `&text=${encodeURIComponent("Time to rebook at Pushpa's Browtique!")}` +
        `&dates=${startStr}/${endStr}` +
        `&details=${encodeURIComponent('Reminder to book your next threading appointment. Call +1-916-673-8741 or visit the booking page.')}` +
        `&location=${encodeURIComponent('9905 E Tillman Ave, Mesa, AZ 85212')}`;

      window.open(calUrl, '_blank', 'noopener');
      reminderStatus.textContent = `Opening a calendar event for your ${days}-day reminder…`;
    });
  });

  // ---- Business hours: live open/closed status (Arizona time) ----
  // Arizona (Mesa) doesn't observe daylight saving, so we compute the
  // studio's local time directly rather than trusting the visitor's clock.
  const openStatusEl = document.getElementById('openStatus');
  const hoursChips = document.querySelectorAll('.hours-chip');

  if (openStatusEl && hoursChips.length) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Phoenix',
      weekday: 'short',
      hour: 'numeric',
      hour12: false
    }).formatToParts(new Date());

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const weekdayStr = parts.find(p => p.type === 'weekday').value;
    const hour = parseInt(parts.find(p => p.type === 'hour').value, 10);
    const todayIndex = weekdayMap[weekdayStr];

    const openDays = new Set([0, 1, 5, 6]); // Sun, Mon, Fri, Sat
    const isOpenNow = openDays.has(todayIndex) && hour >= 9 && hour < 17;

    openStatusEl.innerHTML = isOpenNow
      ? '<span class="dot"></span>Open now'
      : '<span class="dot"></span>Closed now';
    openStatusEl.classList.add(isOpenNow ? 'is-open' : 'is-closed');

    hoursChips.forEach(chip => {
      if (parseInt(chip.dataset.weekday, 10) === todayIndex) {
        chip.classList.add('is-today');
      }
    });
  }

  // ---- Weather widget (Location section) ----
  // Uses Open-Meteo — a free, key-less weather API — for the studio's coordinates.
  const weatherReadingEl = document.getElementById('weatherReading');

  if (weatherReadingEl) {
    const STUDIO_LAT = 33.3086;
    const STUDIO_LON = -111.6192;

    const weatherCodeMap = {
      0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Foggy',
      51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
      61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
      71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
      80: 'Rain showers', 81: 'Rain showers', 82: 'Heavy showers',
      95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm'
    };

    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${STUDIO_LAT}&longitude=${STUDIO_LON}` +
      `&current=temperature_2m,weather_code&temperature_unit=fahrenheit&timezone=America%2FPhoenix`;

    fetch(weatherUrl)
      .then(res => {
        if (!res.ok) throw new Error('Weather request failed');
        return res.json();
      })
      .then(data => {
        const temp = Math.round(data.current.temperature_2m);
        const code = data.current.weather_code;
        const condition = weatherCodeMap[code] || 'Current conditions';
        weatherReadingEl.innerHTML = `${temp}°F<span class="condition">${condition}</span>`;
      })
      .catch(() => {
        weatherReadingEl.innerHTML =
          '<span class="condition">Weather unavailable right now — check your local forecast.</span>';
      });
  }

});
