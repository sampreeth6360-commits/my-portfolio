/**
 * Sampreet I Sakri - Portfolio Interactive Logic
 * Author: Antigravity pair-programmer
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. CUSTOM CURSOR WITH ELASTIC DAMPING
  // ==========================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  
  let mouseX = 0, mouseY = 0;     // Current mouse coordinates
  let ringX = 0, ringY = 0;       // Current ring coordinates (interpolated)
  
  // Interpolation damping factor (lower = smoother/lagging, higher = faster)
  const damping = 0.15;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Instantly place the inner dot
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  // Smooth animation loop for the outer ring (Lerp)
  function animateRing() {
    ringX += (mouseX - ringX) * damping;
    ringY += (mouseY - ringY) * damping;
    
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover states for interactive elements
  const interactives = document.querySelectorAll('.cursor-interactive, a, button, input, textarea, .project-card, .glass-card');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
    });
  });

  // Hide cursor on scroll or when leaving window
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorRing.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '1';
    cursorRing.style.opacity = '1';
  });


  // ==========================================
  // 2. DYNAMIC INTERACTIVE CANVAS PARTICLES
  // ==========================================
  const canvas = document.getElementById('canvas-particles');
  const ctx = canvas.getContext('2d');
  
  let particlesArray = [];
  const numberOfParticles = 80;
  
  // Track mouse coordinates for canvas calculations
  let canvasMouse = {
    x: null,
    y: null,
    radius: 120 // Distance of mouse influence
  };

  window.addEventListener('mousemove', (e) => {
    canvasMouse.x = e.clientX;
    canvasMouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    canvasMouse.x = null;
    canvasMouse.y = null;
  });

  // Handle window resizing
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
  }
  window.addEventListener('resize', resizeCanvas);
  
  // Set initial size
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Particle Blueprint
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
      this.baseX = this.x;
      this.baseY = this.y;
    }
    
    // Draw single particle
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
    
    // Move particle and handle mouse repulsion
    update() {
      // Boundaries check
      if (this.x > canvas.width || this.x < 0) {
        this.directionX = -this.directionX;
      }
      if (this.y > canvas.height || this.y < 0) {
        this.directionY = -this.directionY;
      }
      
      // Basic drift
      this.x += this.directionX;
      this.y += this.directionY;
      
      // Mouse interaction (repulsion)
      if (canvasMouse.x != null && canvasMouse.y != null) {
        let dx = this.x - canvasMouse.x;
        let dy = this.y - canvasMouse.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < canvasMouse.radius) {
          let force = (canvasMouse.radius - distance) / canvasMouse.radius;
          let directionX = dx / distance;
          let directionY = dy / distance;
          
          this.x += directionX * force * 4;
          this.y += directionY * force * 4;
        }
      }
      
      this.draw();
    }
  }

  // Initialize Particle Array
  function initParticles() {
    particlesArray = [];
    const colorChoices = ['rgba(141, 67, 255, 0.45)', 'rgba(6, 214, 240, 0.45)', 'rgba(255, 255, 255, 0.2)'];
    
    for (let i = 0; i < numberOfParticles; i++) {
      let size = (Math.random() * 3) + 1;
      let x = (Math.random() * ((canvas.width - size * 2) - size * 2)) + size * 2;
      let y = (Math.random() * ((canvas.height - size * 2) - size * 2)) + size * 2;
      let directionX = (Math.random() * 0.4) - 0.2;
      let directionY = (Math.random() * 0.4) - 0.2;
      let color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
      
      particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
    }
  }

  // Draw lines connecting close particles
  function connectParticles() {
    let opacityValue = 1;
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 110) {
          opacityValue = 1 - (distance / 110);
          ctx.strokeStyle = `rgba(141, 67, 255, ${opacityValue * 0.13})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation Loop
  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
    }
    connectParticles();
    requestAnimationFrame(animateParticles);
  }

  // Click on Canvas spawns minor bursting particles
  window.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
      const colorChoices = ['rgba(141, 67, 255, 0.8)', 'rgba(6, 214, 240, 0.8)'];
      for (let i = 0; i < 8; i++) {
        let size = (Math.random() * 2) + 1.5;
        let directionX = (Math.random() * 2) - 1;
        let directionY = (Math.random() * 2) - 1;
        let color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
        particlesArray.push(new Particle(e.clientX, e.clientY, directionX, directionY, size, color));
        
        // Cap max particles to keep performance stable
        if (particlesArray.length > 120) {
          particlesArray.shift();
        }
      }
    }
  });

  // Start Particle Engine
  initParticles();
  animateParticles();


  // ==========================================
  // 3. AUTO-TYPING SUBTITLE SYSTEM
  // ==========================================
  const typedTextSpan = document.getElementById('typed-text');
  const textArray = [
    "1st Year Engineering Student",
    "Aspiring Software Engineer",
    "Tech Enthusiast & Innovator",
    "Fast Learner & Logical Thinker"
  ];
  
  const typingSpeed = 70;
  const erasingSpeed = 40;
  const newTextDelay = 2000; // Delay between strings
  
  let textArrayIndex = 0;
  let charIndex = 0;

  function type() {
    if (charIndex < textArray[textArrayIndex].length) {
      typedTextSpan.textContent += textArray[textArrayIndex].charAt(charIndex);
      charIndex++;
      setTimeout(type, typingSpeed);
    } else {
      setTimeout(erase, newTextDelay);
    }
  }

  function erase() {
    if (charIndex > 0) {
      typedTextSpan.textContent = textArray[textArrayIndex].substring(0, charIndex - 1);
      charIndex--;
      setTimeout(erase, erasingSpeed);
    } else {
      textArrayIndex = (textArrayIndex + 1) % textArray.length;
      setTimeout(type, typingSpeed + 500);
    }
  }

  // Trigger Typing on load
  if (textArray.length) setTimeout(type, 1000);


  // ==========================================
  // 4. SCROLL REVEALS & SKILL PROGRESS TRIGGER
  // ==========================================
  const sections = document.querySelectorAll('.reveal, .section-reveal');
  const skillBars = document.querySelectorAll('.skill-progress-bar');
  
  const observerOptions = {
    root: null,
    threshold: 0.15,
    rootMargin: "0px"
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        
        // If it's the skills section, animate progress bars
        if (entry.target.id === 'skills' || entry.target.classList.contains('skill-category')) {
          animateSkills();
        }
        
        // Stop observing once revealed to maintain performance
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  sections.forEach(sec => {
    revealObserver.observe(sec);
  });

  // Animate skill bars to their targeted width
  function animateSkills() {
    skillBars.forEach(bar => {
      const targetWidth = bar.getAttribute('data-width');
      bar.style.width = targetWidth;
    });
  }

  // Header Scroll Tint
  const header = document.getElementById('main-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });


  // ==========================================
  // 5. MOBILE MENU NAV TOGGLE
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    
    // Toggle burger/cross icon animation
    const icon = menuToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
      icon.classList.remove('fa-bars-staggered');
      icon.classList.add('fa-xmark');
    } else {
      icon.classList.remove('fa-xmark');
      icon.classList.add('fa-bars-staggered');
    }
  });

  // Close menu when links are clicked
  const navLinks = navMenu.querySelectorAll('a');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      const icon = menuToggle.querySelector('i');
      icon.classList.remove('fa-xmark');
      icon.classList.add('fa-bars-staggered');
    });
  });


  // ==========================================
  // 6. CONTACT FORM PREMIUM FEEDBACK SYSTEM
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const submitBtn = contactForm.querySelector('.submit-btn');

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const message = document.getElementById('form-message').value.trim();
    
    // Basic verification
    if (!name || !email || !message) {
      showFeedback('Please fill out all fields.', 'error');
      return;
    }
    
    // Disable inputs during visual "network transmission"
    submitBtn.disabled = true;
    submitBtn.innerHTML = `Sending Message <i class="fa-solid fa-circle-notch fa-spin" style="margin-left: 8px;"></i>`;
    
    // Simulate beautiful latency
    setTimeout(() => {
      showFeedback(`Thank you, ${name}! Your message has been sent successfully.`, 'success');
      
      // Clean form fields
      contactForm.reset();
      
      // Reset button
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Send Message <i class="fa-solid fa-paper-plane" style="margin-left: 8px;"></i>`;
      
      // Auto fade feedback after 6 seconds
      setTimeout(() => {
        formFeedback.style.display = 'none';
      }, 6000);
      
    }, 1800);
  });

  function showFeedback(text, type) {
    formFeedback.textContent = text;
    formFeedback.className = 'form-message'; // Clear types
    
    if (type === 'success') {
      formFeedback.classList.add('success');
    } else {
      formFeedback.classList.add('error');
    }
  }

});
