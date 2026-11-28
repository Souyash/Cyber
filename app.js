/* ==========================================================================
   Trapsdetect — Sophos + CrowdStrike Hybrid Interactive Engine
   Includes Scout AI Chat Assistant, Adversary Simulator, ROI Calculator & Modules
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloaderAndAnimations();
  initAmbientParticles();
  initReboundNav();
  initScoutAssistant();
  initSophosModuleTabs();
  initAttackSimulator();
  initRoiCalculator();
  initResourceFilters();
  initModals();
  initVideoModal();
});

/* --------------------------------------------------------------------------
   -1.5 Ambient Drifting Cyber Particle Canvas
   -------------------------------------------------------------------------- */
function initAmbientParticles() {
  const canvas = document.getElementById('cyber-particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 38000)));
    particles = Array.from({ length: count }, () => {
      const rand = Math.random();
      let color = 'rgba(56, 189, 248, 0.45)'; // Sky Cyan
      if (rand > 0.65 && rand <= 0.92) color = 'rgba(37, 99, 235, 0.5)'; // Electric Cobalt
      else if (rand > 0.92) color = 'rgba(239, 68, 68, 0.45)'; // Signal Red
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
        color
      };
    });
  }

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  resize();

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Connect nearby particles to each other & cursor
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 15000) {
          const alpha = (1 - distSq / 15000) * 0.14;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      const mdx = p.x - mouse.x;
      const mdy = p.y - mouse.y;
      const mDistSq = mdx * mdx + mdy * mdy;
      if (mDistSq < 24000) {
        const alpha = (1 - mDistSq / 24000) * 0.28;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

/* --------------------------------------------------------------------------
   -2. Resource Library Category Filters (resources.html)
   -------------------------------------------------------------------------- */
function initResourceFilters() {
  const filterBtns = document.querySelectorAll('[data-resource-filter]');
  const cards = document.querySelectorAll('[data-resource-category]');
  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-resource-filter');
      filterBtns.forEach(b => {
        b.classList.remove('bg-[#0D1117]', 'text-[#38BDF8]', 'shadow-md');
        b.classList.add('bg-[#F4F6FA]', 'text-[#94A3B8]');
      });
      btn.classList.add('bg-[#0D1117]', 'text-[#38BDF8]', 'shadow-md');
      btn.classList.remove('bg-[#F4F6FA]', 'text-[#94A3B8]');

      cards.forEach(card => {
        const cardCat = card.getAttribute('data-resource-category');
        if (cat === 'all' || cardCat === cat) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   -1. Cyber Preloader & Staggered Starting / Scroll Animations
   -------------------------------------------------------------------------- */
function initPreloaderAndAnimations() {
  const preloader = document.getElementById('cyber-preloader');
  const progressBar = document.getElementById('preloader-bar');
  const statusEl = document.getElementById('preloader-status');
  const percentEl = document.getElementById('preloader-percent');

  const states = [
    { pct: 28, text: 'INITIALIZING ZERO-TRUST MESH...' },
    { pct: 64, text: 'CALIBRATING DECEPTION NODES...' },
    { pct: 92, text: 'VERIFYING CRYPTOGRAPHIC PROTOCOLS...' },
    { pct: 100, text: 'SYSTEM ARMED' }
  ];

  if (preloader && progressBar) {
    let step = 0;
    const interval = setInterval(() => {
      if (step < states.length) {
        const s = states[step];
        progressBar.style.width = s.pct + '%';
        if (percentEl) percentEl.textContent = s.pct + '%';
        if (statusEl) statusEl.textContent = s.text;
        step++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('preloader-done');
          document.body.classList.add('page-loaded');
        }, 180);
      }
    }, 220);
  } else {
    document.body.classList.add('page-loaded');
  }

  // Scroll-triggered section reveals
  const scrollTargets = document.querySelectorAll('.reveal-on-scroll');
  if (scrollTargets.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    scrollTargets.forEach(el => observer.observe(el));
  } else {
    scrollTargets.forEach(el => el.classList.add('is-visible'));
  }
}

/* --------------------------------------------------------------------------
   0. Rebound Minimalist Navbar Liquid Hover Pill & Mobile Menu
   -------------------------------------------------------------------------- */
function initReboundNav() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-nav-menu');
  if (toggleBtn && menu) {
    toggleBtn.addEventListener('click', () => {
      menu.classList.toggle('hidden');
    });
  }

  const navIsland = document.querySelector('.rebound-nav-island');
  if (!navIsland) return;

  let pill = navIsland.querySelector('.liquid-nav-pill');
  if (!pill) {
    pill = document.createElement('span');
    pill.className = 'liquid-nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    navIsland.prepend(pill);
  }

  const tabs = navIsland.querySelectorAll('.rebound-tab');
  let activeTab = navIsland.querySelector('.active-rebound-tab') || tabs[0];

  function movePillTo(el, isHover = false) {
    if (!el) return;
    const navRect = navIsland.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (elRect.width === 0) return;
    const offsetX = elRect.left - navRect.left;
    pill.style.width = `${elRect.width}px`;
    pill.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    pill.style.opacity = '1';
    pill.classList.toggle('is-hovering', isHover);
  }

  // Initial placement & font-load alignment
  requestAnimationFrame(() => movePillTo(activeTab, false));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => movePillTo(activeTab, false));
  }
  window.addEventListener('resize', () => movePillTo(activeTab, false));

  tabs.forEach(tab => {
    tab.addEventListener('mouseenter', () => {
      movePillTo(tab, true);
    });

    tab.addEventListener('click', function() {
      tabs.forEach(t => {
        t.classList.remove('active-rebound-tab', 'text-white');
        t.classList.add('text-[#94A3B8]');
      });
      this.classList.add('active-rebound-tab', 'text-white');
      this.classList.remove('text-[#94A3B8]');
      activeTab = this;
      movePillTo(activeTab, false);

      if (menu && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
      }
    });
  });

  navIsland.addEventListener('mouseleave', () => {
    movePillTo(activeTab, false);
  });
}

/* --------------------------------------------------------------------------
   1. Scout AI Chat Assistant (Sophos Floating Widget)
   -------------------------------------------------------------------------- */
function initScoutAssistant() {
  const container = document.getElementById('scout-widget');
  const toggleBtn = document.getElementById('toggle-scout-btn');
  const closeScoutBtn = document.getElementById('close-scout-btn');
  const reopenScoutBtn = document.getElementById('reopen-scout-btn');
  const chatForm = document.getElementById('scout-chat-form');
  const chatInput = document.getElementById('scout-chat-input');
  const chatMessages = document.getElementById('scout-messages');
  const quickBtns = document.querySelectorAll('[data-scout-action]');

  // Voice Module Search Elements
  const speakBtn = document.getElementById('scout-speak-btn');
  const speakDot = document.getElementById('scout-speak-dot');
  const speakLabel = document.getElementById('scout-speak-label');
  const micBtn = document.getElementById('scout-mic-btn');
  const voiceStatus = document.getElementById('scout-voice-status');
  const voiceTranscript = document.getElementById('scout-voice-transcript');
  const voiceStopBtn = document.getElementById('scout-voice-stop');

  if (!container || !chatForm) return;

  // Toggle minimize/maximize
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      container.classList.toggle('scout-minimized');
      const isMin = container.classList.contains('scout-minimized');
      toggleBtn.innerHTML = isMin ? '<span class="material-symbols-outlined text-lg">chat</span>' : '<span class="material-symbols-outlined text-lg">expand_more</span>';
    });
  }

  // Close (Cross Cut) & Reopen Scout Chat Area
  if (closeScoutBtn && reopenScoutBtn) {
    closeScoutBtn.addEventListener('click', () => {
      container.classList.add('hidden');
      reopenScoutBtn.classList.remove('hidden');
      reopenScoutBtn.classList.add('inline-flex');
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    });

    reopenScoutBtn.addEventListener('click', () => {
      container.classList.remove('hidden');
      container.classList.remove('scout-minimized');
      if (toggleBtn) toggleBtn.innerHTML = '<span class="material-symbols-outlined text-lg">expand_more</span>';
      reopenScoutBtn.classList.add('hidden');
      reopenScoutBtn.classList.remove('inline-flex');
    });
  }

  // Clustered Knowledge Groups for Voice Explanation & Module Search
  const VOICE_CLUSTERS = [
    {
      clusterName: 'Personal & Small Office Shield Cluster',
      keywords: ['shield', 'home', 'office', 'family', 'router', 'wifi', 'wi-fi', 'executive', 'creator', 'influencer', 'plan', 'team', 'business', 'identity', 'dark web'],
      target: '#shield-plans',
      actionLabel: 'Explore All Shield Plans',
      items: [
        {
          title: 'Shield Home',
          summary: 'Protects your home Wi-Fi, router firmware, family phones, and parental privacy settings.'
        },
        {
          title: 'Shield Office',
          summary: 'Our most popular plan for small teams without IT staff, covering office firewalls, Wi-Fi, and staff awareness.'
        },
        {
          title: 'Shield Executive & Creator',
          summary: 'Personal device hardening, dark web identity monitoring, and rapid impersonation response.'
        }
      ]
    },
    {
      clusterName: 'Enterprise Platform & 24/7 MDR Cluster',
      keywords: ['product', 'service', 'mdr', 'soc', 'endpoint', 'firewall', 'cloud', 'email', 'central', 'ztna', 'monitoring', 'hunt', 'incident'],
      href: 'products.html',
      actionLabel: 'Open Products & MDR Suite',
      items: [
        {
          title: 'TrapsDetect Endpoint & Firewall',
          summary: 'Deep-learning anti-malware, ransomware rollback, and Xstream next-gen firewall inspection.'
        },
        {
          title: '24/7 Agentic MDR',
          summary: 'Human-led threat hunting and sub-second containment across native and third-party tools.'
        },
        {
          title: 'Cloud & K8s Deception',
          summary: 'Agentless posture defense paired with synthetic AWS IAM and Kubernetes canary traps.'
        }
      ]
    },
    {
      clusterName: 'Emergency Remediation & X-Ops Cluster',
      keywords: ['emergency', 'hacked', 'spyware', 'breach', 'remediation', 'taken over', 'ransomware', 'resource', 'report', 'x-ops', 'research', 'whitepaper', 'about', 'who we are', 'company'],
      target: '#emergency-help',
      actionLabel: 'Go to Emergency Help',
      items: [
        {
          title: 'Spyware & Breach Remediation',
          summary: 'Immediate containment to remove spyware, recover hijacked accounts, and lock down compromised devices.'
        },
        {
          title: 'X-Ops Threat Research',
          summary: 'State of Ransomware 2026 benchmarks and Active Adversary playbooks from 1,000 plus researchers.'
        },
        {
          title: 'Red & Blue Team Architecture',
          summary: 'Continuous offensive probing and autonomous defensive hardening tailored to your organization.'
        }
      ]
    }
  ];

  function findMatchingCluster(query) {
    const q = query.toLowerCase();
    return VOICE_CLUSTERS.find(c => c.keywords.some(kw => q.includes(kw))) || null;
  }

  // Voice Output (Speech Synthesis) Setup
  const ttsToggleBtn = document.getElementById('scout-tts-toggle');
  const ttsIcon = document.getElementById('scout-tts-icon');
  let voiceOutputEnabled = true;

  if (ttsToggleBtn) {
    ttsToggleBtn.addEventListener('click', () => {
      voiceOutputEnabled = !voiceOutputEnabled;
      if (ttsIcon) ttsIcon.textContent = voiceOutputEnabled ? 'volume_up' : 'volume_off';
      ttsToggleBtn.classList.toggle('text-[#38BDF8]', voiceOutputEnabled);
      ttsToggleBtn.classList.toggle('text-[#94A3B8]', !voiceOutputEnabled);
      if (!voiceOutputEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    });
  }

  function speakExplanation(spokenText) {
    if (!voiceOutputEnabled || !('speechSynthesis' in window) || !spokenText) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => /en(-|_)(US|GB)/i.test(v.lang) && /Samantha|Daniel|Google|Alex|Natural/i.test(v.name))
      || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  }

  // Voice Recognition Setup (Web Speech API + Graceful Fallback)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;

  function setListeningUI(active, statusText = 'Listening for module...') {
    isListening = active;
    if (active) {
      container.classList.remove('scout-minimized');
      if (toggleBtn) toggleBtn.innerHTML = '<span class="material-symbols-outlined text-lg">expand_more</span>';
      if (voiceStatus) voiceStatus.classList.remove('hidden');
      if (voiceTranscript) voiceTranscript.textContent = statusText;
      if (speakDot) {
        speakDot.classList.remove('bg-[#38BDF8]');
        speakDot.classList.add('bg-[#EF4444]', 'animate-ping');
      }
      if (speakLabel) speakLabel.textContent = 'Listening...';
      if (micBtn) micBtn.classList.add('text-[#EF4444]');
    } else {
      if (voiceStatus) voiceStatus.classList.add('hidden');
      if (speakDot) {
        speakDot.classList.add('bg-[#38BDF8]');
        speakDot.classList.remove('bg-[#EF4444]', 'animate-ping');
      }
      if (speakLabel) speakLabel.textContent = 'Speak now';
      if (micBtn) micBtn.classList.remove('text-[#EF4444]');
    }
  }

  function startVoiceSearch() {
    if (isListening) {
      if (recognition) recognition.stop();
      setListeningUI(false);
      return;
    }

    if (!SpeechRec) {
      setListeningUI(true, 'Voice API unavailable — type module below');
      setTimeout(() => {
        setListeningUI(false);
        if (chatInput) {
          chatInput.focus();
          chatInput.placeholder = 'Try typing: "Shield Office" or "MDR Services"';
        }
      }, 2200);
      return;
    }

    recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';

    recognition.onstart = () => {
      setListeningUI(true, 'Listening for module...');
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t;
        } else {
          interim += t;
        }
      }
      if (voiceTranscript) {
        voiceTranscript.textContent = (finalTranscript || interim || 'Listening...').trim();
      }
    };

    recognition.onerror = () => {
      setListeningUI(false);
    };

    recognition.onend = () => {
      const spoken = finalTranscript.trim();
      setListeningUI(false);
      if (spoken) {
        handleUserQuery(spoken, true);
      }
    };

    try {
      recognition.start();
    } catch {
      setListeningUI(false);
    }
  }

  if (speakBtn) speakBtn.addEventListener('click', startVoiceSearch);
  if (micBtn) micBtn.addEventListener('click', startVoiceSearch);
  if (voiceStopBtn) {
    voiceStopBtn.addEventListener('click', () => {
      if (recognition) recognition.stop();
      setListeningUI(false);
    });
  }

  // Handle Quick Action Buttons
  quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-scout-action');
      handleUserQuery(action, false);
    });
  });

  // Handle Form Submit
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;
    chatInput.value = '';
    handleUserQuery(query, false);
  });

  function handleUserQuery(text, isVoice = false) {
    const userBubble = document.createElement('div');
    userBubble.className = 'self-end bg-[#2563EB] text-white text-xs rounded-xl rounded-tr-none px-3.5 py-2 max-w-[85%] my-1 shadow-sm';
    userBubble.textContent = isVoice ? `[Voice] ${text}` : text;
    chatMessages.appendChild(userBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'self-start bg-white text-[#94A3B8] text-xs rounded-xl rounded-tl-none px-3 py-2 max-w-[85%] my-1 flex items-center gap-1 border border-black/5';
    typingIndicator.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce"></span><span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce [animation-delay:0.2s]"></span><span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce [animation-delay:0.4s]"></span>';
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(() => {
      chatMessages.removeChild(typingIndicator);
      const aiReply = document.createElement('div');
      aiReply.className = 'self-start bg-white text-[#0D1117] text-xs rounded-xl rounded-tl-none p-3 max-w-[92%] my-1 leading-relaxed shadow-sm border border-black/5';

      const lower = text.toLowerCase();
      const matchedCluster = findMatchingCluster(text);
      let spokenSummary = '';

      if (matchedCluster) {
        spokenSummary = `I've clustered ${matchedCluster.items.length} related modules under ${matchedCluster.clusterName}. First, ${matchedCluster.items[0].title}: ${matchedCluster.items[0].summary} Second, ${matchedCluster.items[1].title}: ${matchedCluster.items[1].summary} And third, ${matchedCluster.items[2].title}: ${matchedCluster.items[2].summary}`;

        const navControl = matchedCluster.href
          ? `<a href="${matchedCluster.href}" class="mt-2.5 block w-full py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold text-center hover:bg-[#1D4ED8] transition-colors">${matchedCluster.actionLabel}</a>`
          : `<a href="${matchedCluster.target}" class="mt-2.5 block w-full py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold text-center hover:bg-[#1D4ED8] transition-colors">${matchedCluster.actionLabel}</a>`;

        const clusterRows = matchedCluster.items.map((item, idx) => `
          <div class="p-2 rounded-lg bg-[#F4F6FA] border border-black/5">
            <div class="font-semibold text-[#0D1117] text-[11px] flex items-center gap-1.5">
              <span class="w-4 h-4 rounded-full bg-[#2563EB]/15 text-[#2563EB] font-mono text-[9px] flex items-center justify-center font-bold">${idx + 1}</span>
              <span>${item.title}</span>
            </div>
            <div class="text-[11px] text-gray-600 mt-0.5 leading-snug">${item.summary}</div>
          </div>
        `).join('');

        aiReply.innerHTML = `
          <div class="flex items-center justify-between mb-1.5">
            <span class="font-mono text-[10px] text-[#2563EB] font-bold uppercase">CLUSTERED RESULT</span>
            <button type="button" class="scout-replay-voice text-[#2563EB] hover:text-[#0D1117] flex items-center gap-0.5 font-mono text-[10px]" title="Listen to cluster explanation">
              <span class="material-symbols-outlined text-xs">volume_up</span>
              <span>Explain</span>
            </button>
          </div>
          <div class="font-semibold text-[#0D1117] mb-2">${matchedCluster.clusterName}</div>
          <div class="space-y-1.5">${clusterRows}</div>
          ${navControl}
        `;

        if (matchedCluster.target) {
          const targetEl = document.querySelector(matchedCluster.target);
          if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (lower.includes('meeting') || lower.includes('book') || lower.includes('demo') || lower.includes('call')) {
        spokenSummary = 'I can schedule a free 15-minute security check-up with a TrapsDetect specialist. Click Open Booking Form to pick a time.';
        aiReply.innerHTML = `I can schedule a free 15-minute security check-up with a TrapsDetect specialist. <button type="button" data-open-modal="demo" class="mt-2 block w-full py-1.5 rounded-lg bg-[#2563EB] text-white font-semibold text-center hover:bg-[#1D4ED8]">Open Booking Form</button>`;
      } else if (lower.includes('partner')) {
        spokenSummary = 'Welcome to the TrapsDetect Partner Ecosystem. We offer MSP licensing, co-managed 24/7 MDR, and full channel margin protection.';
        aiReply.textContent = spokenSummary;
      } else if (lower.includes('support')) {
        spokenSummary = 'Our Spyware and Breach Remediation and 24/7 SOC team is ready to assist. Use Get emergency help for rapid containment.';
        aiReply.textContent = spokenSummary;
      } else {
        spokenSummary = 'Try speaking a topic like Shield, Products, MDR Services, or Emergency Help to hear a clustered voice explanation.';
        aiReply.textContent = `Try speaking a topic like "Shield", "Products", "MDR Services", or "Emergency Help" to hear a clustered voice explanation.`;
      }

      chatMessages.appendChild(aiReply);
      chatMessages.scrollTop = chatMessages.scrollHeight;

      // Speak the voice explanation automatically on voice queries (or when voice output is active)
      if (isVoice || voiceOutputEnabled) {
        speakExplanation(spokenSummary);
      }

      const replayBtn = aiReply.querySelector('.scout-replay-voice');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => {
          const prev = voiceOutputEnabled;
          voiceOutputEnabled = true;
          speakExplanation(spokenSummary);
          voiceOutputEnabled = prev;
        });
      }

      const modalBtn = aiReply.querySelector('[data-open-modal="demo"]');
      if (modalBtn) {
        modalBtn.addEventListener('click', () => {
          const modal = document.getElementById('demo-modal');
          if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
          }
        });
      }
    }, 450);
  }
}

/* --------------------------------------------------------------------------
   2. Sophos Module Tabs
   -------------------------------------------------------------------------- */
const MODULE_DATA = {
  mdr: {
    badge: 'SOPHOS MDR + CROWDSTRIKE FALCON COMPLETE HYBRID',
    title: 'Managed Deception & Autonomous Containment',
    description: '24/7/365 machine-speed triage that stops breaches in sub-second time. Legitimate traffic is never impacted because business systems never touch honeynets. When an adversary strikes, containment executes automatically across firewalls, IAM, and hypervisors.',
    bullets: [
      'Sub-480ms blast-radius severance across AWS WAF, Cloudflare, and Azure NSG',
      'Zero false-positive alerts — 100% deterministic fidelity mathematically guaranteed',
      'Automated Terraform, IAM, and Kubernetes NetworkPolicy remediation PRs',
      'Court-admissible memory freeze and immutable forensic evidence vault'
    ],
    metric: '< 480ms',
    metricLabel: 'Containment Latency'
  },
  bas: {
    badge: 'CROWDSTRIKE ADVERSARY OVERDRIVE BREACH SIMULATION',
    title: 'Continuous Autonomous Breach & Attack Simulation (BAS)',
    description: 'Replace annual point-in-time penetration tests with continuous 24/7/365 adversary emulation. Safely stress-test your perimeter, cloud fabrics, and Active Directory against state-sponsored APTs and ransomware operators without risking production uptime.',
    bullets: [
      '1,400+ validated MITRE ATT&CK adversary tactics, techniques, and procedures',
      'Safely emulates credential harvesting, Kerberoasting, and container escapes',
      'Automatic drift detection against new CVEs and zero-day attack vectors',
      'Executive-ready exposure scorecards and board-level risk metrics'
    ],
    metric: '1,400+',
    metricLabel: 'Emulated TTPs'
  },
  cloud: {
    badge: 'AGENTLESS CLOUD DECEPTION FABRIC',
    title: 'Cloud & Kubernetes Canary Honeytoken Mesh',
    description: 'Deploys synthetic breadcrumbs across your entire infrastructure without installing heavy endpoint drivers. Injects bait AWS IAM keys, ghost S3 storage buckets, poisoned GitHub tokens, and decoy Kubernetes service accounts.',
    bullets: [
      'Zero host performance overhead — completely cloud-native and agentless',
      'Context-aware lure generation that mimics your true production naming schemes',
      'Integrates in minutes via HashiCorp Terraform and Kubernetes Helm charts',
      'Instant Tor exit-node and malicious IP geofencing on first invocation'
    ],
    metric: '74,180+',
    metricLabel: 'Active Canaries'
  },
  ransomware: {
    badge: 'PRECISION CRYPTOGRAPHIC STOPPER',
    title: 'Ransomware Canary Tripwires & Process Freeze',
    description: 'Places invisible, high-entropy canary files across network file shares and storage volumes. When ransomware begins encrypting files, it inevitably touches a canary file first. Trapsdetect instantly suspends the malicious PID, saving your critical data.',
    bullets: [
      'Halts LockBit, BlackCat, and Clop ransomware on first file modification',
      'Sub-millisecond cryptographic entropy spike detection on write operations',
      'Automated network NIC detachment preventing lateral malware propagation',
      'Zero production data downtime and zero ransom negotiation required'
    ],
    metric: '0 Byte',
    metricLabel: 'Data Loss'
  },
  identity: {
    badge: 'ACTIVE DIRECTORY & ENTRA ID DEFENSE',
    title: 'Identity Deception & Kerberos Trap Architecture',
    description: 'Turn your Active Directory into a minefield for lateral movement. Trapsdetect registers decoy Service Principal Names (SPNs) and phantom high-privilege domain admins that sound alarms the moment a hacker attempts Kerberoasting or pass-the-hash attacks.',
    bullets: [
      'Detects unauthorized Active Directory queries and LDAP enumeration instantly',
      'Issues poisoned Kerberos tickets containing forensic tracking beacons',
      'Integrates seamlessly with Microsoft Entra ID, Okta, and on-premises AD',
      'Prevents credential stuffing, golden ticket creation, and DC shadow attacks'
    ],
    metric: '100%',
    metricLabel: 'Path Visibility'
  }
};

function initSophosModuleTabs() {
  const tabs = document.querySelectorAll('.sophos-tab-btn');
  const badgeEl = document.getElementById('module-badge');
  const titleEl = document.getElementById('module-title');
  const descEl = document.getElementById('module-desc');
  const bulletsEl = document.getElementById('module-bullets');
  const metricEl = document.getElementById('module-metric');
  const metricLabelEl = document.getElementById('module-metric-label');

  if (!tabs.length || !titleEl) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-tab');
      const data = MODULE_DATA[key];
      if (!data) return;

      tabs.forEach(t => {
        t.classList.remove('active-tab', 'bg-[#0D1117]', 'text-[#38BDF8]', 'shadow-md');
        t.classList.add('bg-[#F4F6FA]', 'text-[#94A3B8]', 'hover:text-[#0D1117]');
      });

      tab.classList.add('active-tab', 'bg-[#0D1117]', 'text-[#38BDF8]', 'shadow-md');
      tab.classList.remove('bg-[#F4F6FA]', 'text-[#94A3B8]', 'hover:text-[#0D1117]');

      if (badgeEl) badgeEl.textContent = data.badge;
      if (titleEl) titleEl.textContent = data.title;
      if (descEl) descEl.textContent = data.description;
      if (metricEl) metricEl.textContent = data.metric;
      if (metricLabelEl) metricLabelEl.textContent = data.metricLabel;

      if (bulletsEl) {
        bulletsEl.innerHTML = data.bullets.map(b => `
          <li class="flex items-start gap-2.5">
            <span class="material-symbols-outlined text-[#2563EB] text-lg shrink-0 mt-0.5">check_circle</span>
            <span class="text-[#0D1117] font-body text-sm">${b}</span>
          </li>
        `).join('');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   3. Interactive Attack Simulator / Honeypot Sandbox HUD
   -------------------------------------------------------------------------- */
const SIMULATION_SCENARIOS = {
  cred_token: {
    title: 'Adversary Leaked AWS Canary Token Detonation',
    ttp: 'T1078.004 (Cloud Accounts)',
    sourceIp: '185.220.101.5 (Tor Exit Node, Frankfurt)',
    target: 'Lure AWS IAM: arn:aws:iam::091823:user/devops-backup-svc',
    logs: [
      { text: '[00:00.012] [TRAPSDETECT SENSOR] Decoy AWS access key AKIA...9F4A invoked from anomalous IP 185.220.101.5', level: 'warn' },
      { text: '[00:00.045] [CORRELATION] Match with synthetic lure dropped in decoy .git/config', level: 'info' },
      { text: '[00:00.120] [ATT&CK MAP] T1078.004 Valid Accounts (Cloud) -> sts:GetCallerIdentity executed', level: 'warn' },
      { text: '[00:00.280] [DECEPTION MESH] Dispatched poisoned IAM token profile to adversary', level: 'info' },
      { text: '[00:00.390] [AUTONOMOUS CONTAINMENT] Blast radius isolated: Revoked temporary token & deployed Edge WAF blackhole', level: 'success' },
      { text: '[00:00.480] [STATUS] Threat Neutralized in 468ms. Attacker confined to isolated sandbox tarpit.', level: 'success' }
    ],
    containmentAction: 'AWS IAM Session Annihilated & Edge WAF IP Drop Deployed in 468ms'
  },
  ransomware: {
    title: 'Precision Ransomware Canary Encryption Tripwire',
    ttp: 'T1486 (Data Encrypted for Impact)',
    sourceIp: '10.14.88.192 (Compromised Finance Workstation)',
    target: 'Canary Bait: \\\\FILESRV01\\Accounting\\2026_Q4_Executive_Payroll.xlsx',
    logs: [
      { text: '[00:00.008] [CANARY TRIPWIRE] Unauthorized entropy spike detected on lure file: 2026_Q4_Executive_Payroll.xlsx', level: 'danger' },
      { text: '[00:00.034] [SIGNATURE] High-frequency write & rename attempt matching LockBit 3.0 heuristics', level: 'danger' },
      { text: '[00:00.098] [ATT&CK MAP] T1486 Data Encrypted for Impact detected on decoy mount point', level: 'warn' },
      { text: '[00:00.180] [MICRO-SEGMENTATION] Host 10.14.88.192 severed from enterprise VLAN 40 via 802.1X dynamic quarantine', level: 'success' },
      { text: '[00:00.310] [FORENSIC FREEZE] Process PID 4912 memory frozen and dumped to secure evidence vault for analysis', level: 'success' },
      { text: '[00:00.440] [STATUS] Zero production files touched. Total enterprise downtime avoided: 100%.', level: 'success' }
    ],
    containmentAction: 'VLAN Micro-Segment Severance & Process Memory Freeze in 440ms'
  },
  lateral_ad: {
    title: 'Adversary Lateral Movement & Kerberoasting Trap',
    ttp: 'T1558.003 (Steal/Forge Kerberos Tickets: Kerberoasting)',
    sourceIp: '10.8.2.45 (Dev Pod: k8s-node-worker-04)',
    target: 'Decoy Active Directory SPN: MSSQLSvc/sql-prod-db01.corp.internal',
    logs: [
      { text: '[00:00.015] [DECOY AD] Service Principal Name (SPN) requested for phantom account svc-db-backup', level: 'warn' },
      { text: '[00:00.052] [DECEPTION MESH] Account has had zero legit logins in 365 days; exists purely as an acoustic lure', level: 'info' },
      { text: '[00:00.110] [ATT&CK MAP] T1558.003 Kerberoasting detected from Kubernetes pod k8s-node-worker-04', level: 'danger' },
      { text: '[00:00.220] [CONTAINMENT] Decoy TGS ticket issued with embedded honeypot hash containing forensic tracer payload', level: 'info' },
      { text: '[00:00.350] [AEGIS ORCHESTRATOR] Kubernetes network policy applied: isolated pod egress & alerted SecOps', level: 'success' },
      { text: '[00:00.480] [STATUS] Lateral attack chain truncated at step 2 of 7. Attack path eliminated.', level: 'success' }
    ],
    containmentAction: 'Kubernetes Network Egress Blocked & Poisoned Ticket Tracked'
  },
  api_shadow: {
    title: 'Zero-Day API Recon & Shadow Endpoint Probing',
    ttp: 'T1595 (Active Scanning & API Enumeration)',
    sourceIp: '94.102.61.12 (External Crawler / Shodan Scout)',
    target: 'Ghost API Endpoint: https://api.trapsdetect.cloud/v1/internal/admin_export',
    logs: [
      { text: '[00:00.005] [SHADOW RECON] Inbound POST request on undocumented decoy route /v1/internal/admin_export', level: 'warn' },
      { text: '[00:00.021] [PAYLOAD INSPECT] Exploitation attempt: CVE-2024-GraphQL authorization fuzzing detected', level: 'danger' },
      { text: '[00:00.089] [ADVERSARY FINGERPRINT] Tooling identified: Custom automated recon agent', level: 'info' },
      { text: '[00:00.170] [TARPIT ACTIVE] Connection transitioned to synthetic latency tarpit (slow-drain 1 byte/sec)', level: 'info' },
      { text: '[00:00.290] [CLOUD DEFENSE] IP added to global Edge Cloudflare/CloudFront blocklist with 0s cache propagation', level: 'success' },
      { text: '[00:00.410] [STATUS] 0 true vulnerabilities exposed. Adversary burned reconnaissance assets.', level: 'success' }
    ],
    containmentAction: 'Edge Tarpit Engaged & Adversary Infrastructure Flagged Globally'
  }
};

function initAttackSimulator() {
  const terminal = document.getElementById('simulator-terminal');
  const scenarioBtns = document.querySelectorAll('[data-scenario]');
  const triggerBtn = document.getElementById('run-sim-btn');
  const scenarioBadge = document.getElementById('sim-active-scenario-badge');
  const ttpBadge = document.getElementById('sim-ttp-badge');
  const containmentBanner = document.getElementById('sim-containment-result');
  const latencyDisplay = document.getElementById('sim-latency-display');
  
  if (!terminal) return;

  let currentKey = 'cred_token';
  let isRunning = false;

  function loadScenario(key) {
    currentKey = key;
    const scen = SIMULATION_SCENARIOS[key];
    if (!scen) return;

    scenarioBtns.forEach(b => {
      if (b.getAttribute('data-scenario') === key) {
        b.classList.add('bg-[#3B82F6]/15', 'border-[#3B82F6]/50', 'text-[#60A5FA]');
        b.classList.remove('text-gray-400');
      } else {
        b.classList.remove('bg-[#3B82F6]/15', 'border-[#3B82F6]/50', 'text-[#60A5FA]');
        b.classList.add('text-gray-400');
      }
    });

    if (scenarioBadge) scenarioBadge.textContent = scen.title;
    if (ttpBadge) ttpBadge.textContent = scen.ttp;
    if (containmentBanner) {
      containmentBanner.innerHTML = `<span class="material-symbols-outlined text-[#60A5FA] text-base">shield</span> Ready to simulate. Click "Trigger Adversary Attack" below.`;
    }
    if (latencyDisplay) latencyDisplay.textContent = '-- ms';

    terminal.innerHTML = `
      <div class="text-gray-500 text-mono-md">
        # Trapsdetect Fusion Core [CROWDSTRIKE + SOPHOS SYNCHRONIZED ENGINE v4.2]
        # Target Architecture: Hybrid AWS/EKS/Azure/EntraID
        # Target: <span class="text-white">${scen.target}</span>
        # Source Probe: <span class="text-[#FF9838]">${scen.sourceIp}</span>
        # Ready to intercept. Click "Trigger Adversary Attack" to simulate.
      </div>
    `;
  }

  scenarioBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (isRunning) return;
      loadScenario(btn.getAttribute('data-scenario'));
    });
  });

  if (triggerBtn) {
    triggerBtn.addEventListener('click', () => {
      if (isRunning) return;
      runSimulation(currentKey);
    });
  }

  function runSimulation(key) {
    const scen = SIMULATION_SCENARIOS[key];
    if (!scen) return;
    isRunning = true;
    triggerBtn.disabled = true;
    triggerBtn.classList.add('opacity-50', 'cursor-not-allowed');

    terminal.innerHTML = `<div class="text-[#FF9838] text-mono-md font-bold mb-2">>>> [INJECTING ATTACK VECTOR] Vector: ${scen.title} ...</div>`;
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < scen.logs.length) {
        const item = scen.logs[index];
        let colorClass = 'text-gray-300';
        if (item.level === 'warn') colorClass = 'text-[#FF9838]';
        if (item.level === 'danger') colorClass = 'text-[#FF2E4D] font-bold';
        if (item.level === 'success') colorClass = 'text-[#34D399] font-semibold';
        if (item.level === 'info') colorClass = 'text-[#00A3FF]';

        const line = document.createElement('div');
        line.className = `text-mono-md py-0.5 ${colorClass}`;
        line.textContent = item.text;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
        index++;
      } else {
        clearInterval(interval);
        isRunning = false;
        triggerBtn.disabled = false;
        triggerBtn.classList.remove('opacity-50', 'cursor-not-allowed');

        if (containmentBanner) {
          containmentBanner.innerHTML = `<span class="material-symbols-outlined text-[#34D399] text-title-md">check_circle</span> <strong>AUTO-CONTAINMENT SUCCEEDED:</strong> ${scen.containmentAction}`;
        }
        if (latencyDisplay) {
          latencyDisplay.textContent = Math.floor(Math.random() * 60 + 410) + ' ms';
        }
      }
    }, 450);
  }

  loadScenario('cred_token');
}

/* --------------------------------------------------------------------------
   4. Video Simulation Modal Trigger
   -------------------------------------------------------------------------- */
function initVideoModal() {
  const playBtn = document.getElementById('hero-play-video-btn');
  if (!playBtn) return;

  playBtn.addEventListener('click', () => {
    const simSection = document.getElementById('simulator');
    if (simSection) {
      simSection.scrollIntoView({ behavior: 'smooth' });
      // Auto run simulation
      const runBtn = document.getElementById('run-sim-btn');
      if (runBtn) {
        setTimeout(() => runBtn.click(), 600);
      }
    }
  });
}

/* --------------------------------------------------------------------------
   5. Interactive ROI Calculator
   -------------------------------------------------------------------------- */
function initRoiCalculator() {
  const empSlider = document.getElementById('calc-employees');
  const cloudSlider = document.getElementById('calc-assets');
  const empVal = document.getElementById('calc-emp-value');
  const cloudVal = document.getElementById('calc-assets-value');

  const metricDwell = document.getElementById('res-dwell-time');
  const metricNoise = document.getElementById('res-noise-reduction');
  const metricHours = document.getElementById('res-hours-saved');
  const metricSavings = document.getElementById('res-dollar-saved');

  if (!empSlider || !cloudSlider) return;

  function update() {
    const emps = parseInt(empSlider.value, 10);
    const assets = parseInt(cloudSlider.value, 10);

    if (empVal) empVal.textContent = emps.toLocaleString();
    if (cloudVal) cloudVal.textContent = assets.toLocaleString();

    const socHoursSaved = Math.round((emps * 0.12) + (assets * 0.35));
    const annualSavingsK = Math.round(((emps * 140) + (assets * 450)) / 1000);

    if (metricDwell) metricDwell.textContent = '< 9.4s';
    if (metricNoise) metricNoise.textContent = '99.8%';
    if (metricHours) metricHours.textContent = socHoursSaved.toLocaleString() + ' hrs/mo';
    if (metricSavings) metricSavings.textContent = '$' + annualSavingsK.toLocaleString() + ',000';
  }

  empSlider.addEventListener('input', update);
  cloudSlider.addEventListener('input', update);
  update();
}

/* --------------------------------------------------------------------------
   6. Modals
   -------------------------------------------------------------------------- */
function initModals() {
  const openButtons = document.querySelectorAll('[data-open-modal="demo"]');
  const modal = document.getElementById('demo-modal');
  const closeButton = document.getElementById('close-demo-modal');
  const form = document.getElementById('demo-booking-form');
  const successState = document.getElementById('demo-modal-success');

  if (!modal) return;

  function openModal() {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
    if (form && successState) {
      form.classList.remove('hidden');
      successState.classList.add('hidden');
      form.reset();
    }
  }

  openButtons.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  if (closeButton) closeButton.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.classList.add('hidden');
      if (successState) successState.classList.remove('hidden');
    });
  }
}
