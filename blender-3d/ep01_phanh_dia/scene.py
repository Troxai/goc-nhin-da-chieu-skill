"""
CƠ CHẾ 3D — EP01: Phanh đĩa xe máy hoạt động thế nào? (Blender 5.0 Workbench Cel-Shaded + Ink Outline)
Reads blender-3d/ep01_phanh_dia/voice/timing.json so every mechanical beat syncs to Thanh Binh's voice.
Run headless: xvfb-run -a blender -b -P blender-3d/ep01_phanh_dia/scene.py -- /tmp/blender_frames
"""
import json
import math
import os
import sys
import bpy
from mathutils import Vector

argv = sys.argv
out_dir = argv[argv.index("--") + 1] if "--" in argv else "/tmp/blender_frames"
os.makedirs(out_dir, exist_ok=True)

FPS = 20
GAP = 0.25  # breath between sentences
timing_path = "blender-3d/ep01_phanh_dia/voice/timing.json"
timing = json.load(open(timing_path, encoding="utf-8"))["lines"]

# Compute start/end frame of each beat s1..s6
BEAT_F = {}
cur = 0.0
for item in timing:
    s_f = int(round(cur * FPS)) + 1
    e_f = int(round((cur + item["dur"] + GAP) * FPS))
    BEAT_F[item["id"]] = (s_f, e_f)
    cur += item["dur"] + GAP

TOTAL_FRAMES = int(round((cur + 0.8) * FPS))
print("EP01 Beats (frames):", BEAT_F, "TOTAL:", TOTAL_FRAMES)

# 1. Reset & configure Blender Workbench (LinKipiT Cel-Shaded + Black Ink Outlines)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.shadow_intensity = 0.52
scene.display.shading.show_cavity = True
scene.display.shading.show_object_outline = True
scene.display.shading.object_outline_color = (0.04, 0.05, 0.07)

scene.render.resolution_x = 540
scene.render.resolution_y = 960
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = TOTAL_FRAMES
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(out_dir, "frame_")

# World color (warm studio wall)
world = bpy.data.worlds.new("WorkbenchWorld")
scene.world = world
world.color = (0.62, 0.48, 0.30)

def make_mat(name, color, roughness=0.45, metallic=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, alpha)
    m.metallic = metallic
    m.roughness = roughness
    return m

# Materials (LinKipiT vibrant engineering palette)
mat_wood = make_mat("WoodDesk", (0.72, 0.54, 0.34), roughness=0.6)
mat_mat_blue = make_mat("CuttingMatBlue", (0.11, 0.36, 0.68), roughness=0.55)
mat_grid = make_mat("GridWhite", (0.76, 0.88, 0.98), roughness=0.4)
mat_peg = make_mat("Pegboard", (0.78, 0.62, 0.42), roughness=0.65)
mat_rail = make_mat("DarkFrame", (0.16, 0.18, 0.21), roughness=0.4, metallic=0.6)
mat_steel = make_mat("RotorSteel", (0.76, 0.80, 0.85), roughness=0.25, metallic=0.85)
mat_steel_dark = make_mat("DarkSteel", (0.24, 0.27, 0.31), roughness=0.35, metallic=0.8)
mat_caliper_red = make_mat("CaliperRed", (0.86, 0.14, 0.12), roughness=0.35, metallic=0.25)
mat_pad = make_mat("BrakePad", (0.22, 0.18, 0.15), roughness=0.7)
mat_brass = make_mat("BrassGold", (0.94, 0.72, 0.18), roughness=0.28, metallic=0.85)
mat_fluid = make_mat("HydraulicOil", (0.18, 0.78, 0.96), roughness=0.2)
mat_tube = make_mat("FluidTube", (0.85, 0.93, 1.0), roughness=0.15, alpha=0.38)
mat_heat = make_mat("HeatOrange", (1.0, 0.38, 0.08), roughness=0.2)
mat_hole = make_mat("HoleDark", (0.06, 0.08, 0.10), roughness=0.8)

def add_bevel(obj, w=0.02):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = w
    mod.segments = 2

# 2. Workbench + Blue Cutting Mat with CRISP WHITE GRID LINES (LinKipiT signature!)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.25))
desk = bpy.context.active_object
desk.scale = (16.0, 10.0, 0.5)
desk.data.materials.append(mat_wood)

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.015))
cmat = bpy.context.active_object
cmat.scale = (7.4, 5.4, 0.03)
cmat.data.materials.append(mat_mat_blue)

# Physical thin white grid lines on cutting mat (visible cleanly in Workbench!)
for gx in range(-6, 7):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(gx * 0.55, 0, 0.032))
    ln = bpy.context.active_object
    ln.scale = (0.014, 5.1, 0.004)
    ln.data.materials.append(mat_grid)
for gy in range(-4, 5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, gy * 0.55, 0.032))
    ln = bpy.context.active_object
    ln.scale = (7.1, 0.014, 0.004)
    ln.data.materials.append(mat_grid)

# Pegboard wall in background
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 3.6, 3.0))
wall = bpy.context.active_object
wall.scale = (16.0, 0.2, 6.8)
wall.data.materials.append(mat_peg)

# Aluminum extrusion base frame
for y_pos in (-1.35, 1.35):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.2, y_pos, 0.09))
    r = bpy.context.active_object
    r.scale = (5.4, 0.14, 0.12)
    r.data.materials.append(mat_rail)
for x_pos in (-2.43, 2.83):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x_pos, 0, 0.09))
    r = bpy.context.active_object
    r.scale = (0.14, 2.84, 0.12)
    r.data.materials.append(mat_rail)

# 3. RIGHT-CENTER: Spinning Motorcycle Brake Disc (Rotor) with 12 Ventilation Holes
rotor_center = Vector((0.85, 0.0, 1.35))
rotor_pivot = bpy.data.objects.new("RotorPivot", None)
scene.collection.objects.link(rotor_pivot)
rotor_pivot.location = rotor_center

# Support stand bearing block
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.85, 0.55, 0.68))
stand = bpy.context.active_object
stand.scale = (0.55, 0.36, 1.35)
stand.data.materials.append(mat_steel_dark)
add_bevel(stand, 0.03)

# Axle shaft
bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.16, depth=1.25, location=(0.85, 0.15, 1.35), rotation=(math.radians(90), 0, 0))
axle = bpy.context.active_object
axle.data.materials.append(mat_steel)

# Main brake disc (cylinder rotated along Y axis)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.18, depth=0.10, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
disc = bpy.context.active_object
disc.data.materials.append(mat_steel)
disc.parent = rotor_pivot

# Inner hub ring (gold anodized)
bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.52, depth=0.16, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
hub = bpy.context.active_object
hub.data.materials.append(mat_brass)
hub.parent = rotor_pivot

# 12 ventilation holes (dark recessed cylinders on both faces of the rotor)
for k in range(12):
    ang = math.radians(k * 30)
    hx = 0.86 * math.cos(ang)
    hz = 0.86 * math.sin(ang)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.075, depth=0.125, location=(hx, 0, hz), rotation=(math.radians(90), 0, 0))
    hole = bpy.context.active_object
    hole.data.materials.append(mat_hole)
    hole.parent = rotor_pivot

# 6 hub bolts
for k in range(6):
    ang = math.radians(k * 60)
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.048, depth=0.20, location=(0.38 * math.cos(ang), 0, 0.38 * math.sin(ang)), rotation=(math.radians(90), 0, 0))
    bolt = bpy.context.active_object
    bolt.data.materials.append(mat_steel_dark)
    bolt.parent = rotor_pivot

# Heat glow ring (appears during s5 when explaining friction heat!)
bpy.ops.mesh.primitive_torus_add(major_radius=0.86, minor_radius=0.07, location=(0, -0.04, 0), rotation=(math.radians(90), 0, 0))
heat_ring = bpy.context.active_object
heat_ring.data.materials.append(mat_heat)
heat_ring.parent = rotor_pivot
s5_a, s5_b = BEAT_F["s5"]
for fr, sc in [(1, 0.001), (s5_a - 2, 0.001), (s5_a + 12, 1.0), (s5_b - 6, 1.0), (s5_b + 6, 0.001)]:
    heat_ring.scale = (sc, sc, sc)
    heat_ring.keyframe_insert(data_path="scale", frame=max(1, fr))

# Animate rotor spinning fast -> clamping to a stop in s4 -> spinning & heating in s5 -> stopping in s6
s1_a, s1_b = BEAT_F["s1"]
s2_a, s2_b = BEAT_F["s2"]
s3_a, s3_b = BEAT_F["s3"]
s4_a, s4_b = BEAT_F["s4"]
s6_a, s6_b = BEAT_F["s6"]

spin_keys = [
    (1, 0.0),
    (s1_b, 720.0),
    (s2_b, 1800.0),
    (s3_b, 2800.0),
    (s4_a + 25, 3050.0),  # braking!
    (s4_b, 3060.0),       # almost stopped!
    (s5_b, 3900.0),       # spinning with heat
    (s6_a + 25, 4050.0),  # final brake stop
    (TOTAL_FRAMES, 4055.0),
]
for fr, deg in spin_keys:
    rotor_pivot.rotation_euler = (0, math.radians(deg), 0)
    rotor_pivot.keyframe_insert(data_path="rotation_euler", frame=min(TOTAL_FRAMES, max(1, fr)))

# 4. CALIPER & 2 CLAMPING BRAKE PADS (Top-Left of Disc)
cal_x, cal_z = 0.05, 1.98
bpy.ops.mesh.primitive_cube_add(size=1, location=(cal_x, 0.0, cal_z))
caliper = bpy.context.active_object
caliper.scale = (0.72, 0.62, 0.54)
caliper.data.materials.append(mat_caliper_red)
add_bevel(caliper, 0.05)

# Big Caliper Piston (visible on front side)
bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.22, depth=0.22, location=(cal_x, -0.34, cal_z - 0.05), rotation=(math.radians(90), 0, 0))
big_piston = bpy.context.active_object
big_piston.data.materials.append(mat_brass)

# Two brake pads (front & back of disc) that clamp inward during braking
bpy.ops.mesh.primitive_cube_add(size=1, location=(cal_x + 0.14, -0.17, cal_z - 0.15))
pad_front = bpy.context.active_object
pad_front.scale = (0.48, 0.10, 0.34)
pad_front.data.materials.append(mat_pad)

bpy.ops.mesh.primitive_cube_add(size=1, location=(cal_x + 0.14, 0.17, cal_z - 0.15))
pad_back = bpy.context.active_object
pad_back.scale = (0.48, 0.10, 0.34)
pad_back.data.materials.append(mat_pad)

def set_clamp(fr, clamped: bool):
    y_off = 0.105 if clamped else 0.185
    pad_front.location.y = -y_off
    pad_back.location.y = y_off
    big_piston.location.y = -0.28 if clamped else -0.36
    pad_front.keyframe_insert(data_path="location", frame=fr)
    pad_back.keyframe_insert(data_path="location", frame=fr)
    big_piston.keyframe_insert(data_path="location", frame=fr)

for fr, clmp in [(1, False), (s1_a + 35, True), (s1_b, False), (s4_a + 8, False), (s4_a + 24, True), (s4_b, True), (s5_a + 5, False), (s6_a + 12, True), (TOTAL_FRAMES, True)]:
    set_clamp(min(TOTAL_FRAMES, max(1, fr)), clmp)

# 5. LEFT: Master Cylinder + Brake Lever + Hydraulic Fluid Tube (drops in cleanly at s3!)
mc_root = bpy.data.objects.new("MasterCylinderRoot", None)
scene.collection.objects.link(mc_root)
mc_root.location = (-1.65, 0.0, 0.72)

# Master cylinder housing
bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.14, depth=0.95, location=(0, 0, 0), rotation=(0, math.radians(90), 0))
mc_body = bpy.context.active_object
mc_body.data.materials.append(mat_steel_dark)
mc_body.parent = mc_root

# Small piston inside master cylinder
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.095, depth=0.35, location=(-0.38, 0, 0), rotation=(0, math.radians(90), 0))
small_piston = bpy.context.active_object
small_piston.data.materials.append(mat_brass)
small_piston.parent = mc_root

# Brake lever arm pivoting
lever_pivot = bpy.data.objects.new("LeverPivot", None)
scene.collection.objects.link(lever_pivot)
lever_pivot.location = (-0.52, -0.22, 0.0)
lever_pivot.parent = mc_root

bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0, -0.42, 0.0))
lever = bpy.context.active_object
lever.scale = (0.12, 0.92, 0.14)
lever.data.materials.append(mat_caliper_red)
add_bevel(lever, 0.025)
lever.parent = lever_pivot

# Animate lever squeeze synced with caliper clamp!
for fr, sq in [(1, 0.0), (s4_a + 5, 0.0), (s4_a + 20, 26.0), (s4_b, 26.0), (s5_a + 5, 0.0), (s6_a + 10, 24.0), (TOTAL_FRAMES, 24.0)]:
    lever_pivot.rotation_euler = (0, 0, math.radians(sq))
    lever_pivot.keyframe_insert(data_path="rotation_euler", frame=min(TOTAL_FRAMES, max(1, fr)))
    small_piston.location.x = -0.26 if sq > 10 else -0.40
    small_piston.keyframe_insert(data_path="location", frame=min(TOTAL_FRAMES, max(1, fr)))

# Hydraulic tube connecting Master Cylinder -> Caliper
curve_data = bpy.data.curves.new("HydraulicTube", type="CURVE")
curve_data.dimensions = "3D"
curve_data.bevel_depth = 0.065
curve_data.bevel_resolution = 6
spline = curve_data.splines.new("BEZIER")
pts = [
    Vector((-1.18, 0.0, 0.72)),
    Vector((-0.75, -0.45, 0.95)),
    Vector((-0.45, -0.40, 1.75)),
    Vector((-0.25, -0.15, 1.95)),
]
spline.bezier_points.add(len(pts) - 1)
for i, p in enumerate(pts):
    bp = spline.bezier_points[i]
    bp.co = p
    bp.handle_left_type = "AUTO"
    bp.handle_right_type = "AUTO"
tube_obj = bpy.data.objects.new("HydraulicTubeObj", curve_data)
scene.collection.objects.link(tube_obj)
tube_obj.data.materials.append(mat_tube)

# Pop-in Master Cylinder & Tube right when s3 starts ("Nên người ta nối tay phanh bằng ống dầu...")
for obj in (mc_root, tube_obj):
    for fr, sc in [(1, 0.001), (s3_a - 2, 0.001), (s3_a + 12, 1.0), (TOTAL_FRAMES, 1.0)]:
        obj.scale = (sc, sc, sc)
        obj.keyframe_insert(data_path="scale", frame=min(TOTAL_FRAMES, max(1, fr)))

# Glowing cyan hydraulic fluid pulses traveling from Master Cylinder -> Caliper during s3..s6
def sample_tube(t):
    u = 1.0 - t
    return (u**3) * pts[0] + 3 * (u**2) * t * pts[1] + 3 * u * (t**2) * pts[2] + (t**3) * pts[3]

for k in range(6):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.075, location=pts[0])
    orb = bpy.context.active_object
    orb.data.materials.append(mat_fluid)
    for fr in range(1, TOTAL_FRAMES + 1, 5):
        if fr < s3_a + 8:
            orb.scale = (0.001, 0.001, 0.001)
        else:
            orb.scale = (1.0, 1.0, 1.0)
            t = (((fr - s3_a) / 36.0) + k / 6.0) % 1.0
            orb.location = sample_tube(t)
        orb.keyframe_insert(data_path="scale", frame=fr)
        orb.keyframe_insert(data_path="location", frame=fr)

# 6. Smooth Continuous 3D Camera Flight synced to every narration beat
target = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target)

cam_data = bpy.data.cameras.new("MainCam")
cam_data.lens = 40
cam = bpy.data.objects.new("MainCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

track = cam.constraints.new(type="TRACK_TO")
track.target = target
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"

cam_keys = [
    (1,            (1.6,  -5.6, 3.0), (0.65, 0.0, 1.35)),  # s1: focus on spinning brake disc & pads
    (s2_a,         (2.5,  -5.2, 2.5), (0.85, 0.0, 1.35)),  # s2: dramatic angle on heavy spinning rotor
    (s3_a,         (-0.6, -6.4, 3.4), (-0.4, 0.0, 1.25)),  # s3: pull back to reveal master cylinder + hydraulic tube
    (s4_a,         (-1.6, -4.8, 2.3), (-0.8, 0.0, 1.15)),  # s4: close on lever + hydraulic force to caliper
    (s4_b - 10,    (0.1,  -4.2, 2.6), (0.2,  0.0, 1.85)),  # s4 end: zoom on caliper clamping disc
    (s5_a,         (1.4,  -4.0, 2.2), (0.85, 0.0, 1.35)),  # s5: close-up on red-hot disc & ventilation holes
    (s6_a,         (-0.2, -6.8, 3.8), (0.0,  0.0, 1.25)),  # s6: hero wide shot of complete disc brake system
    (TOTAL_FRAMES, (-0.8, -6.5, 3.6), (0.0,  0.0, 1.25)),
]
for fr, cloc, tloc in cam_keys:
    f_clamped = min(TOTAL_FRAMES, max(1, fr))
    cam.location = cloc
    cam.keyframe_insert(data_path="location", frame=f_clamped)
    target.location = tloc
    target.keyframe_insert(data_path="location", frame=f_clamped)

bpy.ops.render.render(animation=True)
print("EP01 Blender 3D render complete:", out_dir)
