/* ============================================
   LA HAUT Energy — script.js
============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── POPUP ─────────────────────────────── */
  const overlay = document.getElementById('popup-overlay');
  const btnYes  = document.getElementById('btn-yes');
  const btnNo   = document.getElementById('btn-no');

  if (!sessionStorage.getItem('popup-dismissed')) {
    overlay.classList.remove('hidden');

    // Placer le bouton "Non" APRÈS que le DOM soit rendu
    setTimeout(() => {
      const rect = btnNo.getBoundingClientRect();
      // Sortir du flux normal et fixer sa position initiale
      btnNo.style.position = 'fixed';
      btnNo.style.left = rect.left + 'px';
      btnNo.style.top  = rect.top  + 'px';
      btnNo.style.margin = '0';
      btnNo.style.zIndex = '99999';
    }, 50);

    function escapeFrom(cursorX, cursorY) {
      const noW    = btnNo.offsetWidth;
      const noH    = btnNo.offsetHeight;
      const margin = 20;
      const maxX   = window.innerWidth  - noW  - margin;
      const maxY   = window.innerHeight - noH  - margin;

      const btnCx = parseFloat(btnNo.style.left) + noW / 2;
      const btnCy = parseFloat(btnNo.style.top)  + noH / 2;
      const dx    = btnCx - cursorX;
      const dy    = btnCy - cursorY;
      const dist  = Math.sqrt(dx * dx + dy * dy) || 1;

      let nx = parseFloat(btnNo.style.left) + (dx / dist) * 180;
      let ny = parseFloat(btnNo.style.top)  + (dy / dist) * 180;

      // Rester dans la fenêtre
      nx = Math.max(margin, Math.min(maxX, nx));
      ny = Math.max(margin, Math.min(maxY, ny));

      // Si coincé dans un coin, téléporter aléatoirement
      if (nx <= margin + 5 || nx >= maxX - 5 || ny <= margin + 5 || ny >= maxY - 5) {
        nx = Math.random() * (maxX - margin * 2) + margin;
        ny = Math.random() * (maxY - margin * 2) + margin;
      }

      btnNo.style.left = nx + 'px';
      btnNo.style.top  = ny + 'px';
    }

    // Souris — déclenchement à 130px
    document.addEventListener('mousemove', (e) => {
      const rect = btnNo.getBoundingClientRect();
      const dist = Math.hypot(
        e.clientX - (rect.left + rect.width  / 2),
        e.clientY - (rect.top  + rect.height / 2)
      );
      if (dist < 130) escapeFrom(e.clientX, e.clientY);
    });

    // Touch mobile
    document.addEventListener('touchmove', (e) => {
      const t    = e.touches[0];
      const rect = btnNo.getBoundingClientRect();
      const dist = Math.hypot(
        t.clientX - (rect.left + rect.width  / 2),
        t.clientY - (rect.top  + rect.height / 2)
      );
      if (dist < 150) escapeFrom(t.clientX, t.clientY);
    }, { passive: true });

    // Clic sur "Non" → fuit aussi
    btnNo.addEventListener('click', () => {
      const rect = btnNo.getBoundingClientRect();
      escapeFrom(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  // Bouton "Oui"
  btnYes.addEventListener('click', () => {
    overlay.style.opacity    = '0';
    overlay.style.transition = 'opacity .4s ease';
    setTimeout(() => {
      overlay.classList.add('hidden');
      sessionStorage.setItem('popup-dismissed', '1');
    }, 400);
    launchConfetti();
  });

  /* ─── CONFETTIS ──────────────────────────── */
  function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    canvas.style.display = 'block';
    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#0066CC','#38B000','#FFD700','#FF6B6B','#A8EDEA','#FFFFFF'];
    const particles = [];

    for (let i = 0; i < 160; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: -10 - Math.random() * 200,
        r: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - .5) * 6,
        vy: Math.random() * 5 + 2,
        angle: Math.random() * Math.PI * 2,
        angV: (Math.random() - .5) * .2,
        shape: Math.random() > .5 ? 'rect' : 'circle'
      });
    }

    let frame;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r * .6);
        else { ctx.beginPath(); ctx.arc(0, 0, p.r/2, 0, Math.PI*2); ctx.fill(); }
        ctx.restore();
        p.x += p.vx; p.y += p.vy;
        p.angle += p.angV;
        p.vy += .08;
      });
      const alive = particles.some(p => p.y < canvas.height + 20);
      if (alive) frame = requestAnimationFrame(draw);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.style.display = 'none'; cancelAnimationFrame(frame); }
    }
    draw();
  }

  /* ─── NAVBAR ─────────────────────────────── */
  const navbar  = document.getElementById('navbar');
  const burger  = document.querySelector('.nav-burger');
  const navMenu = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    updateActiveLink();
  }, { passive: true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  });

  navMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('open');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  const sections = document.querySelectorAll('section[id]');
  function updateActiveLink() {
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 100) current = s.id; });
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  /* ─── SCROLL REVEAL ─────────────────────── */
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: .15, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* ─── COMPTEURS ANIMÉS ───────────────────── */
  const countObserver = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); countObserver.unobserve(e.target); } }),
    { threshold: .5 }
  );
  document.querySelectorAll('[data-count]').forEach(c => countObserver.observe(c));

  function animateCounter(el) {
    const target   = parseFloat(el.dataset.count);
    const duration = 2000;
    const start    = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.querySelector('.count-num').textContent = Math.round(ease * target);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ─── FORMULAIRE ─────────────────────────── */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.form-submit');
      btn.textContent = '✅ Message envoyé !';
      btn.style.background = 'linear-gradient(135deg, #38B000, #2a8600)';
      setTimeout(() => { btn.innerHTML = '🚀 Envoyer le message'; btn.style.background = ''; form.reset(); }, 3000);
    });
  }

  /* ─── PARALLAXE HERO ─────────────────────── */
  const heroSection = document.getElementById('hero');
  document.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight && heroSection)
      heroSection.style.setProperty('--parallax', window.scrollY * .3 + 'px');
  }, { passive: true });

  /* ─── PARTICULES HERO ────────────────────── */
  const container = document.querySelector('.hero-particles');
  if (container) {
    for (let i = 0; i < 18; i++) {
      const p    = document.createElement('div');
      p.className = 'particle';
      const size = Math.random() * 10 + 4;
      p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${Math.random()*.6+.2};animation-duration:${Math.random()*4+3}s;animation-delay:${Math.random()*3}s;`;
      container.appendChild(p);
    }
  }

});

/* ============================================
   SCHÉMA INTERACTIF + SIMULATIONS
============================================ */
document.addEventListener('DOMContentLoaded', () => {

  /* ─── DONNÉES DES COMPOSANTS ─────────────── */
  const PARTS_INFO = {
    solaire: {
      icon: 'fa-solid fa-sun',
      title: 'Panneaux solaires photovoltaïques',
      desc: "Installés sur le toit, ils captent l'énergie lumineuse du soleil et la convertissent en électricité. Lorsque la production dépasse la consommation immédiate du foyer, le surplus est automatiquement redirigé vers le compresseur.",
      points: ["Rendement jusqu'à 22 %", "Surplus détecté en temps réel", "Connectés au système de contrôle"]
    },
    maison: {
      icon: 'fa-solid fa-house',
      title: 'La maison — masse de stockage',
      desc: "La maison elle-même devient la masse qui stocke l'énergie potentielle gravitationnelle. Soulevée de quelques centimètres par le coussin d'air, elle accumule de l'énergie qui sera restituée lors de sa redescente contrôlée.",
      points: ["Élévation typique : 5 à 15 cm", "Structure renforcée sous les fondations", "Aucune sensation perceptible pour les habitants"]
    },
    coussin: {
      icon: 'fa-solid fa-circle-half-stroke',
      title: "Coussin d'air — Gravity Cushion™",
      desc: "Cœur du système, ce coussin pneumatique haute résistance est installé entre les fondations et le sol. Il se gonfle progressivement grâce à l'air comprimé, soulevant la maison de façon parfaitement contrôlée.",
      points: ["Matériaux composites recyclables à 95 %", "Pression de service : 2 à 8 bars", "Durée de vie estimée : 30 ans"]
    },
    compresseur: {
      icon: 'fa-solid fa-gauge-high',
      title: 'Compresseur',
      desc: "Alimenté par le surplus solaire, le compresseur pousse de l'air à haute pression dans le coussin. Il s'active et se module automatiquement selon l'énergie disponible et la commande du système de contrôle.",
      points: ["Activation automatique", "Puissance modulable", "Maintenance : 1 contrôle annuel"]
    },
    generateur: {
      icon: 'fa-solid fa-bolt',
      title: 'Générateur',
      desc: "Lors de la restitution, la descente progressive de la maison entraîne mécaniquement le générateur, qui convertit ce mouvement en électricité réinjectée dans le circuit domestique.",
      points: ["Conversion mécanique → électrique", "Rendement de restitution élevé", "Aucune combustion, aucune émission"]
    },
    controle: {
      icon: 'fa-solid fa-microchip',
      title: 'Système de contrôle',
      desc: "Le cerveau du Gravity Cushion™. Il surveille en continu la production solaire, la consommation du foyer, la pression du coussin et la position de la maison pour orchestrer charge et décharge en toute sécurité.",
      points: ["Surveillance 24/7", "Sécurité multi-capteurs", "Pilotage via application mobile"]
    },
    structure: {
      icon: 'fa-solid fa-house-chimney',
      title: 'Structure porteuse',
      desc: "Renforcement structurel installé sous les fondations existantes, conçu pour répartir uniformément le poids de la maison sur le coussin d'air lors des cycles de levée et de descente.",
      points: ["Compatible constructions existantes", "Calculs de charge certifiés", "Installation non destructive"]
    },
    solaire2: {
      icon: 'fa-solid fa-sun',
      title: 'Panneaux photovoltaïques',
      desc: "Module de production d'énergie renouvelable connecté directement au compresseur via le système de contrôle intelligent.",
      points: ["Silicium monocristallin", "Garantie 25 ans"]
    },
    compresseur2: {
      icon: 'fa-solid fa-gauge-high',
      title: 'Module compresseur',
      desc: "Unité de compression pneumatique qui transforme l'énergie électrique excédentaire en air comprimé stocké dans le coussin.",
      points: ["Faible niveau sonore", "Refroidissement passif"]
    },
    coussin2: {
      icon: 'fa-solid fa-circle-half-stroke',
      title: "Coussin d'air haute pression",
      desc: "Vessie pneumatique renforcée, élément central du stockage gravitationnel, capable de supporter le poids complet d'une maison individuelle.",
      points: ["Résistance testée à 3x la charge nominale", "Membrane multicouche recyclable"]
    },
    generateur2: {
      icon: 'fa-solid fa-bolt',
      title: 'Générateur électromécanique',
      desc: "Convertit l'énergie cinétique de la descente de la maison en courant électrique réinjecté dans le réseau domestique.",
      points: ["Aucune pièce à combustion", "Entretien minimal"]
    },
    controle2: {
      icon: 'fa-solid fa-microchip',
      title: 'Unité de contrôle centrale',
      desc: "Carte électronique qui pilote l'ensemble du cycle de charge/décharge et communique avec l'application de suivi énergétique.",
      points: ["Mise à jour à distance", "Historique de consommation"]
    }
  };

  function renderPartInfo(container, key) {
    const data = PARTS_INFO[key];
    if (!data) return;
    container.innerHTML = `
      <div class="sim-info-content">
        <div class="sim-info-icon"><i class="${data.icon}"></i></div>
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <ul>${data.points.map(p => `<li>${p}</li>`).join('')}</ul>
      </div>
    `;
  }

  // Exploration
  const exploreInfo = document.getElementById('explore-info');
  document.querySelectorAll('#explore-svg .sim-part').forEach(el => {
    const activate = () => {
      document.querySelectorAll('#explore-svg .sim-part').forEach(p => p.classList.remove('highlighted'));
      el.classList.add('highlighted');
      renderPartInfo(exploreInfo, el.dataset.part);
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
  });

  // Vue éclatée
  const explodedInfo = document.getElementById('exploded-info');
  document.querySelectorAll('#exploded-svg .exp-part').forEach(el => {
    const activate = () => {
      document.querySelectorAll('#exploded-svg .exp-part').forEach(p => p.classList.remove('highlighted'));
      el.classList.add('highlighted');
      renderPartInfo(explodedInfo, el.dataset.exp);
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
  });

  /* ─── ONGLETS ─────────────────────────────── */
  const tabs   = document.querySelectorAll('.sim-tab');
  const panels = document.querySelectorAll('.sim-panel');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
    });
  });

  /* ─── SIMULATION 1 : CHARGE ──────────────── */
  const solarSlider   = document.getElementById('solar-slider');
  const solarValue    = document.getElementById('solar-value');
  const btnStartCharge = document.getElementById('btn-start-charge');
  const chargeHouse   = document.getElementById('charge-house');
  const chargeCushion = document.getElementById('charge-cushion');
  const compressorLight = document.getElementById('compressor-light');
  const barElevation = document.getElementById('bar-elevation');
  const barStored    = document.getElementById('bar-stored');
  const barPressure  = document.getElementById('bar-pressure');
  const valElevation = document.getElementById('val-elevation');
  const valStored    = document.getElementById('val-stored');
  const valPressure  = document.getElementById('val-pressure');

  let chargeAnimFrame = null;
  let chargeProgress  = 0; // 0 → 1

  function updateChargeVisual(progress, solarPct) {
    const elevationPx = progress * 55; // monte jusqu'à 55px
    const elevationCm = Math.round(progress * 14);
    const storedKwh   = (progress * (solarPct / 100) * 12).toFixed(1);
    const pressureBar = (progress * (solarPct / 100) * 8).toFixed(1);

    chargeHouse.setAttribute('transform', `translate(0,${-elevationPx})`);
    chargeCushion.setAttribute('ry', 12 + progress * 8);
    chargeCushion.setAttribute('opacity', 0.4 + progress * 0.4);
    compressorLight.setAttribute('fill', progress > 0.02 ? '#38B000' : '#6B7A8D');

    barElevation.style.width = (progress * 100) + '%';
    barStored.style.width    = Math.min(100, (storedKwh / 12) * 100) + '%';
    barPressure.style.width  = Math.min(100, (pressureBar / 8) * 100) + '%';
    valElevation.textContent = elevationCm + ' cm';
    valStored.textContent    = storedKwh + ' kWh';
    valPressure.textContent  = pressureBar + ' bar';
  }

  if (solarSlider) {
    solarSlider.addEventListener('input', () => {
      solarValue.textContent = solarSlider.value;
      // Mise à jour visuelle légère même hors cycle (prévisualisation statique liée au curseur)
      if (!chargeAnimFrame) updateChargeVisual(chargeProgress, parseFloat(solarSlider.value));
    });
  }

  if (btnStartCharge) {
    btnStartCharge.addEventListener('click', () => {
      if (chargeAnimFrame) cancelAnimationFrame(chargeAnimFrame);
      chargeProgress = 0;
      const solarPct = parseFloat(solarSlider.value);
      const speed = 0.003 + (solarPct / 100) * 0.006; // plus de soleil = charge plus rapide

      btnStartCharge.disabled = true;
      btnStartCharge.style.opacity = '.6';

      function step() {
        chargeProgress = Math.min(1, chargeProgress + speed);
        updateChargeVisual(chargeProgress, solarPct);
        if (chargeProgress < 1) {
          chargeAnimFrame = requestAnimationFrame(step);
        } else {
          chargeAnimFrame = null;
          btnStartCharge.disabled = false;
          btnStartCharge.style.opacity = '1';
        }
      }
      chargeAnimFrame = requestAnimationFrame(step);
    });
  }

  /* ─── SIMULATION 2 : RESTITUTION ─────────── */
  const dischargeHouse   = document.getElementById('discharge-house');
  const dischargeCushion = document.getElementById('discharge-cushion');
  const generatorRing    = document.getElementById('generator-ring');
  const houseBulb        = document.getElementById('house-bulb');
  const elecFlow          = document.getElementById('elec-flow');
  const btnStartDischarge = document.getElementById('btn-start-discharge');
  const btnResetDischarge = document.getElementById('btn-reset-discharge');
  const barHeight   = document.getElementById('bar-height');
  const barStored2  = document.getElementById('bar-stored2');
  const barPower    = document.getElementById('bar-power');
  const valHeight   = document.getElementById('val-height');
  const valStored2  = document.getElementById('val-stored2');
  const valPower    = document.getElementById('val-power');

  let dischargeAnimFrame = null;
  let dischargeProgress  = 0; // 0 = pleine hauteur, 1 = au sol

  function updateDischargeVisual(progress) {
    const elevationPx = (1 - progress) * 55;
    const heightPct   = Math.round((1 - progress) * 100);
    const storedPct   = Math.round((1 - progress) * 100);
    const powerKw      = progress > 0 && progress < 1 ? (3 + Math.sin(progress * Math.PI) * 4).toFixed(1) : '0.0';

    dischargeHouse.setAttribute('transform', `translate(0,${-elevationPx})`);
    dischargeCushion.setAttribute('ry', 12 + (1 - progress) * 8);
    dischargeCushion.setAttribute('opacity', 0.2 + (1 - progress) * 0.6);

    generatorRing.setAttribute('stroke', progress > 0 && progress < 1 ? '#38B000' : '#fff');
    houseBulb.setAttribute('fill', progress > 0 && progress < 1 ? '#FFD23F' : '#ccc');

    barHeight.style.width  = heightPct + '%';
    barStored2.style.width = storedPct + '%';
    barPower.style.width   = Math.min(100, (parseFloat(powerKw) / 7) * 100) + '%';
    valHeight.textContent  = heightPct + ' %';
    valStored2.textContent = storedPct + ' %';
    valPower.textContent   = powerKw + ' kW';
  }

  if (btnStartDischarge) {
    btnStartDischarge.addEventListener('click', () => {
      if (dischargeAnimFrame) cancelAnimationFrame(dischargeAnimFrame);
      if (dischargeProgress >= 1) dischargeProgress = 0; // relance si déjà au sol

      btnStartDischarge.disabled = true;
      btnStartDischarge.style.opacity = '.6';

      function step() {
        dischargeProgress = Math.min(1, dischargeProgress + 0.004);
        updateDischargeVisual(dischargeProgress);
        if (dischargeProgress < 1) {
          dischargeAnimFrame = requestAnimationFrame(step);
        } else {
          dischargeAnimFrame = null;
          btnStartDischarge.disabled = false;
          btnStartDischarge.style.opacity = '1';
          updateDischargeVisual(1);
        }
      }
      dischargeAnimFrame = requestAnimationFrame(step);
    });
  }

  if (btnResetDischarge) {
    btnResetDischarge.addEventListener('click', () => {
      if (dischargeAnimFrame) cancelAnimationFrame(dischargeAnimFrame);
      dischargeAnimFrame = null;
      dischargeProgress = 0;
      btnStartDischarge.disabled = false;
      btnStartDischarge.style.opacity = '1';
      updateDischargeVisual(0);
    });
  }

  // Initialiser les visuels au repos
  updateChargeVisual(0, 50);
  updateDischargeVisual(0);

});
