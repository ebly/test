class Particle {
    constructor(x, y, color, velocityX, velocityY, life, size) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.life = life;
        this.maxLife = life;
        this.size = size;
        this.active = true;
    }
    
    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.life--;
        
        if (this.life <= 0) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }
    
    createExplosion(x, y, color, count = 20) {
        const colors = [color, '#ffffff', '#ffd700'];
        
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i + Utils.random(0, 0.5);
            const speed = Utils.random(2, 8);
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed;
            const life = Utils.randomInt(30, 60);
            const size = Utils.random(3, 8);
            const particleColor = colors[Utils.randomInt(0, colors.length - 1)];
            
            this.particles.push(new Particle(x, y, particleColor, velocityX, velocityY, life, size));
        }
    }
    
    createTrail(x, y, color) {
        const velocityX = Utils.random(-1, 1);
        const velocityY = Utils.random(0.5, 2);
        const life = Utils.randomInt(20, 40);
        const size = Utils.random(2, 4);
        
        this.particles.push(new Particle(x, y, color, velocityX, velocityY, life, size));
    }
    
    update() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.active;
        });
    }
    
    draw(ctx) {
        this.particles.forEach(particle => particle.draw(ctx));
    }
    
    clear() {
        this.particles = [];
    }
}

class Star {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.reset();
    }
    
    reset() {
        this.x = Utils.random(0, this.width);
        this.y = Utils.random(-this.height, 0);
        this.size = Utils.random(1, 3);
        this.speed = Utils.random(1, 4);
        this.brightness = Utils.random(0.3, 1);
    }
    
    update() {
        this.y += this.speed;
        if (this.y > this.height) {
            this.reset();
        }
    }
    
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.brightness;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class StarField {
    constructor(width, height, count = 100) {
        this.stars = [];
        this.width = width;
        this.height = height;
        
        for (let i = 0; i < count; i++) {
            const star = new Star(width, height);
            star.y = Utils.random(0, height);
            this.stars.push(star);
        }
    }
    
    update() {
        this.stars.forEach(star => star.update());
    }
    
    draw(ctx) {
        this.stars.forEach(star => star.draw(ctx));
    }
    
    resize(width, height) {
        this.width = width;
        this.height = height;
        this.stars.forEach(star => {
            star.width = width;
            star.height = height;
        });
    }
}
