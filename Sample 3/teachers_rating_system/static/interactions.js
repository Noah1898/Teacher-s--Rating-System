/* ==========================================
   INTERACTIONS.JS - Advanced Effects & Animations
   Stats counting, scroll triggers, animations
   ========================================== */

// ========== STATS COUNTING ANIMATION ==========
class StatsCounter {
    constructor() {
        this.stats = [];
        this.isVisible = false;
        this.initializeStats();
        this.setupIntersectionObserver();
    }

    initializeStats() {
        // Get all stat boxes with data-count attribute
        document.querySelectorAll('[data-count]').forEach(element => {
            const count = parseInt(element.dataset.count);
            const duration = parseInt(element.dataset.duration) || 1000;
            
            this.stats.push({
                element: element,
                target: count,
                current: 0,
                duration: duration,
                increment: count / (duration / 16) // 60fps
            });
        });
    }

    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.isVisible) {
                    this.isVisible = true;
                    this.startCounting();
                }
            });
        }, { threshold: 0.5 });

        // Observe the stats section
        const statsSection = document.querySelector('.hero-stats') || document.querySelector('.stats-showcase');
        if (statsSection) {
            observer.observe(statsSection);
        }
    }

    startCounting() {
        const animationDuration = 1500;
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / animationDuration, 1);

            this.stats.forEach(stat => {
                if (progress < 1) {
                    const easeOut = 1 - Math.pow(1 - progress, 3);
                    stat.current = Math.floor(stat.target * easeOut);
                } else {
                    stat.current = stat.target;
                }

                stat.element.textContent = stat.current.toLocaleString();
            });

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        animate();
    }
}

// ========== SCROLL ANIMATIONS ==========
class ScrollAnimations {
    constructor() {
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
        );
        this.observeElements();
    }

    observeElements() {
        // Observe all fade-in elements
        document.querySelectorAll('.fade-in, .stat-card, .modal-dialog').forEach(element => {
            this.observer.observe(element);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 600ms ease-out forwards';
                this.observer.unobserve(entry.target);
            }
        });
    }
}

// ========== PARALLAX EFFECT ==========
class ParallaxEffect {
    constructor() {
        this.elements = document.querySelectorAll('[data-parallax]');
        this.setupParallax();
    }

    setupParallax() {
        if (this.elements.length === 0) return;

        window.addEventListener('scroll', () => this.updateParallax(), { passive: true });
    }

    updateParallax() {
        const scrollY = window.pageYOffset;

        this.elements.forEach(element => {
            const speed = parseFloat(element.dataset.parallax) || 0.5;
            const translate = scrollY * speed;
            element.style.transform = `translateY(${translate}px)`;
        });
    }
}

// ========== FLOATING SHAPES ANIMATION ==========
class FloatingShapes {
    constructor() {
        this.shapes = document.querySelectorAll('.floating-shape');
        this.animate();
    }

    animate() {
        // Shapes already have CSS animations, but we can enhance with JavaScript if needed
        const shapeElements = [
            { element: document.querySelector('.shape-1'), duration: 6 },
            { element: document.querySelector('.shape-2'), duration: 7 },
            { element: document.querySelector('.shape-3'), duration: 8 }
        ];

        shapeElements.forEach((shape, index) => {
            if (shape.element) {
                // Add subtle mouse-following effect
                document.addEventListener('mousemove', (e) => {
                    const rect = shape.element.getBoundingClientRect();
                    const x = (e.clientX - window.innerWidth / 2) / 100;
                    const y = (e.clientY - window.innerHeight / 2) / 100;
                    
                    shape.element.style.transition = 'transform 1s ease-out';
                    shape.element.style.transform = `translate(${x * (index + 1)}px, ${y * (index + 1)}px)`;
                }, { passive: true });
            }
        });
    }
}

// ========== BUTTON HOVER EFFECTS ==========
class ButtonEffects {
    constructor() {
        this.setupButtonEffects();
    }

    setupButtonEffects() {
        document.querySelectorAll('.premium-btn').forEach(button => {
            button.addEventListener('mouseenter', (e) => {
                this.createRipple(e, button);
            });
        });
    }

    createRipple(e, button) {
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.style.position = 'absolute';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.borderRadius = '50%';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'rippleEffect 0.6s ease-out';

        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
}

// ========== FORM ANIMATIONS ==========
class FormAnimations {
    constructor() {
        this.setupFormFieldAnimations();
        this.setupSelectAnimations();
    }

    setupFormFieldAnimations() {
        document.querySelectorAll('input, textarea, select').forEach(field => {
            field.addEventListener('focus', (e) => {
                e.target.parentElement.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
            });

            field.addEventListener('blur', (e) => {
                e.target.parentElement.style.boxShadow = 'none';
            });

            field.addEventListener('input', (e) => {
                if (e.target.value) {
                    e.target.parentElement.classList.add('has-value');
                } else {
                    e.target.parentElement.classList.remove('has-value');
                }
            });
        });
    }

    setupSelectAnimations() {
        document.querySelectorAll('select').forEach(select => {
            select.addEventListener('change', () => {
                if (select.value) {
                    select.parentElement.classList.add('has-value');
                } else {
                    select.parentElement.classList.remove('has-value');
                }
            });
        });
    }
}

// ========== MODAL ANIMATIONS ENHANCED ==========
class ModalAnimations {
    constructor() {
        this.setupModalAnimations();
    }

    setupModalAnimations() {
        // Add animation to modal on open
        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('[onclick^="open"]');
            if (trigger) {
                setTimeout(() => {
                    this.enhanceModalAnimation();
                }, 50);
            }
        });
    }

    enhanceModalAnimation() {
        document.querySelectorAll('.premium-modal.active').forEach(modal => {
            const content = modal.querySelector('.modal-content-premium');
            if (content) {
                content.style.animation = 'slideInUp 300ms ease 100ms backwards';
            }
        });
    }
}

// ========== NOTIFICATION SYSTEM ==========
class NotificationSystem {
    constructor() {
        this.queue = [];
        this.isShowing = false;
    }

    show(message, type = 'info', duration = 3000) {
        const notification = {
            message,
            type,
            duration
        };

        this.queue.push(notification);

        if (!this.isShowing) {
            this.processQueue();
        }
    }

    processQueue() {
        if (this.queue.length === 0) {
            this.isShowing = false;
            return;
        }

        this.isShowing = true;
        const notification = this.queue.shift();

        const element = this.createNotificationElement(notification);
        document.body.appendChild(element);

        setTimeout(() => {
            element.style.animation = 'slideInDown 300ms ease reverse';
            setTimeout(() => {
                element.remove();
                this.processQueue();
            }, 300);
        }, notification.duration);
    }

    createNotificationElement(notification) {
        const el = document.createElement('div');
        const colors = {
            'success': { bg: '#10b981', icon: '✓' },
            'error': { bg: '#ef4444', icon: '✕' },
            'warning': { bg: '#f59e0b', icon: '⚠' },
            'info': { bg: '#3b82f6', icon: 'ℹ' }
        };

        const config = colors[notification.type] || colors['info'];

        el.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${config.bg};
            color: white;
            border-radius: 0.5rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 9999;
            animation: slideInDown 300ms ease;
            display: flex;
            align-items: center;
            gap: 1rem;
            max-width: 350px;
        `;

        el.innerHTML = `
            <span style="font-size: 1.25rem;">${config.icon}</span>
            <span>${notification.message}</span>
        `;

        return el;
    }
}

// ========== PAGE SCROLL TRACKER ==========
class ScrollTracker {
    constructor() {
        this.setupScrollTracking();
    }

    setupScrollTracking() {
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.premium-navbar');
            if (navbar) {
                if (window.scrollY > 50) {
                    navbar.style.background = 'rgba(255, 255, 255, 0.95)';
                    navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                } else {
                    navbar.style.background = 'rgba(255, 255, 255, 0.7)';
                    navbar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
                }
            }

            // Update active nav item based on scroll position
            this.updateActiveNav();
        }, { passive: true });
    }

    updateActiveNav() {
        // Implementation for updating active nav based on scroll
        // This would require section IDs that match nav links
    }
}

// ========== PERFORMANCE OPTIMIZATION ==========
class PerformanceOptimizer {
    constructor() {
        this.optimizeImages();
        this.lazyLoadContent();
    }

    optimizeImages() {
        // Optimize image loading with lazy loading
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.classList.add('loaded');
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    lazyLoadContent() {
        // Defer non-critical content loading
        window.addEventListener('load', () => {
            document.querySelectorAll('[data-lazy]').forEach(element => {
                element.dataset.lazy = 'loaded';
            });
        });
    }
}

// ========== UTILITY FUNCTIONS ==========
const Utilities = {
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle: function(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    smoothScroll: function(target, duration = 1000) {
        const element = typeof target === 'string' ? document.querySelector(target) : target;
        if (!element) return;

        const start = window.pageYOffset;
        const rect = element.getBoundingClientRect();
        const end = start + rect.top;
        const distance = end - start;
        let startTime;

        const easeInOutQuad = (t) => {
            return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        };

        const scroll = (currentTime) => {
            startTime = startTime || currentTime;
            const elapsed = currentTime - startTime;
            const run = easeInOutQuad(Math.min(elapsed / duration, 1));

            window.scrollTo(0, start + distance * run);

            if (elapsed < duration) {
                requestAnimationFrame(scroll);
            }
        };

        requestAnimationFrame(scroll);
    },

    addClass: function(selector, className) {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add(className);
        });
    },

    removeClass: function(selector, className) {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.remove(className);
        });
    }
};

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Interactions.js initializing...');

    // Initialize all systems
    const statsCounter = new StatsCounter();
    const scrollAnimations = new ScrollAnimations();
    const parallaxEffect = new ParallaxEffect();
    const floatingShapes = new FloatingShapes();
    const buttonEffects = new ButtonEffects();
    const formAnimations = new FormAnimations();
    const modalAnimations = new ModalAnimations();
    const notificationSystem = new NotificationSystem();
    const scrollTracker = new ScrollTracker();
    const performanceOptimizer = new PerformanceOptimizer();

    // Expose notification system globally
    window.notify = (message, type = 'info') => {
        notificationSystem.show(message, type);
    };

    // Expose utilities globally
    window.Utilities = Utilities;

    console.log('✅ All interaction systems loaded successfully');

    // Log initialization complete
    console.log('✨ Premium Teachers Rating System Ready!');
});

// ========== CSS ANIMATIONS (for JS-created elements) ==========
const interactionStyles = document.createElement('style');
interactionStyles.textContent = `
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    input.has-value,
    textarea.has-value,
    select.has-value {
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.01), rgba(6, 182, 212, 0.01));
    }
`;
document.head.appendChild(interactionStyles);
