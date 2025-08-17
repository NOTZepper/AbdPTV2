/**
 * Personal Trainer Website Interactive Features
 * Includes grid warp effect, smooth animations, and accessibility enhancements
 */

class InteractiveGrid {
    constructor() {
        this.canvas = document.getElementById('grid-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 40;
        this.mouseX = 0;
        this.mouseY = 0;
        this.warpRadius = 160;
        this.isAnimating = false;
        this.touchDevice = 'ontouchstart' in window;
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        // Grid points array for performance
        this.gridPoints = [];
        this.originalPoints = [];
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.generateGrid();
        this.bindEvents();
        this.animate();
    }
    
    setupCanvas() {
        const resizeCanvas = () => {
            const dpr = window.devicePixelRatio || 1;
            const rect = this.canvas.getBoundingClientRect();
            
            this.canvas.width = rect.width * dpr;
            this.canvas.height = rect.height * dpr;
            this.canvas.style.width = rect.width + 'px';
            this.canvas.style.height = rect.height + 'px';
            
            this.ctx.scale(dpr, dpr);
            this.generateGrid();
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    generateGrid() {
        this.gridPoints = [];
        this.originalPoints = [];
        
        const cols = Math.ceil(window.innerWidth / this.gridSize) + 2;
        const rows = Math.ceil(window.innerHeight / this.gridSize) + 2;
        
        for (let row = 0; row <= rows; row++) {
            for (let col = 0; col <= cols; col++) {
                const x = col * this.gridSize;
                const y = row * this.gridSize;
                
                this.gridPoints.push({ x, y, originalX: x, originalY: y });
                this.originalPoints.push({ x, y });
            }
        }
    }
    
    bindEvents() {
        if (this.touchDevice || this.reducedMotion) {
            return; // Skip mouse events for touch devices or reduced motion preference
        }
        
        let mouseTimeout;
        
        const handleMouseMove = (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            this.isAnimating = true;
            
            clearTimeout(mouseTimeout);
            mouseTimeout = setTimeout(() => {
                this.returnToNormal();
            }, 400);
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        
        // Handle mouse leave to return grid to normal
        document.addEventListener('mouseleave', () => {
            this.returnToNormal();
        });
    }
    
    returnToNormal() {
        this.isAnimating = false;
        
        // Smooth return to original positions
        const animateReturn = () => {
            let allReturned = true;
            
            this.gridPoints.forEach((point, index) => {
                const original = this.originalPoints[index];
                const dx = original.x - point.x;
                const dy = original.y - point.y;
                
                if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
                    point.x += dx * 0.1;
                    point.y += dy * 0.1;
                    allReturned = false;
                } else {
                    point.x = original.x;
                    point.y = original.y;
                }
            });
            
            if (!allReturned) {
                requestAnimationFrame(animateReturn);
            }
        };
        
        animateReturn();
    }
    
    warpGrid() {
        if (this.reducedMotion || this.touchDevice) return;
        
        this.gridPoints.forEach((point, index) => {
            const original = this.originalPoints[index];
            const dx = this.mouseX - original.x;
            const dy = this.mouseY - original.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.warpRadius) {
                const force = (this.warpRadius - distance) / this.warpRadius;
                const warpStrength = force * force * 25; // Quadratic falloff
                
                const angle = Math.atan2(dy, dx);
                point.x = original.x + Math.cos(angle) * warpStrength;
                point.y = original.y + Math.sin(angle) * warpStrength;
            } else {
                // Smoothly return distant points to original position
                point.x += (original.x - point.x) * 0.1;
                point.y += (original.y - point.y) * 0.1;
            }
        });
    }
    
    drawGrid() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Base grid color
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        const cols = Math.ceil(window.innerWidth / this.gridSize) + 2;
        const rows = Math.ceil(window.innerHeight / this.gridSize) + 2;
        
        // Draw horizontal lines
        for (let row = 0; row <= rows; row++) {
            this.ctx.beginPath();
            for (let col = 0; col <= cols; col++) {
                const pointIndex = row * (cols + 1) + col;
                const point = this.gridPoints[pointIndex];
                
                if (!point) continue;
                
                if (col === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            }
            this.ctx.stroke();
        }
        
        // Draw vertical lines
        for (let col = 0; col <= cols; col++) {
            this.ctx.beginPath();
            for (let row = 0; row <= rows; row++) {
                const pointIndex = row * (cols + 1) + col;
                const point = this.gridPoints[pointIndex];
                
                if (!point) continue;
                
                if (row === 0) {
                    this.ctx.moveTo(point.x, point.y);
                } else {
                    this.ctx.lineTo(point.x, point.y);
                }
            }
            this.ctx.stroke();
        }
        
        // Draw cursor glow effect
        if (this.isAnimating && !this.touchDevice && !this.reducedMotion) {
            // Enhanced multi-layer glow for better low-brightness visibility
            
            // Outer glow layer - larger, softer
            const outerGradient = this.ctx.createRadialGradient(
                this.mouseX, this.mouseY, 0,
                this.mouseX, this.mouseY, this.warpRadius * 1.2
            );
            outerGradient.addColorStop(0, 'rgba(102, 204, 102, 0.35)');
            outerGradient.addColorStop(0.3, 'rgba(11, 102, 35, 0.25)');
            outerGradient.addColorStop(0.7, 'rgba(11, 102, 35, 0.15)');
            outerGradient.addColorStop(1, 'rgba(11, 102, 35, 0)');
            
            this.ctx.fillStyle = outerGradient;
            this.ctx.beginPath();
            this.ctx.arc(this.mouseX, this.mouseY, this.warpRadius * 1.2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Inner glow layer - brighter, more focused
            const innerGradient = this.ctx.createRadialGradient(
                this.mouseX, this.mouseY, 0,
                this.mouseX, this.mouseY, this.warpRadius * 0.6
            );
            innerGradient.addColorStop(0, 'rgba(102, 204, 102, 0.5)');
            innerGradient.addColorStop(0.4, 'rgba(66, 153, 66, 0.35)');
            innerGradient.addColorStop(0.8, 'rgba(11, 102, 35, 0.2)');
            innerGradient.addColorStop(1, 'rgba(11, 102, 35, 0)');
            
            this.ctx.fillStyle = innerGradient;
            this.ctx.beginPath();
            this.ctx.arc(this.mouseX, this.mouseY, this.warpRadius * 0.6, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Core highlight - highest contrast center point
            const coreGradient = this.ctx.createRadialGradient(
                this.mouseX, this.mouseY, 0,
                this.mouseX, this.mouseY, 30
            );
            coreGradient.addColorStop(0, 'rgba(153, 255, 153, 0.8)');
            coreGradient.addColorStop(0.5, 'rgba(102, 204, 102, 0.4)');
            coreGradient.addColorStop(1, 'rgba(102, 204, 102, 0)');
            
            this.ctx.fillStyle = coreGradient;
            this.ctx.beginPath();
            this.ctx.arc(this.mouseX, this.mouseY, 30, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    animate() {
        if (this.isAnimating) {
            this.warpGrid();
        }
        
        this.drawGrid();
        requestAnimationFrame(() => this.animate());
    }
}

class SmoothScrollHandler {
    constructor() {
        this.init();
    }
    
    init() {
        // Enhanced smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

class AccessibilityEnhancer {
    constructor() {
        this.init();
    }
    
    init() {
        this.enhanceKeyboardNavigation();
        this.addSkipLink();
        this.improveScreenReaderExperience();
    }
    
    enhanceKeyboardNavigation() {
        // Add visible focus indicators for keyboard users
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });
        
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });
    }
    
    addSkipLink() {
        // Skip link removed as requested
    }
    
    improveScreenReaderExperience() {
        // Add live region for dynamic content updates
        const liveRegion = document.createElement('div');
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        liveRegion.style.cssText = `
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            border: 0;
        `;
        document.body.appendChild(liveRegion);
        
        window.announceToScreenReader = (message) => {
            liveRegion.textContent = message;
        };
    }
}

class VideoOptimizer {
    constructor() {
        // Video functionality removed - now using static image
        this.init();
    }
    
    init() {
        // No video optimization needed for static image
    }
    
    setupIntersectionObserver() {
        // Not needed for static image
    }
    
    loadVideo() {
        // Not needed for static image
    }
    
    optimizePlayback() {
        // Not needed for static image
    }
}

class ButtonEffects {
    constructor() {
        this.init();
    }
    
    init() {
        this.addRippleEffect();
        this.enhanceInteractions();
    }
    
    addRippleEffect() {
        document.querySelectorAll('.cta-button, .select-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                const rect = button.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 600ms ease-out;
                    pointer-events: none;
                `;
                
                button.style.position = 'relative';
                button.style.overflow = 'hidden';
                button.appendChild(ripple);
                
                // Remove ripple after animation
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
        });
        
        // Add ripple animation CSS
        if (!document.querySelector('#ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    enhanceInteractions() {
        // Add click feedback for all interactive elements
        document.querySelectorAll('button, .pricing-card, .testimonial-card, .social-link').forEach(element => {
            element.addEventListener('click', () => {
                if (window.announceToScreenReader) {
                    const text = element.textContent || element.getAttribute('aria-label') || 'Button activated';
                    window.announceToScreenReader(`${text} activated`);
                }
            });
        });
    }
}

// Initialize all components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all interactive components
    new InteractiveGrid();
    new SmoothScrollHandler();
    new AccessibilityEnhancer();
    new VideoOptimizer();
    new ButtonEffects();
    
    // Add loading animation
    document.body.classList.add('loaded');
    
    // Performance monitoring
    if ('PerformanceObserver' in window) {
        const observer = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                if (entry.name === 'largest-contentful-paint') {
                    console.log('LCP:', entry.startTime);
                }
            }
        });
        
        observer.observe({entryTypes: ['largest-contentful-paint']});
    }
});

// Handle reduced motion preferences
const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
mediaQuery.addListener((e) => {
    if (e.matches) {
        document.body.classList.add('reduced-motion');
    } else {
        document.body.classList.remove('reduced-motion');
    }
});

// Initial check
if (mediaQuery.matches) {
    document.body.classList.add('reduced-motion');
}