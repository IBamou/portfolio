const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const navLinks = navigation.querySelectorAll("a");
const header = document.querySelector(".site-header");
const desktopMenuBreakpoint = 1100;

document.documentElement.classList.add("js");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navigation.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);

  if (!isOpen) {
    navigation.querySelector("a").focus();
  }
});

navLinks.forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  const isMenuOpen = navigation.classList.contains("is-open");

  if (event.key === "Escape" && isMenuOpen) {
    closeMenu();
    menuButton.focus();
  }

  if (event.key === "Tab" && isMenuOpen) {
    const focusableElements = [menuButton, ...navigation.querySelectorAll("a")];
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > desktopMenuBreakpoint && navigation.classList.contains("is-open")) {
    closeMenu();
  }
});

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sections = document.querySelectorAll("main section[id]");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", isCurrent);

        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  },
  { rootMargin: "-35% 0px -55%", threshold: 0 },
);

sections.forEach((section) => sectionObserver.observe(section));

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
let scrollProgressFrame = null;

function updateScrollProgress() {
  const scrollableDistance = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.min(Math.max(window.scrollY / scrollableDistance, 0), 1);
  document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
  scrollProgressFrame = null;
}

function requestScrollProgressUpdate() {
  if (scrollProgressFrame === null) {
    scrollProgressFrame = window.requestAnimationFrame(updateScrollProgress);
  }
}

updateScrollProgress();
window.addEventListener('scroll', requestScrollProgressUpdate, { passive: true });
window.addEventListener('resize', requestScrollProgressUpdate);

const heroSection = document.querySelector('.hero');

if (heroSection && finePointer.matches && !motionPreference.matches) {
  heroSection.addEventListener('pointermove', (event) => {
    const bounds = heroSection.getBoundingClientRect();
    const horizontalPosition = (event.clientX - bounds.left) / bounds.width - 0.5;
    const verticalPosition = (event.clientY - bounds.top) / bounds.height - 0.5;

    heroSection.style.setProperty('--portrait-x', horizontalPosition * 10 + 'px');
    heroSection.style.setProperty('--portrait-y', verticalPosition * 7 + 'px');
  });

  heroSection.addEventListener('pointerleave', () => {
    heroSection.style.setProperty('--portrait-x', '0px');
    heroSection.style.setProperty('--portrait-y', '0px');
  });
}

if (finePointer.matches && !motionPreference.matches) {
  document.querySelectorAll('.project, .skill-card').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      element.style.setProperty('--pointer-x', event.clientX - bounds.left + 'px');
      element.style.setProperty('--pointer-y', event.clientY - bounds.top + 'px');
    });
  });
}

if (!motionPreference.matches) {
  const statObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const element = entry.target;
        const originalValue = element.textContent.trim();
        const suffix = originalValue.endsWith('%') ? '%' : '';
        const numericText = originalValue.replace(/[^0-9]/g, '');
        const targetValue = Number.parseInt(numericText, 10);
        const paddingLength = originalValue.startsWith('0') ? numericText.length : 0;
        const animationStart = performance.now();
        const animationDuration = 900;

        function animateValue(timestamp) {
          const progress = Math.min((timestamp - animationStart) / animationDuration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          const currentValue = Math.round(targetValue * easedProgress);
          element.textContent = String(currentValue).padStart(paddingLength, '0') + suffix;

          if (progress < 1) window.requestAnimationFrame(animateValue);
        }

        window.requestAnimationFrame(animateValue);
        observer.unobserve(element);
      });
    },
    { threshold: 0.65 },
  );

  document.querySelectorAll('.stats strong').forEach((stat) => statObserver.observe(stat));
}
document.querySelector("#current-year").textContent = new Date().getFullYear();
