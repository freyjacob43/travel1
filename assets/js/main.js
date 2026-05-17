// Aetheris - Main Javascript 2026 Core - Motion & Optimization
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Initialize Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        orientation: 'vertical',
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // 2. Custom Cursor & Magnetic Elements (Desktop ONLY)
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const cursor = document.querySelector('.custom-cursor');
    const magnets = document.querySelectorAll('.magnetic');
    
    if (!isTouch && cursor) {
        document.addEventListener('mousemove', (e) => {
            gsap.to(cursor, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.1,
                ease: 'power2.out'
            });

            magnets.forEach(m => {
                const bound = m.getBoundingClientRect();
                const posX = e.clientX - bound.left - bound.width / 2;
                const posY = e.clientY - bound.top - bound.height / 2;
                const dist = Math.sqrt(posX * posX + posY * posY);

                if (dist < 80) {
                    gsap.to(m, { x: posX * 0.4, y: posY * 0.4, duration: 0.5 });
                } else {
                    gsap.to(m, { x: 0, y: 0, duration: 0.5 });
                }
            });
        });

        const hoverables = document.querySelectorAll('a, button, .group, .card-3d, .glass-card');
        hoverables.forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.to(cursor, { scale: 3, backgroundColor: 'rgba(197, 160, 89, 0.2)', backdropFilter: 'blur(4px)' });
            });
            link.addEventListener('mouseleave', () => {
                gsap.to(cursor, { scale: 1, backgroundColor: '#C5A059', backdropFilter: 'none' });
            });
        });
    } else if (cursor) {
        cursor.style.display = 'none';
    }

    // 3. 3D Card Tilt (Slight refinement for touch)
    if (!isTouch) {
        const cards = document.querySelectorAll('.card-3d');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rotateX = (y - rect.height / 2) / 25;
                const rotateY = (rect.width / 2 - x) / 25;

                gsap.to(card, {
                    rotateX: rotateX,
                    rotateY: rotateY,
                    duration: 0.5,
                    ease: 'power2.out',
                    transformPerspective: 1000
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.5 });
            });
        });
    }

    // 4. Mobile Menu (Fixed Lag)
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenu = document.getElementById('close-menu');
    
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            gsap.to(mobileMenu, { opacity: 1, pointerEvents: 'auto', duration: 0.5, ease: 'power2.out' });
            gsap.fromTo('#mobile-links > a', 
                { y: 20, opacity: 0 }, 
                { y: 0, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'power2.out', force3D: true }
            );
        });
        
        if (closeMenu) {
            closeMenu.onclick = () => {
                gsap.to(mobileMenu, { opacity: 0, pointerEvents: 'none', duration: 0.5, ease: 'power2.in' });
            };
        }
        
        // Close on link click
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.onclick = () => gsap.to(mobileMenu, { opacity: 0, pointerEvents: 'none', duration: 0.3 });
        });
    }

    // 5. Contact Form Success Animation
    const contactForm = document.querySelector('form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const originalContent = contactForm.innerHTML;
            gsap.to(contactForm, {
                opacity: 0,
                y: -20,
                duration: 0.5,
                onComplete: () => {
                    contactForm.innerHTML = `
                        <div class="text-center py-20">
                            <h3 class="text-4xl font-serif italic text-aether-gold mb-4">Message Received</h3>
                            <p class="opacity-60 text-sm tracking-widest uppercase">The concierge will reach out shortly.</p>
                        </div>
                    `;
                    gsap.fromTo(contactForm, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 });
                }
            });
        });
    }

    initThreeHero();
    initAnimations();

    // 6. Navigation Scroll Behavior
    ScrollTrigger.create({
        start: 'top -100',
        onUpdate: (self) => {
            if (self.direction === 1) {
                gsap.to('#navbar', { y: -100, duration: 0.3 });
            } else {
                gsap.to('#navbar', { y: 0, duration: 0.3, backgroundColor: 'rgba(8, 8, 8, 0.9)', backdropFilter: 'blur(15px)' });
            }
        }
    });
});

function initThreeHero() {
    const container = document.getElementById('hero-canvas');
    if (!container) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    
    const geometry = new THREE.BufferGeometry();
    const count = 3000;
    const positions = new Float32Array(count * 3);
    const originalPositions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
        const val = (Math.random() - 0.5) * 12;
        positions[i] = val;
        originalPositions[i] = val;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ size: 0.012, color: 0xC5A059, transparent: true, opacity: 0.3 });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    camera.position.z = 5;

    const mouse = new THREE.Vector2(-10, -10);
    window.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);
        const pos = particles.geometry.attributes.position.array;
        for (let i = 0; i < count; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const dist = Math.sqrt(Math.pow(mouse.x * 5 - pos[ix], 2) + Math.pow(mouse.y * 5 - pos[iy], 2));
            if (dist < 1.5) {
                pos[ix] -= (mouse.x * 5 - pos[ix]) * 0.005;
                pos[iy] -= (mouse.y * 5 - pos[iy]) * 0.005;
            } else {
                pos[ix] += (originalPositions[ix] - pos[ix]) * 0.01;
                pos[iy] += (originalPositions[iy] - pos[iy]) * 0.01;
            }
        }
        particles.geometry.attributes.position.needsUpdate = true;
        particles.rotation.y += 0.0003;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);
    
    // 1. Global Gems Pinning (Enabled on ALL devices as requested)
    const gemsSection = document.getElementById('destinations-pin');
    if (gemsSection) {
        const pinContent = gemsSection.querySelector('.flex-nowrap');
        
        gsap.to(pinContent, {
            x: () => -(pinContent.scrollWidth - window.innerWidth),
            ease: "none",
            scrollTrigger: {
                trigger: gemsSection,
                pin: true,
                scrub: 1,
                start: "top top",
                end: () => "+=" + (pinContent.scrollWidth),
                invalidateOnRefresh: true,
            }
        });
    }

    // 2. Unforgettable Moments - Horizontal Slider Logic
    const sliderWrapper = document.querySelector('.slider-wrapper');
    const progressBar = document.getElementById('slider-progress');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');

    if (sliderWrapper) {
        const updateBounds = () => sliderWrapper.scrollWidth - window.innerWidth + (window.innerWidth * 0.1);
        
        const drag = Draggable.create(sliderWrapper, {
            type: "x",
            edgeResistance: 0.8,
            bounds: { minX: -updateBounds(), maxX: 0 },
            inertia: true,
            onDrag: function() {
                const progress = this.x / this.minX;
                gsap.to(progressBar, { width: `${Math.min(100, progress * 100)}%`, duration: 0.1 });
            },
            onThrowUpdate: function() {
                const progress = this.x / this.minX;
                gsap.to(progressBar, { width: `${Math.min(100, progress * 100)}%`, duration: 0.1 });
            }
        })[0];

        if (prevBtn && nextBtn) {
            nextBtn.onclick = () => {
                const targetX = Math.max(drag.x - 500, drag.minX);
                gsap.to(sliderWrapper, { x: targetX, duration: 1, ease: "expo.out", onUpdate: () => drag.update() });
            };
            prevBtn.onclick = () => {
                const targetX = Math.min(drag.x + 500, 0);
                gsap.to(sliderWrapper, { x: targetX, duration: 1, ease: "expo.out", onUpdate: () => drag.update() });
            };
        }
        
        window.addEventListener('resize', () => {
            drag.applyBounds({ minX: -updateBounds(), maxX: 0 });
        });
    }

    // 3. Cinematic Footer Reveal
    const footer = document.getElementById('main-footer');
    if (footer) {
        gsap.to('.footer-bg', {
            yPercent: -20,
            ease: "none",
            scrollTrigger: {
                trigger: footer,
                start: "top bottom",
                end: "bottom bottom",
                scrub: true
            }
        });
    }

    // Entry Reveal Timeline
    const tl = gsap.timeline();
    tl.to('.reveal-text', { y: 0, duration: 1, ease: 'power4.out', delay: 0.5 })
    .to('#loader', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' })
    .from('.hero-reveal-1, .hero-reveal-2, .hero-reveal-3, .hero-reveal-4', { 
        y: 60, 
        opacity: 0, 
        duration: 1.2, 
        stagger: 0.1, 
        ease: 'power4.out' 
    }, "-=0.2");

    // Scroll Batches
    gsap.set('.card-3d, .reveal-image', { y: 60, opacity: 0 });
    ScrollTrigger.batch('.card-3d, .reveal-image', {
        onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.1, duration: 1, ease: 'power4.out' }),
        start: 'top 90%'
    });
}
