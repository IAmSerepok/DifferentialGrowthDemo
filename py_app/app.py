from py5 import Sketch
import numpy as np
from typing import Tuple
from particle import Particle


class App(Sketch):
    def __init__(self, n_dots: int = 40, res: Tuple[int, int] = (800, 800)):
        super().__init__()
        
        self.k = 50
        self.insert_dist = 15
        self.repulsor_dist = self.insert_dist * 3
        self.res = res
        
        radius = 100
        self.clump = [
            Particle(
                app=self, 
                pos=(self.res[0] / 2 + radius * np.cos(t) + np.random.normal(5), 
                     self.res[1] / 2 + radius * np.sin(t) + np.random.normal(5))
            ) 
            for t in np.linspace(0, 2 * np.pi, n_dots + 1)[:-1]
        ]
        
    def setup(self):
        self.color_mode(self.HSB, 360, 100, 100)
        self.background(0)
        
    def settings(self):
        self.size(*self.res)
        
    def draw(self):
        
        self.stroke((self.frame_count // 1) % 360, 70, 80, 10)

        [self.clump[idx].display(self.clump[(idx + 1) % len(self.clump)]) for idx in range(len(self.clump))]
        [self.clump[idx].update(idx) for idx in range(len(self.clump))]
        [p.update_pos() for p in self.clump]
        self.insert()
        
        if self.frame_count % 50 == 0:
            self.save_frame(f'DifferentialGrowth/output/frame_{self.frame_count}.png')

    def insert(self):
        for idx in range(len(self.clump)):
            p1, p2 = self.clump[idx], self.clump[(idx + 1) % len(self.clump)]
            diff = p2.pos - p1.pos
            if np.linalg.norm(diff) > self.insert_dist:
                self.clump.insert((idx + 1) % len(self.clump), 
                                  Particle(self, pos=p1.pos + 0.5 * diff))
            
    def run(self):
        self.run_sketch()


if __name__ == '__main__':
    app = App()
    app.run()
