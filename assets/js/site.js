// Comportamentos comuns a todas as páginas: menu, barra fixa, entrada do hero,
// fotos que sobem de dentro da moldura e números que contam.
(() => {
  const root = document.documentElement;
  const nav = document.querySelector("[data-nav]");
  const toggle = document.querySelector("[data-nav-toggle]");

  if (nav && toggle) {
    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Fechar" : "Menu";
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
    nav.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  const onScroll = () => nav && nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const motion =
    root.classList.contains("motion") && window.gsap && window.ScrollTrigger && window.ScrambleTextPlugin;
  window.site = { motion: Boolean(motion) };
  if (!motion) {
    root.classList.remove("motion");
    return;
  }

  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
  const HEX = "0123456789abcdef";

  // Entrada do hero, uma vez, depois que as fontes chegam (o embaralhado mede o texto).
  const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]);
  fontsReady.then(() => {
    const items = gsap.utils.toArray("[data-enter]");
    gsap.set(items, { visibility: "visible" });
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    let step = 0;

    items.forEach((el) => {
      const kind = el.dataset.enter;
      if (kind === "title") {
        // Cada palavra se embaralha na largura dela, para o título não quebrar linha no meio.
        const text = el.textContent.trim();
        el.setAttribute("aria-label", text);
        el.innerHTML = text
          .split(" ")
          .map((w) => `<span aria-hidden="true">${w}</span>`)
          .join(" ");
        el.querySelectorAll("span").forEach((w) => {
          const width = w.getBoundingClientRect().width;
          gsap.set(w, { display: "inline-block", width, whiteSpace: "nowrap" });
          tl.to(
            w,
            {
              duration: 1.2,
              scrambleText: { text: w.textContent, chars: HEX, revealDelay: 0.3, speed: 0.5 },
              onComplete: () => gsap.set(w, { clearProps: "all" }),
            },
            0,
          );
        });
      } else if (kind === "panel") {
        tl.from(el, { y: 28, autoAlpha: 0, duration: 1 }, 0.35);
      } else if (kind === "photo") {
        const img = el.querySelector("img");
        tl.from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "power3.inOut", clearProps: "clipPath" }, 0.3);
        if (img) tl.from(img, { scale: 1.1, duration: 1.6, clearProps: "transform" }, 0.3);
      } else {
        tl.from(el, { y: 16, autoAlpha: 0, duration: 0.8 }, 0.2 + step * 0.09);
        step += 1;
      }
    });
  });

  // Fotos: sobem de dentro da moldura, de baixo para cima, com um zoom leve que assenta.
  gsap.utils.toArray("[data-reveal]").forEach((box) => {
    const img = box.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 88%", once: true } });
    tl.from(box, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" });
    if (img) tl.from(img, { scale: 1.1, duration: 1.5, ease: "power3.out", clearProps: "transform" }, 0);
  });

  // Números que contam até o valor do relatório.
  gsap.utils.toArray("[data-count]").forEach((el) => {
    const end = Number(el.dataset.count);
    const n = { v: 0 };
    const fmt = (v) => Math.round(v).toLocaleString("pt-BR");
    el.textContent = fmt(0);
    gsap.to(n, {
      v: end,
      duration: 1.8,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => (el.textContent = fmt(n.v)),
    });
  });

  // IPs: o último número se embaralha e vira "x", como nos relatórios.
  gsap.utils.toArray("[data-mask]").forEach((el) => {
    gsap.to(el, {
      duration: 1.4,
      scrambleText: { text: el.dataset.mask, chars: "0123456789", revealDelay: 0.5, speed: 0.4 },
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
})();
