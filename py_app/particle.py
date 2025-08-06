import numpy as np
from typing import Tuple


class Particle:
    def __init__(self, app, pos: Tuple[float, float] = (0, 0)) -> None:
        self.pos = np.array(pos)
        self.vel = np.zeros(2)
        self.app = app
        
    def display(self, p):
        self.app.line(*self.pos, *p.pos)
        
    def update(self, n: int):
        force = np.zeros(2)
        
        for p in self.app.clump:
            if p != self:
                diff = p.pos - self.pos
                dist = np.linalg.norm(diff)
                if dist < self.app.repulsor_dist:
                    if np.linalg.norm(diff):
                        diff = diff / np.linalg.norm(diff)
                    if dist:
                        diff = diff / (dist * dist)
                    force -= diff
                
        for idx in [(n + 1) % len(self.app.clump), n - 1]:  
            neighbor = self.app.clump[idx]
            
            diff = neighbor.pos - self.pos
            dist = np.linalg.norm(diff)
            if np.linalg.norm(diff):
                diff = diff / np.linalg.norm(diff)
            if dist:
                diff = diff / (dist * dist)
            if dist < (self.app.insert_dist * 0.5):
                diff *= -1
            force += diff
                    
        force *= self.app.k
        self.vel += force
        
    def update_pos(self):
        self.pos += self.vel
        self.vel *= 0.7
