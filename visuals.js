/**
 * DeeplySky Music Academy - Canvas Visuals
 * An interactive, highly aesthetic music spectrum & floating particle visualizer.
 * Adapts to Blue-Sky, RedGold, and AI Mode themes.
 */

class InteractiveSpectrum {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.particles = [];
    this.waves = [];
    this.mouse = { x: null, y: null, radius: 150 };
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });
    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  init() {
    this.resize();
    
    // Create particles
    this.particles = [];
    const particleCount = Math.min(60, Math.floor((this.canvas.width * this.canvas.height) / 15000));
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.4,
        color: Math.random() > 0.4 ? 'hsla(195, 100%, 60%, 0.4)' : 'hsla(38, 100%, 60%, 0.35)' // Blue-Sky and RedGold mix
      });
    }

    // Configure overlapping wave forms
    this.waves = [
      { amplitude: 35, frequency: 0.004, speed: 0.02, color: 'hsla(195, 100%, 50%, 0.08)', yOffset: 0.5 },
      { amplitude: 50, frequency: 0.003, speed: -0.015, color: 'hsla(38, 100%, 50%, 0.06)', yOffset: 0.52 },
      { amplitude: 20, frequency: 0.008, speed: 0.03, color: 'hsla(195, 100%, 65%, 0.05)', yOffset: 0.48 },
      { amplitude: 15, frequency: 0.012, speed: -0.025, color: 'hsla(15, 100%, 55%, 0.04)', yOffset: 0.53 }
    ];

    this.tick = 0;
  }

  resize() {
    const parent = this.canvas.parentElement;
    this.canvas.width = parent.clientWidth;
    this.canvas.height = parent.clientHeight || window.innerHeight;
  }

  drawWaves() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    this.waves.forEach((wave) => {
      ctx.beginPath();
      ctx.strokeStyle = wave.color;
      ctx.lineWidth = 2.5;
      
      // Shadow glow
      ctx.shadowBlur = 8;
      ctx.shadowColor = wave.color.replace('0.', '0.5');

      const centerY = h * wave.yOffset;
      
      for (let x = 0; x < w; x += 5) {
        // Morph wave with tick and position
        const angle = x * wave.frequency + this.tick * wave.speed;
        let y = centerY + Math.sin(angle) * wave.amplitude;
        
        // Push wave away slightly if mouse is close
        if (this.mouse.x !== null) {
          const dx = x - this.mouse.x;
          const dy = centerY - this.mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < this.mouse.radius) {
            const force = (this.mouse.radius - dist) / this.mouse.radius;
            y += Math.sin(x * 0.05) * 20 * force;
          }
        }
        
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset
    });
  }

  drawParticles() {
    const ctx = this.ctx;
    
    this.particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      
      // Update position
      p.x += p.speedX;
      p.y += p.speedY;
      
      // Bounce boundaries
      if (p.x < 0 || p.x > this.canvas.width) p.speedX *= -1;
      if (p.y < 0 || p.y > this.canvas.height) p.speedY *= -1;
      
      // Mouse interaction (pull/push)
      if (this.mouse.x !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.mouse.radius) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const maxDistance = this.mouse.radius;
          const force = (maxDistance - distance) / maxDistance;
          
          p.x += forceDirectionX * force * 1.5;
          p.y += forceDirectionY * force * 1.5;
        }
      }
    });
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.tick++;
    this.drawWaves();
    this.drawParticles();
    
    requestAnimationFrame(() => this.animate());
  }
}

// Initialize when page elements are mounted
window.initVisuals = function(canvasId) {
  new InteractiveSpectrum(canvasId);
};
