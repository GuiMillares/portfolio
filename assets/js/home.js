// Home: a reconstituição do auth.log no hero e a linha do tempo da experiência.
(() => {
  const motion = window.site && window.site.motion;
  const timeline = document.querySelector("[data-timeline]");

  if (!motion) {
    if (timeline) timeline.querySelectorAll(".tl-item").forEach((li) => li.classList.add("is-on"));
    return;
  }

  // Linha do tempo: o trilho enche com a rolagem e acende cada emprego que alcança.
  if (timeline) {
    gsap.fromTo(
      timeline.querySelector("[data-rail]"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: timeline, start: "top 70%", end: "bottom 70%", scrub: 0.4 } },
    );
    timeline.querySelectorAll(".tl-item").forEach((item) => {
      ScrollTrigger.create({
        trigger: item,
        start: "top 70%",
        onEnter: () => item.classList.add("is-on"),
        onLeaveBack: () => item.classList.remove("is-on"),
      });
    });
  }

  // Reconstituição: as linhas do log chegam uma a uma; no ban, as tentativas daquele IP se apagam.
  const panel = document.querySelector("[data-replay]");
  if (!panel) return;

  const log = panel.querySelector("[data-log]");
  const btn = panel.querySelector("[data-replay-toggle]");
  const lines = [...log.children].map((li) => li.cloneNode(true));
  const stats = {
    tries: panel.querySelector('[data-stat="tries"]'),
    ips: panel.querySelector('[data-stat="ips"]'),
    bans: panel.querySelector('[data-stat="bans"]'),
  };
  let count = { tries: 0, bans: 0, ips: new Set() };

  const showStats = () => {
    stats.tries.textContent = count.tries;
    stats.ips.textContent = count.ips.size;
    stats.bans.textContent = count.bans;
  };

  const reset = () => {
    log.replaceChildren();
    gsap.set(log, { autoAlpha: 1 });
    count = { tries: 0, bans: 0, ips: new Set() };
    showStats();
  };

  const push = (tpl) => {
    const li = tpl.cloneNode(true);
    const ip = li.dataset.ip;
    log.appendChild(li);
    if (log.children.length > 24) log.firstElementChild.remove();

    if (li.hasAttribute("data-ban")) {
      count.bans += 1;
      log.querySelectorAll(`li[data-ip="${ip}"]:not([data-ban])`).forEach((x) => x.classList.add("is-dim"));
      gsap.from(li, { backgroundColor: "rgba(242, 73, 92, 0.5)", duration: 1.4, clearProps: "backgroundColor" });
    } else {
      count.tries += 1;
      count.ips.add(ip);
    }
    gsap.from(li, { autoAlpha: 0, x: -10, duration: 0.3, ease: "power2.out" });
    const ipEl = li.querySelector(".ip");
    if (ipEl) gsap.to(ipEl, { duration: 0.45, scrambleText: { text: ipEl.textContent, chars: "0123456789", speed: 0.6 } });
    showStats();
  };

  const tl = gsap.timeline({ repeat: -1, paused: true });
  tl.call(reset);
  lines.forEach((tpl) => tl.call(push, [tpl], `+=${tpl.hasAttribute("data-ban") ? 0.55 : 0.8}`));
  tl.to({}, { duration: 4 });
  tl.to(log, { autoAlpha: 0, duration: 0.4 });

  // Só roda com o painel na tela; o botão pausa de vez.
  let userPaused = false;
  let onScreen = false;
  const sync = () => tl.paused(userPaused || !onScreen);

  btn.hidden = false;
  btn.addEventListener("click", () => {
    userPaused = !userPaused;
    btn.setAttribute("aria-pressed", String(userPaused));
    btn.textContent = userPaused ? "Continuar" : "Pausar";
    sync();
  });

  ScrollTrigger.create({
    trigger: panel,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      onScreen = self.isActive;
      sync();
    },
  });
})();
