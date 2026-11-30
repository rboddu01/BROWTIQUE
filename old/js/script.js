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

  // ---- Pictures ----
  // If a drawing fails to load (busy server), try it again a few times.
  document.querySelectorAll('.photo img').forEach(img => {
    let tries = 0;
    const retry = () => {
      if (tries++ >= 4) return;
      setTimeout(() => { img.src = img.src.split('?')[0] + '?retry=' + tries; }, 250 * tries);
    };
    img.addEventListener('error', retry);
    if (img.complete && !img.naturalWidth) retry();
  });

  // Your own photos (see images/README.md): after the page has loaded, look for
  // each one in turn and show it in place of the drawing if the file exists.
  window.addEventListener('load', async () => {
    for (const box of document.querySelectorAll('.photo[data-photo]')) {
      await new Promise(done => {
        const photo = new Image();
        photo.onload = () => { photo.alt = ''; box.appendChild(photo); done(); };
        photo.onerror = done;
        photo.src = box.dataset.photo;
      });
    }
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
