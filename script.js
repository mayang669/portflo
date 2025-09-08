// Year
document.getElementById('year').textContent = new Date().getFullYear();

// Background particles (simple stars)
(function initParticles() {
	const canvas = document.getElementById('bg-particles');
	const ctx = canvas.getContext('2d');
	let width, height, dpr;
	const stars = [];
	const STAR_COUNT = 160;

	function resize() {
		width = canvas.width = window.innerWidth;
		height = canvas.height = window.innerHeight;
		dpr = window.devicePixelRatio || 1;
		canvas.width = width * dpr;
		canvas.height = height * dpr;
		canvas.style.width = width + 'px';
		canvas.style.height = height + 'px';
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	}

	function spawn() {
		stars.length = 0;
		for (let i = 0; i < STAR_COUNT; i++) {
			stars.push({
				x: Math.random() * width,
				y: Math.random() * height,
				s: Math.random() * 1.2 + 0.2,
				v: Math.random() * 0.4 + 0.1
			});
		}
	}

	function tick() {
		ctx.clearRect(0, 0, width, height);
		for (const star of stars) {
			star.y += star.v;
			if (star.y > height) star.y = -2;
			ctx.globalAlpha = 0.7;
			ctx.fillStyle = '#9bb7ff';
			ctx.beginPath();
			ctx.arc(star.x, star.y, star.s, 0, Math.PI * 2);
			ctx.fill();
		}
		requestAnimationFrame(tick);
	}

	resize();
	spawn();
	window.addEventListener('resize', () => { resize(); spawn(); });
	requestAnimationFrame(tick);
})();

// Scroll reveal using IntersectionObserver
(function scrollReveal() {
	const items = Array.from(document.querySelectorAll('.reveal'));
	if (!items.length) return;

	const state = new WeakMap();
	const ENTER_COOLDOWN_MS = 600; // min time between re-entries
	const MIN_VISIBLE_MS = 1200;   // min time visible before allowed to hide

	let ticking = false;
	function inView(el) {
		const rect = el.getBoundingClientRect();
		const vh = window.innerHeight || document.documentElement.clientHeight;
		// Wider comfort band to give users time to read
		const topVisible = rect.top <= vh * 0.75;
		const bottomVisible = rect.bottom >= vh * 0.25;
		return topVisible && bottomVisible;
	}

	function farOutOfView(el) {
		const rect = el.getBoundingClientRect();
		const vh = window.innerHeight || document.documentElement.clientHeight;
		return rect.bottom < vh * 0.05 || rect.top > vh * 0.95;
	}

	function update() {
		const now = performance.now();
		items.forEach(el => {
			const s = state.get(el) || { visible: false, lastToggleAt: 0 };
			const seen = inView(el);
			if (seen && !s.visible) {
				if (now - s.lastToggleAt >= ENTER_COOLDOWN_MS) {
					el.classList.add('is-visible');
					s.visible = true;
					s.lastToggleAt = now;
					state.set(el, s);
				}
			} else if (!seen && s.visible) {
				// Only hide if it's been visible long enough AND scrolled far away
				if (now - s.lastToggleAt >= MIN_VISIBLE_MS && farOutOfView(el)) {
					el.classList.remove('is-visible');
					s.visible = false;
					s.lastToggleAt = now;
					state.set(el, s);
				}
			}
		});
		ticking = false;
	}

	function onScroll() {
		if (!ticking) { ticking = true; requestAnimationFrame(update); }
	}

	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll);
	update();
})();

// Tornado-like scroll effect (3D rotation swirl)
// Enhanced tornado scroll: spiral motion with adaptive intensity and mobile smoothing

// Mobile navbar: hamburger toggle, smooth close on navigation
(function mobileNav() {
	const toggle = document.getElementById('nav-toggle');
	const nav = document.getElementById('mobile-nav');
	if (!toggle || !nav) return;
	function setOpen(open) {
		nav.classList.toggle('open', open);
		toggle.setAttribute('aria-expanded', String(open));
	}
	toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
	nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
})();

(function tornadoScroll() {
    const heroSection = document.querySelector('#hero.section-3d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastY = window.scrollY || window.pageYOffset;
    let velocity = 0;
    let rafId = null;
    let active = false;
    let lastScrollAt = performance.now();

    function ease(a, b, t) { return a + (b - a) * t; }

    function frame() {
        const scrollY = window.scrollY || window.pageYOffset;
        velocity = ease(velocity, scrollY - lastY, 0.15);
        lastY = ease(lastY, scrollY, 0.15);

        const viewportH = window.innerHeight;
        const swirlBase = 360;

        // Only animate the hero section
        if (heroSection) {
            const rect = heroSection.getBoundingClientRect();
            const center = rect.top + rect.height / 2 - viewportH / 2;
            const norm = Math.max(-1, Math.min(1, center / (viewportH / 1.2)));
            let intensity = Math.min(1, Math.abs(velocity) / 40);
            if (prefersReduced.matches) intensity *= 0.35;
            const maxTilt = 10 * intensity + 8 * (1 - intensity);
            const rotateX = norm * maxTilt;
            const rotateY = -norm * maxTilt * 0.6;
            const rotateZ = (scrollY * 0.2) % swirlBase;
            const depth = (1 - Math.abs(norm)) * (80 + 40 * intensity);
            const inner = heroSection.querySelector('.hero-inner');
            if (inner) {
                inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) translateZ(${depth}px)`;
            }
        }

        const idleMs = performance.now() - lastScrollAt;
        if (idleMs > 140 && Math.abs(velocity) < 0.2) {
            active = false;
            rafId = null;
            return;
        }

        rafId = requestAnimationFrame(frame);
    }

    function startLoop() {
        if (active) return;
        active = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', () => {
        lastScrollAt = performance.now();
        startLoop();
    }, { passive: true });

    window.addEventListener('resize', () => {
        if (active) {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(frame);
        }
    });
    prefersReduced.addEventListener('change', () => { /* intensity handled inside frame */ });
})();

// Animate golden heartline path dash offset for "live" effect
(function heartlineAnimation() {
	const path = document.querySelector('#ekg');
	if (!path) return;
	const length = path.getTotalLength();
	path.style.strokeDasharray = `${length}`;
	let offset = 0;
	function tick() {
		offset = (offset + 4) % (length + 200);
		path.style.strokeDashoffset = String(-offset);
		requestAnimationFrame(tick);
	}
	requestAnimationFrame(tick);
})();

// Flowing golden heart lines: animate dash and a gentle pulsing scale
(function flowingHeartLines() {
	const lines = document.querySelectorAll('.golden-heart-lines .heart-line');
	if (!lines.length) return;
	lines.forEach((line, i) => {
		const length = line.getTotalLength();
		line.style.strokeDasharray = `${length}`;
		line.style.strokeDashoffset = `${length}`;
		line.style.transformOrigin = '50% 60%';
		let t = 0;
		function anim() {
			t += 1 + i * 0.2;
			const dash = Math.max(0, length - (t % (length + 120)));
			line.style.strokeDashoffset = String(dash);
			const scale = 1 + 0.015 * Math.sin((t + i * 20) * 0.05);
			const parent = line.closest('.golden-heart-lines');
			if (parent) parent.style.transform = `translateX(-50%) scale(${scale})`;
			requestAnimationFrame(anim);
		}
		requestAnimationFrame(anim);
	});
})();

// Active nav link highlight on scroll
(function activeNavLinks() {
	const links = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
	if (!links.length) return;
	const sections = links
		.map(a => document.querySelector(a.getAttribute('href')))
		.filter(Boolean);
	function onScroll() {
		let idx = 0;
		const y = window.scrollY + window.innerHeight * 0.35;
		sections.forEach((sec, i) => {
			if (sec.offsetTop <= y) idx = i;
		});
		links.forEach((a, i) => a.classList.toggle('active', i === idx));
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll);
	onScroll();
})();

// Parallax tilt on cards and magnetic primary buttons
(function interactions() {
	const cards = document.querySelectorAll('.card');
	cards.forEach(card => {
		card.addEventListener('mousemove', (e) => {
			const rect = card.getBoundingClientRect();
			const x = (e.clientX - rect.left) / rect.width;
			const y = (e.clientY - rect.top) / rect.height;
			const rx = (0.5 - y) * 8;
			const ry = (x - 0.5) * 8;
			card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
		});
		card.addEventListener('mouseleave', () => {
			card.style.transform = '';
		});
	});

	const primaries = document.querySelectorAll('.btn.primary');
	primaries.forEach(btn => {
		btn.addEventListener('mousemove', (e) => {
			const rect = btn.getBoundingClientRect();
			const x = ((e.clientX - rect.left) / rect.width) * 100;
			const y = ((e.clientY - rect.top) / rect.height) * 100;
			btn.style.setProperty('--mx', `${x}%`);
			btn.style.setProperty('--my', `${y}%`);
		});
	});
})();

// EmailJS wiring (replace placeholders with your keys in production)
(function emailJsWireup() {
    if (!window.emailjs) return;

    const EMAILJS_PUBLIC_KEY = 'B2jM0GCCI-smIb03i';
    const EMAILJS_SERVICE_ID = 'service_n0ho0gz';
    const EMAILJS_TEMPLATE_ID = 'template_3xoqatj';

    emailjs.init(EMAILJS_PUBLIC_KEY);

    const form = document.getElementById('contact-form');
    const chatWindow = document.querySelector('.chat-window');

    function pushMessage(text, who = 'bot') {
        const div = document.createElement('div');
        div.className = `msg ${who}`;
        div.textContent = text;
        chatWindow.appendChild(div);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        pushMessage(data.message || '(empty message)', 'user');
        pushMessage('Sending your message…', 'bot');

        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, data);
            pushMessage('Thanks! Your message has been delivered to my inbox.', 'bot');
            form.reset();
        } catch (err) {
            console.error(err);
            pushMessage('Oops, email service failed. Please email me directly. on lipeshsahu654@gmail.com', 'bot');
        }
    });
})();


