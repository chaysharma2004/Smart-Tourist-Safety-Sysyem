// Smart Tourist Safety Monitoring & Incident Response System
// JavaScript functionality for interactive features

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initScrollAnimations();
    initMonitoringDashboard();
    initMapControls();
    initContactForm();
    initEmergencySystem();
    initRealTimeUpdates();
    initDigitalID();
    initGeoFencing();
});

// Navigation functionality
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Scroll animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.feature-card, .incident-card, .stat-card, .activity-item').forEach(el => {
        el.classList.add('scroll-animate');
        observer.observe(el);
    });
}

// Monitoring Dashboard functionality
function initMonitoringDashboard() {
    // Animate counter numbers
    animateCounters();
    
    // Initialize map points with tooltips
    initMapTooltips();
    
    // Start real-time updates
    startRealTimeUpdates();
}

function animateCounters() {
    const counters = [
        { id: 'active-tourists', target: 2847, duration: 2000 },
        { id: 'monitored-zones', target: 156, duration: 1500 },
        { id: 'safety-score', target: 98.7, duration: 2500, suffix: '%' },
        { id: 'response-time', target: 1.2, duration: 1000, suffix: 's' }
    ];
    
    counters.forEach(counter => {
        const element = document.getElementById(counter.id);
        if (element) {
            animateCounter(element, counter.target, counter.duration, counter.suffix);
        }
    });
}

function animateCounter(element, target, duration, suffix = '') {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target + suffix;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + suffix;
        }
    }, 16);
}

// Map controls and tooltips
function initMapControls() {
    const mapButtons = document.querySelectorAll('.map-btn');
    const mapPoints = document.querySelectorAll('.map-point');
    
    mapButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            mapButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const zone = this.dataset.zone;
            filterMapPoints(zone);
        });
    });
}

function filterMapPoints(zone) {
    const mapPoints = document.querySelectorAll('.map-point');
    
    mapPoints.forEach(point => {
        if (zone === 'all') {
            point.style.display = 'block';
        } else if (zone === 'high-risk') {
            point.style.display = point.classList.contains('warning') ? 'block' : 'none';
        } else if (zone === 'safe') {
            point.style.display = point.classList.contains('safe') ? 'block' : 'none';
        }
    });
}

function initMapTooltips() {
    const mapPoints = document.querySelectorAll('.map-point');
    
    mapPoints.forEach(point => {
        point.addEventListener('mouseenter', function() {
            showTooltip(this, this.dataset.info);
        });
        
        point.addEventListener('mouseleave', function() {
            hideTooltip();
        });
    });
}

function showTooltip(element, text) {
    const tooltip = document.createElement('div');
    tooltip.className = 'map-tooltip';
    tooltip.textContent = text;
    tooltip.style.cssText = `
        position: absolute;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 8px 12px;
        border-radius: 6px;
        font-size: 12px;
        z-index: 1000;
        pointer-events: none;
        white-space: nowrap;
    `;
    
    document.body.appendChild(tooltip);
    
    const rect = element.getBoundingClientRect();
    tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
    tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
}

function hideTooltip() {
    const tooltip = document.querySelector('.map-tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Real-time updates simulation
function initRealTimeUpdates() {
    // Update activity feed every 10 seconds
    setInterval(updateActivityFeed, 10000);
    
    // Update statistics every 30 seconds
    setInterval(updateStatistics, 30000);
}

function updateActivityFeed() {
    const activities = [
        {
            icon: 'check',
            type: 'safe',
            text: 'Tourist Check-in: Maria S. safely arrived in Barcelona, Spain',
            time: '1 minute ago'
        },
        {
            icon: 'shield-alt',
            type: 'safe',
            text: 'Safety Verification: Digital ID verified for 2,156 tourists in Tokyo',
            time: '3 minutes ago'
        },
        {
            icon: 'exclamation-triangle',
            type: 'warning',
            text: 'Geo-fence Alert: Tourist Alex K. approaching restricted area in Dubai',
            time: '6 minutes ago'
        },
        {
            icon: 'info-circle',
            type: 'info',
            text: 'System Update: AI monitoring algorithms updated successfully',
            time: '12 minutes ago'
        },
        {
            icon: 'check',
            type: 'safe',
            text: 'Emergency Response: Incident resolved in Paris within 2.3 seconds',
            time: '18 minutes ago'
        }
    ];
    
    const randomActivity = activities[Math.floor(Math.random() * activities.length)];
    addActivityItem(randomActivity);
}

function addActivityItem(activity) {
    const activityFeed = document.querySelector('.activity-feed');
    if (!activityFeed) return;
    
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item scroll-animate';
    activityItem.innerHTML = `
        <div class="activity-icon ${activity.type}">
            <i class="fas fa-${activity.icon}"></i>
        </div>
        <div class="activity-content">
            <p><strong>${activity.text.split(':')[0]}:</strong> ${activity.text.split(':').slice(1).join(':').trim()}</p>
            <span class="activity-time">${activity.time}</span>
        </div>
    `;
    
    // Add to top of feed
    activityFeed.insertBefore(activityItem, activityFeed.firstChild);
    
    // Remove oldest item if more than 5
    const items = activityFeed.querySelectorAll('.activity-item');
    if (items.length > 5) {
        items[items.length - 1].remove();
    }
    
    // Trigger animation
    setTimeout(() => {
        activityItem.classList.add('animate');
    }, 100);
}

function updateStatistics() {
    // Simulate real-time updates to statistics
    const activeTourists = document.getElementById('active-tourists');
    const safetyScore = document.getElementById('safety-score');
    const responseTime = document.getElementById('response-time');
    
    if (activeTourists) {
        const current = parseInt(activeTourists.textContent.replace(',', ''));
        const change = Math.floor(Math.random() * 20) - 10; // -10 to +10
        const newValue = Math.max(0, current + change);
        activeTourists.textContent = newValue.toLocaleString();
    }
    
    if (safetyScore) {
        const current = parseFloat(safetyScore.textContent);
        const change = (Math.random() - 0.5) * 0.2; // -0.1 to +0.1
        const newValue = Math.max(95, Math.min(100, current + change));
        safetyScore.textContent = newValue.toFixed(1) + '%';
    }
    
    if (responseTime) {
        const current = parseFloat(responseTime.textContent);
        const change = (Math.random() - 0.5) * 0.4; // -0.2 to +0.2
        const newValue = Math.max(0.5, Math.min(3.0, current + change));
        responseTime.textContent = newValue.toFixed(1) + 's';
    }
}

// Contact form functionality
function initContactForm() {
    const form = document.getElementById('contactForm');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmission(this);
        });
    }
}

function handleFormSubmission(form) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    
    // Simulate form submission
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitButton.disabled = true;
    
    setTimeout(() => {
        // Simulate successful submission
        showNotification('Message sent successfully! We\'ll get back to you within 1 hour.', 'success');
        form.reset();
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }, 2000);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Emergency system functionality
function initEmergencySystem() {
    const emergencyButton = document.querySelector('.emergency-button');
    
    if (emergencyButton) {
        emergencyButton.addEventListener('click', triggerEmergency);
    }
}

function triggerEmergency() {
    // Show emergency confirmation
    if (confirm('Are you sure you want to trigger an emergency alert? This will immediately notify local authorities.')) {
        showEmergencyAlert();
    }
}

function showEmergencyAlert() {
    // Create emergency overlay
    const overlay = document.createElement('div');
    overlay.className = 'emergency-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(239, 68, 68, 0.95);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        animation: emergencyPulse 0.5s ease-in-out infinite;
    `;
    
    overlay.innerHTML = `
        <div style="text-align: center; color: white; max-width: 500px; padding: 40px;">
            <i class="fas fa-exclamation-triangle" style="font-size: 4rem; margin-bottom: 20px; animation: bounce 1s infinite;"></i>
            <h2 style="font-size: 2.5rem; margin-bottom: 20px;">EMERGENCY ALERT TRIGGERED</h2>
            <p style="font-size: 1.2rem; margin-bottom: 30px;">Local authorities have been notified. Help is on the way!</p>
            <div style="background: rgba(255, 255, 255, 0.2); padding: 20px; border-radius: 15px; margin-bottom: 30px;">
                <p><strong>Your Location:</strong> GPS coordinates transmitted</p>
                <p><strong>Response Time:</strong> 1.2 seconds</p>
                <p><strong>ETA:</strong> 3-5 minutes</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: white;
                color: #ef4444;
                border: none;
                padding: 15px 30px;
                border-radius: 25px;
                font-size: 1.1rem;
                font-weight: 600;
                cursor: pointer;
            ">Cancel Alert</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (overlay.parentElement) {
            overlay.remove();
        }
    }, 10000);
}

// Digital ID functionality
function initDigitalID() {
    // Simulate QR code scanning
    const qrCode = document.querySelector('.qr-code');
    if (qrCode) {
        qrCode.addEventListener('click', function() {
            simulateQRScan();
        });
    }
    
    // Add hover effects to ID card
    const idCard = document.querySelector('.id-card');
    if (idCard) {
        idCard.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05) rotateY(5deg)';
        });
        
        idCard.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotateY(0deg)';
        });
    }
}

function simulateQRScan() {
    showNotification('QR Code scanned successfully! Identity verified.', 'success');
    
    // Add scanning animation
    const qrCode = document.querySelector('.qr-code');
    qrCode.style.animation = 'scanPulse 1s ease-in-out';
    
    setTimeout(() => {
        qrCode.style.animation = '';
    }, 1000);
}

// Geo-fencing functionality
function initGeoFencing() {
    // Simulate geo-fence alerts
    setInterval(simulateGeoFenceAlert, 15000);
}

function simulateGeoFenceAlert() {
    const alerts = [
        'Tourist approaching restricted area in Zone A',
        'Unauthorized entry detected in high-security zone',
        'Tourist has left designated safe zone',
        'Geo-fence boundary crossed in tourist area'
    ];
    
    const randomAlert = alerts[Math.floor(Math.random() * alerts.length)];
    
    // Only show alert 30% of the time
    if (Math.random() < 0.3) {
        showGeoFenceAlert(randomAlert);
    }
}

function showGeoFenceAlert(message) {
    const alert = document.createElement('div');
    alert.className = 'geo-fence-alert';
    alert.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        color: white;
        padding: 20px;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(245, 158, 11, 0.3);
        z-index: 9999;
        max-width: 350px;
        animation: slideInRight 0.3s ease-out;
        border-left: 5px solid #d97706;
    `;
    
    alert.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
            <i class="fas fa-map-marked-alt" style="font-size: 1.5rem;"></i>
            <div>
                <h4 style="margin: 0 0 5px 0; font-size: 1.1rem;">Geo-fence Alert</h4>
                <p style="margin: 0; font-size: 0.9rem;">${message}</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// Utility functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes bounce {
        0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
        }
        40% {
            transform: translateY(-10px);
        }
        60% {
            transform: translateY(-5px);
        }
    }
    
    @keyframes scanPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); background: #10b981; }
        100% { transform: scale(1); }
    }
    
    .emergency-overlay {
        backdrop-filter: blur(5px);
    }
    
    .notification {
        font-family: 'Inter', sans-serif;
    }
    
    .geo-fence-alert {
        font-family: 'Inter', sans-serif;
    }
`;
document.head.appendChild(style);

// Initialize real-time updates
function startRealTimeUpdates() {
    // Update map points with random movement
    setInterval(updateMapPoints, 5000);
}

function updateMapPoints() {
    const mapPoints = document.querySelectorAll('.map-point');
    
    mapPoints.forEach(point => {
        // Randomly change status
        if (Math.random() < 0.1) { // 10% chance
            const isWarning = point.classList.contains('warning');
            point.classList.toggle('warning');
            point.classList.toggle('safe');
            
            // Update color
            if (isWarning) {
                point.style.background = '#10b981';
                point.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.5)';
            } else {
                point.style.background = '#f59e0b';
                point.style.boxShadow = '0 0 20px rgba(245, 158, 11, 0.5)';
            }
        }
    });
}

// Performance monitoring
function initPerformanceMonitoring() {
    // Monitor page load time
    window.addEventListener('load', function() {
        const loadTime = performance.now();
        console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        
        // Send performance data to analytics (simulated)
        if (loadTime < 2000) {
            console.log('Excellent performance!');
        } else if (loadTime < 4000) {
            console.log('Good performance');
        } else {
            console.log('Performance could be improved');
        }
    });
}

// Initialize performance monitoring
initPerformanceMonitoring();

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    // In a real application, you would send this to an error tracking service
});

// Service Worker registration for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            })
            .catch(function(err) {
                console.log('ServiceWorker registration failed');
            });
    });
}

