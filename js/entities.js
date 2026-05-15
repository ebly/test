class Player {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = 8;
        this.targetX = x;
        this.targetY = y;
        this.fireRate = 150;
        this.lastFire = 0;
        this.isDragging = false;
        this.invincible = false;
        this.invincibleTime = 0;
    }
    
    update(deltaTime) {
        this.x = Utils.lerp(this.x, this.targetX, 0.15);
        this.y = Utils.lerp(this.y, this.targetY, 0.15);
        
        if (this.invincible) {
            this.invincibleTime -= deltaTime;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }
    }
    
    draw(ctx) {
        ctx.save();
        
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        this.drawPlane(ctx);
        this.drawGlow(ctx);
        
        ctx.restore();
    }
    
    drawPlane(ctx) {
        const x = this.x;
        const y = this.y;
        const w = this.width;
        const h = this.height;
        
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.moveTo(x, y - h / 2);
        ctx.lineTo(x - w / 2, y + h / 2);
        ctx.lineTo(x - w / 4, y + h / 4);
        ctx.lineTo(x + w / 4, y + h / 4);
        ctx.lineTo(x + w / 2, y + h / 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#0088ff';
        ctx.beginPath();
        ctx.moveTo(x, y - h / 3);
        ctx.lineTo(x - w / 4, y + h / 4);
        ctx.lineTo(x + w / 4, y + h / 4);
        ctx.closePath();
        ctx.fill();
        
        const flameHeight = h * 0.4 + Math.random() * h * 0.2;
        ctx.fillStyle = '#ff0066';
        ctx.beginPath();
        ctx.moveTo(x - w / 6, y + h / 4);
        ctx.lineTo(x, y + h / 4 + flameHeight);
        ctx.lineTo(x + w / 6, y + h / 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(x - w / 10, y + h / 4);
        ctx.lineTo(x, y + h / 4 + flameHeight * 0.6);
        ctx.lineTo(x + w / 10, y + h / 4);
        ctx.closePath();
        ctx.fill();
    }
    
    drawGlow(ctx) {
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 20;
        ctx.fillStyle = 'rgba(0, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }
    
    canFire(currentTime) {
        return currentTime - this.lastFire >= this.fireRate;
    }
    
    fire(currentTime) {
        this.lastFire = currentTime;
    }
    
    setInvincible(duration) {
        this.invincible = true;
        this.invincibleTime = duration;
    }
    
    getBounds() {
        return {
            x: this.x - this.width * 0.3,
            y: this.y - this.height * 0.3,
            width: this.width * 0.6,
            height: this.height * 0.6
        };
    }
}

class Enemy {
    constructor(x, y, type = 0) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.setupType();
        this.active = true;
    }
    
    setupType() {
        switch (this.type) {
            case 0:
                this.width = 40;
                this.height = 40;
                this.speed = 3;
                this.health = 1;
                this.points = 10;
                this.color = '#ff0066';
                break;
            case 1:
                this.width = 50;
                this.height = 50;
                this.speed = 2;
                this.health = 2;
                this.points = 25;
                this.color = '#ff6600';
                break;
            case 2:
                this.width = 60;
                this.height = 60;
                this.speed = 1.5;
                this.health = 3;
                this.points = 50;
                this.color = '#ff00ff';
                break;
        }
    }
    
    update() {
        this.y += this.speed;
    }
    
    draw(ctx) {
        ctx.save();
        this.drawEnemy(ctx);
        ctx.restore();
    }
    
    drawEnemy(ctx) {
        const x = this.x;
        const y = this.y;
        const w = this.width;
        const h = this.height;
        
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(x, y + h / 2);
        ctx.lineTo(x - w / 2, y - h / 2);
        ctx.lineTo(x - w / 4, y - h / 4);
        ctx.lineTo(x + w / 4, y - h / 4);
        ctx.lineTo(x + w / 2, y - h / 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(x - w / 5, y, w / 8, 0, Math.PI * 2);
        ctx.arc(x + w / 5, y, w / 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    hit() {
        this.health--;
        if (this.health <= 0) {
            this.active = false;
        }
    }
    
    getBounds() {
        return {
            x: this.x - this.width * 0.4,
            y: this.y - this.height * 0.4,
            width: this.width * 0.8,
            height: this.height * 0.8
        };
    }
}

class Bullet {
    constructor(x, y, isPlayerBullet = true) {
        this.x = x;
        this.y = y;
        this.isPlayerBullet = isPlayerBullet;
        this.active = true;
        this.speed = isPlayerBullet ? -12 : 6;
        this.width = 6;
        this.height = 20;
    }
    
    update() {
        this.y += this.speed;
    }
    
    draw(ctx) {
        ctx.save();
        
        if (this.isPlayerBullet) {
            ctx.shadowColor = '#00ffff';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#00ffff';
        } else {
            ctx.shadowColor = '#ff0066';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#ff0066';
        }
        
        ctx.beginPath();
        ctx.roundRect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height,
            3
        );
        ctx.fill();
        
        ctx.shadowBlur = 0;
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }
}
