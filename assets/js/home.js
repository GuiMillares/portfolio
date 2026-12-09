// Home: o mapa da área no hero e a linha do tempo da experiência.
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

  // Mapa: o tráfego anda pelo caminho, os servidores mandam log, a detecção avisa o firewall
  // e o próximo pedido daquele endereço é barrado na borda.
  const map = document.querySelector("[data-map]");
  if (!map) return;

  const NS = "http://www.w3.org/2000/svg";
  const svg = map.querySelector("svg");
  const btn = map.querySelector("[data-map-toggle]");
  const signals = document.createElementNS(NS, "g");
  signals.setAttribute("class", "signals");
  svg.querySelector(".nodes").before(signals);

  const node = (id) => svg.querySelector(`[data-node="${id}"]`);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });

  // Um pulso por uma ligação, a partir do instante "at".
  const pulse = (id, at, bad = false) => {
    const base = svg.querySelector(`[data-edge="${id}"]`);
    const p = document.createElementNS(NS, "path");
    p.setAttribute("d", base.getAttribute("d"));
    if (bad) p.classList.add("is-bad");
    signals.appendChild(p);
    const len = base.getTotalLength();
    const seg = Math.min(18, len * 0.6);
    const dur = Math.max(0.35, len / 260);
    tl.fromTo(p, { strokeDasharray: `${seg} ${len + seg}`, strokeDashoffset: seg }, { strokeDashoffset: -len, duration: dur, ease: "none" }, at);
    return at + dur;
  };

  // Acende um nó por um instante.
  const flash = (id, at, cls = "is-hit", hold = 0.6) => {
    tl.call(() => node(id).classList.add(cls), null, at);
    tl.call(() => node(id).classList.remove(cls), null, at + hold);
  };

  // 1. Um pedido entra e chega ao servidor; o servidor gera log.
  let t1 = pulse("in_fw", 0);
  flash("fw", t1);
  t1 = pulse("fw_srv", t1);
  flash("srv", t1);
  const t2 = Math.max(pulse("srv_det", t1), pulse("srv_mon", t1));
  flash("det", t2);
  flash("mon", t2);

  // 2. A detecção decide e avisa o firewall.
  const t3 = pulse("det_fw", t2 + 0.1);
  flash("fw", t3, "is-hit", 0.4);

  // 3. O mesmo endereço tenta de novo e é barrado na borda.
  const t4 = pulse("in_fw", t3 + 0.3, true);
  flash("fw", t4, "is-block", 1);

  // 4. Tráfego normal segue para a rede e os usuários, e também vira log.
  let t5 = pulse("in_fw", t4 + 0.9);
  flash("fw", t5);
  t5 = Math.max(pulse("fw_rede", t5), pulse("fw_ad", t5));
  flash("rede", t5);
  flash("ad", t5);
  const t6 = Math.max(pulse("rede_det", t5), pulse("ad_mon", t5));
  flash("det", t6);
  flash("mon", t6);

  // As ferramentas de cada área se decifram na entrada.
  svg.querySelectorAll("[data-tools]").forEach((el, i) => {
    gsap.to(el, {
      delay: 0.7 + i * 0.08,
      duration: 0.9,
      scrambleText: { text: el.textContent, chars: "abcdefghijklmnopqrstuvwxyz", speed: 0.5 },
    });
  });

  // Só roda com o mapa na tela; o botão pausa de vez.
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
    trigger: map,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => {
      onScreen = self.isActive;
      sync();
    },
  });
})();
