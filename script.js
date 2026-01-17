const cards = document.querySelectorAll(".card");
const scrollBtn = document.getElementById("scrollBtn");
const startBtn = document.getElementById("startBtn");
const backTop = document.getElementById("backTop");
const soundToggle = document.getElementById("soundToggle");
const hero = document.getElementById("hero");
const parallaxLayers = document.querySelectorAll(".parallax");
const bgAudio = document.getElementById("bgAudio");
const track = document.getElementById("galleryTrack");
const slidePrev = document.getElementById("slidePrev");
const slideNext = document.getElementById("slideNext");
const stats = document.querySelectorAll(".stat__value");

const state = {
  soundOn: false,
};

function animateNumber(node) {
  const target = Number(node.dataset.target || node.textContent || 0);
  const duration = 1400;
  const start = performance.now();
  const formatter = new Intl.NumberFormat("ru-RU");

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.floor(progress * target);
    node.textContent = formatter.format(value);
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

const createReveals = () => {
  const items = document.querySelectorAll(".section, .card, .pill, .timeline__item, .stat");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const isCard = el.classList.contains("card");
        const index = Number(el.dataset.index || 0);
        const delay = isCard ? index * 90 : 0;
        el.style.setProperty("--reveal-delay", `${delay}ms`);
        el.classList.add(isCard ? "reveal-card" : "reveal-section");
        observer.unobserve(el);
      });
    },
    { threshold: 0.25 }
  );

  items.forEach((item, i) => {
    item.dataset.index = item.dataset.index || i + 1;
    observer.observe(item);
  });

  if (stats.length) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateNumber(entry.target);
          statsObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    stats.forEach((stat) => statsObserver.observe(stat));
  }
};

const applyParallax = () => {
  const scrollY = window.scrollY;
  parallaxLayers.forEach((layer) => {
    const speed = Number(layer.dataset.speed || 0.2);
    layer.style.transform = `translateY(${scrollY * speed}px)`;
  });
  hero.style.backgroundPosition = `center ${scrollY * 0.2}px`;
};

const showVideo = (card) => {
  const video = card.querySelector("video");
  const btn = card.querySelector(".card__btn");
  btn.textContent = "Вернуть фото";

  const reveal = () => {
    card.classList.add("is-active", "force-video");
  };

  if (video.readyState >= 2) {
    reveal();
  } else {
    video.addEventListener("canplay", reveal, { once: true });
  }

  video.currentTime = 0;
  video.play().catch(() => {});
};

const hideVideo = (card) => {
  const video = card.querySelector("video");
  const btn = card.querySelector(".card__btn");
  card.classList.remove("is-active", "force-video");
  btn.textContent = "Показать видео";
  video.pause();
};

const toggleCard = (card) => {
  if (card.classList.contains("is-active")) {
    hideVideo(card);
  } else {
    showVideo(card);
  }
};

cards.forEach((card) => {
  const media = card.querySelector(".card__media");
  const button = card.querySelector(".card__btn");

  media.addEventListener("click", (event) => {
    event.stopPropagation();
    showVideo(card);
  });

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleCard(card);
  });

  card.addEventListener("mousemove", (event) => {
    if (card.classList.contains("is-zoomed")) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -10;
    const ry = ((x / rect.width) - 0.5) * 10;
    card.style.setProperty("--rx", `${rx}deg`);
    card.style.setProperty("--ry", `${ry}deg`);
  });

  card.addEventListener("mouseleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
});

scrollBtn.addEventListener("click", () => {
  document.getElementById("intro").scrollIntoView({ behavior: "smooth" });
});

startBtn.addEventListener("click", () => {
  document.getElementById("gallery").scrollIntoView({ behavior: "smooth" });
});

backTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

soundToggle.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  soundToggle.setAttribute("aria-pressed", state.soundOn);
  soundToggle.textContent = state.soundOn ? "On" : "Off";
  if (!bgAudio) return;
  if (state.soundOn) {
    bgAudio.currentTime = 0;
    bgAudio.play().catch(() => {});
  } else {
    bgAudio.pause();
  }
});

const scrollCards = (direction) => {
  if (!track) return;
  const firstCard = cards[0];
  const step = firstCard ? firstCard.getBoundingClientRect().width + 40 : track.clientWidth * 0.9;
  track.scrollBy({ left: direction * step, behavior: "smooth" });
};

if (slidePrev) {
  slidePrev.addEventListener("click", () => scrollCards(-1));
}

if (slideNext) {
  slideNext.addEventListener("click", () => scrollCards(1));
}

window.addEventListener("scroll", () => {
  applyParallax();
});

window.addEventListener("load", () => {
  document.body.classList.add("loaded");
  applyParallax();
  createReveals();
});
