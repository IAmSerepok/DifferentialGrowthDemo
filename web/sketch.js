let app;

function setup() {
  // Создаем canvas по размеру окна с небольшими отступами
  createCanvas(95 * windowWidth / 100, 95 * windowHeight / 100);
  
  // Инициализируем приложение с текущими размерами окна
  app = new App(40, [width, height]); // Используем width и height вместо windowWidth/Height
  colorMode(HSB, 360, 100, 100); // Добавляем альфа-канал (1 в конце)
  background(0); // Черный фон
}

function draw() {
  if (app.frame_count < 650) {
    app.draw();
  } else {
    noLoop();
  }
}

class App {
  constructor(n_dots = 40, res = [800, 800]) {
    this.k = 20;
    this.insert_dist = 15;
    this.repulsor_dist = this.insert_dist * 4;
    this.res = res;
    this.frame_count = 0;
    
    let radius = 70;
    this.clump = [];
    for (let t = 0; t < TWO_PI; t += TWO_PI / n_dots) {
      let x = this.res[0] / 2 + radius * cos(t) + randomGaussian(0, 1);
      let y = this.res[1] / 2 + radius * sin(t) + randomGaussian(0, 1);
      this.clump.push(new Particle(this, [x, y]));
    }
  }
  
  draw() {   
    stroke((this.frame_count / 2) % 360, 70, 80, 0.1);

    for (let idx = 0; idx < this.clump.length; idx++) {
      let nextIdx = (idx + 1) % this.clump.length;
      this.clump[idx].display(this.clump[nextIdx]);
    }
    
    for (let idx = 0; idx < this.clump.length; idx++) {
      this.clump[idx].update(idx);
    }
    
    for (let p of this.clump) {
      p.update_pos();
    }
    
    this.insert();
    this.frame_count++;
  }

  insert() {
    for (let idx = 0; idx < this.clump.length; idx++) {
      let p1 = this.clump[idx];
      let p2 = this.clump[(idx + 1) % this.clump.length];
      let diff = p5.Vector.sub(p2.pos, p1.pos);
      if (diff.mag() > this.insert_dist) {
        let newPos = p5.Vector.add(p1.pos, p5.Vector.mult(diff, 0.5));
        this.clump.splice(idx + 1, 0, new Particle(this, [newPos.x, newPos.y]));
      }
    }
  }
}

class Particle {
  constructor(app, pos = [0, 0]) {
    this.app = app;
    this.pos = createVector(pos[0], pos[1]);
    this.vel = createVector(0, 0);
  }
  
  display(p) {
    line(this.pos.x, this.pos.y, p.pos.x, p.pos.y);
  }
  
  update(n) {
    let force = createVector(0, 0);
    
    for (let p of this.app.clump) {
      if (p !== this) {
        let diff = p5.Vector.sub(p.pos, this.pos);
        let dist = diff.mag();
        if (dist < this.app.repulsor_dist) {
          if (dist > 0) {
            diff.normalize();
            diff.div(dist * dist);
          }
          force.sub(diff);
        }
      }
    }
    
    let neighbors = [
      (n + 1) % this.app.clump.length,
      (n - 1 + this.app.clump.length) % this.app.clump.length
    ];
    
    for (let idx of neighbors) {
      let neighbor = this.app.clump[idx];
      let diff = p5.Vector.sub(neighbor.pos, this.pos);
      let dist = diff.mag();
      if (dist > 0) {
        diff.normalize();
        diff.div(dist * dist);
      }
      if (dist < (this.app.insert_dist * 0.5)) {
        diff.mult(-1);
      }
      force.add(diff);
    }
    
    force.mult(this.app.k);
    this.vel.add(force);
  }
  
  update_pos() {
    this.pos.add(this.vel);
    this.vel.mult(0.7);
  }
}

// Обработчик изменения размера окна
function windowResized() {
  resizeCanvas(95 * windowWidth / 100, 95 * windowHeight / 100);
  background(0);
}