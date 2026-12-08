// Página de lab: o diagrama que acende passo a passo e o ritmo da força bruta lenta.
// Serve para qualquer lab: basta repetir os atributos data-flow, data-step e data-rhythm.
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const motion = window.site && window.site.motion;
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Arquitetura: cada passo do texto acende os nós e as ligações dele; no passo ativo,
  // um pulso corre pelas ligações no sentido do tráfego.
  document.querySelectorAll("[data-flow]").forEach((flow) => {
    const svg = flow.querySelector("[data-diagram]");
    const steps = [...flow.querySelectorAll("[data-step]")];
    const signals = document.createElementNS(SVG_NS, "g");
    signals.setAttribute("class", "signals");
    svg.querySelector(".nodes").before(signals);
    flow.classList.add("is-live");

    let current = -1;
    let pulses = [];

    const setStep = (i) => {
      if (i === current) return;
      current = i;
      const step = steps[i];
      const nodes = step.dataset.nodes.split(" ");
      const edges = step.dataset.edges.split(" ");
      const block = step.dataset.block;

      steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
      svg.classList.add("is-stepping");
      svg.querySelectorAll("[data-node]").forEach((n) => {
        n.classList.toggle("is-on", nodes.includes(n.dataset.node));
        n.classList.toggle("is-block", n.dataset.node === block);
      });
      svg.querySelectorAll("[data-edge]").forEach((e) => e.classList.toggle("is-on", edges.includes(e.dataset.edge)));

      pulses.forEach((p) => p.kill());
      pulses = [];
      signals.replaceChildren();
      if (!motion) return;

      edges.forEach((id, k) => {
        const base = svg.querySelector(`[data-edge="${id}"]`);
        if (!base) return;
        const pulse = document.createElementNS(SVG_NS, "path");
        pulse.setAttribute("d", base.getAttribute("d"));
        signals.appendChild(pulse);
        const len = base.getTotalLength();
        const seg = Math.min(18, len * 0.6);
        gsap.set(pulse, { strokeDasharray: `${seg} ${len + seg}`, strokeDashoffset: seg });
        pulses.push(
          gsap.to(pulse, {
            strokeDashoffset: -len,
            duration: Math.max(0.45, len / 170),
            ease: "none",
            repeat: -1,
            repeatDelay: 0.7,
            delay: k * 0.18,
          }),
        );
      });
    };

    steps.forEach((s, i) => {
      ScrollTrigger.create({
        trigger: s,
        start: "top 70%",
        end: "bottom 70%",
        onToggle: (self) => self.isActive && setStep(i),
      });
    });
  });

  // Ritmo: uma linha varre o horário e cada tentativa aparece quando ela passa.
  const rhythm = document.querySelector("[data-rhythm]");
  if (rhythm && motion) {
    const D = 4.5;
    const at = (el) => (parseFloat(el.style.left) / 100) * D;
    const head = rhythm.querySelector("[data-rhythm-head]");
    const track = rhythm.querySelector(".rhythm-track");
    const tl = gsap.timeline({ paused: true });

    rhythm.querySelectorAll(".rhythm-row").forEach((row) => {
      const ticks = [...row.querySelectorAll(".rhythm-track i")];
      const out = row.querySelector(".rhythm-out");
      gsap.set(ticks, { scaleY: 0 });
      gsap.set(out, { autoAlpha: 0 });
      ticks.forEach((t) => tl.to(t, { scaleY: 1, duration: 0.3, ease: "back.out(3)" }, at(t)));
      tl.to(out, { autoAlpha: 1, duration: 0.3 }, at(ticks[ticks.length - 1]) + 0.15);
    });

    if (head && getComputedStyle(head).display !== "none") {
      tl.fromTo(head, { x: 0, opacity: 1 }, { x: () => track.clientWidth, duration: D, ease: "none" }, 0);
      tl.to(head, { opacity: 0, duration: 0.4 });
    }

    ScrollTrigger.create({ trigger: rhythm, start: "top 75%", once: true, onEnter: () => tl.play() });
  }
})();
