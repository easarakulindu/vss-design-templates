import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
img = cv2.imread(src)
h, w = img.shape[:2]
# Subject mask: GrabCut seeded from where the head, neck and jacket sit in this portrait.
m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
def P(pts): return (np.array(pts) * [w / 400, h / 400]).astype(np.int32)
cv2.fillPoly(m, [P([(42,400),(62,285),(110,250),(150,215),(105,150),(98,85),(140,35),(215,30),(275,65),(282,140),(245,185),(250,222),(330,250),(385,290),(400,340),(400,400)])], cv2.GC_PR_FGD)
cv2.fillPoly(m, [P([(100,400),(110,290),(165,245),(150,150),(155,80),(225,75),(235,150),(225,225),(300,290),(320,400)])], cv2.GC_FGD)
m[:, :int(w*0.07)] = cv2.GC_BGD
m[:int(h*0.04), :] = cv2.GC_BGD
cv2.fillPoly(m, [P([(300,0),(400,0),(400,220),(300,200)]), P([(0,0),(70,0),(70,240),(0,300)])], cv2.GC_BGD)
cv2.grabCut(img, m, None, np.zeros((1,65)), np.zeros((1,65)), 8, cv2.GC_INIT_WITH_MASK)
a = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(a)
a = np.where(lab == 1 + st[1:, cv2.CC_STAT_AREA].argmax(), 255, 0).astype(np.uint8)
a = cv2.GaussianBlur(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5,5), np.uint8)), (5,5), 0)

# Flat cartoon colour: smooth, then reduce to a few tones.
s = img.copy()
for _ in range(6): s = cv2.bilateralFilter(s, 9, 40, 9)
data = s[a > 128].astype(np.float32)
cv2.setRNGSeed(1)
_, _, centers = cv2.kmeans(data, 20, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 3, cv2.KMEANS_PP_CENTERS)
flat = s.reshape(-1,3).astype(np.float32)
lbl = np.argmin(((flat[:,None,:] - centers[None])**2).sum(2), axis=1)
flat = centers[lbl].reshape(h, w, 3).astype(np.uint8)
flat = cv2.medianBlur(flat, 7)
hsv = cv2.cvtColor(flat, cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[...,1] *= 1.18; hsv[...,2] = np.clip(hsv[...,2]*1.08 + 6, 0, 255)
flat = cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8), cv2.COLOR_HSV2BGR)

# Ink lines: difference of Gaussians, like a pencil outline.
g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.float32)
d = cv2.GaussianBlur(g, (0,0), 1.3) - 0.97*cv2.GaussianBlur(g, (0,0), 2.6)
ink = np.clip(-(d - 0.2) * 90, 0, 255).astype(np.uint8)
ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((2,2), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats((ink > 90).astype(np.uint8))
ink[np.isin(lab, np.where(st[:, cv2.CC_STAT_AREA] < 40)[0])] = 0
edge = cv2.Canny(a, 80, 160)
ink = np.maximum(ink, cv2.dilate(edge, np.ones((4,4), np.uint8)))

k = (ink.astype(np.float32)/255 * 0.85)[...,None]
color = (flat*(1-k) + np.array([40,20,12])*k).astype(np.uint8)
cv2.imwrite(out + '-color.png', np.dstack([color, a]))
# Line version: pale pencil strokes on nothing, with a faint fill so the shape reads on a dark stage.
la = np.maximum(ink.astype(np.float32), 0) * (a/255.0)
fill = (a/255.0) * 26
line = np.dstack([np.full((h,w),235,np.uint8), np.full((h,w),222,np.uint8), np.full((h,w),210,np.uint8), np.clip(la+fill,0,255).astype(np.uint8)])
cv2.imwrite(out + '-line.png', line)
