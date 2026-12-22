#!/usr/bin/env python3
"""
Cơ Chế 3D — EP01 (PA2): Real CAD 2-Cylinder Engine (2CylinderEngine.glb)
Imports real 82-part CAD GLB into Blender Workbench (bright studio + cavity + black ink outlines),
animates smooth 3D Exploded View, highlights internal mechanism, and exports exact 2D screen-space
target coordinates for crisp LinKipiT leader lines.

Run: xvfb-run -a blender -b -P blender-3d/ep01_dong_co/scene.py -- /tmp/blender_frames
"""
import json
import math
import os
import sys
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv
out_dir = argv[argv.index("--") + 1] if "--" in argv else "/tmp/blender_frames"
os.makedirs(out_dir, exist_ok=True)

FPS = 15
GAP = 0.25
RES_X, RES_Y = 540, 960

timing_path = "blender-3d/ep01_dong_co/voice/timing.json"
if os.path.exists(timing_path):
    t_lines = json.load(open(timing_path, encoding="utf-8"))["lines"]
else:
    t_lines = [{"id": f"s{i}", "dur": 5.5} for i in range(1, 7)]

beats = {}
cur = 0.0
for x in t_lines:
    s_f = int(round(cur * FPS)) + 1
    e_f = int(round((cur + x["dur"] + GAP) * FPS))
    beats[x["id"]] = (s_f, e_f)
    cur += x["dur"] + GAP
TOTAL_FRAMES = max(120, int(round((cur + 0.4) * FPS)))
print(f"Total frames: {TOTAL_FRAMES} ({cur:.2f}s @ {FPS}fps) | beats={beats}")

# ── Reset scene ──────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.render.resolution_x = RES_X
scene.render.resolution_y = RES_Y
scene.render.resolution_percentage = 100
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = TOTAL_FRAMES
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.compression = 15

# Bright LinKipiT-style Workbench shading with crisp black ink outlines + cavity
shading = scene.display.shading
shading.light = "STUDIO"
shading.color_type = "MATERIAL"
shading.show_object_outline = True
shading.object_outline_color = (0.04, 0.05, 0.08)
shading.show_cavity = True
shading.cavity_type = "BOTH"
shading.cavity_ridge_factor = 1.2
shading.cavity_valley_factor = 1.2
shading.show_shadows = False

# Bright clean studio backdrop (NOT dark!)
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.color = (0.86, 0.89, 0.93)

def make_mat(name, color, metallic=0.1, roughness=0.45):
    m = bpy.data.materials.new(name=name)
    m.diffuse_color = (*color, 1.0)
    m.metallic = metallic
    m.roughness = roughness
    return m

# ── Bright Wooden Desk + Blue Cutting Mat with crisp white grid ──────────────
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.04))
desk = bpy.context.active_object
desk.name = "WoodenDesk"
desk.data.materials.append(make_mat("WoodLight", (0.72, 0.56, 0.38), roughness=0.6))

bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, -0.02))
mat_obj = bpy.context.active_object
mat_obj.name = "CuttingMat"
mat_obj.scale = (14.0, 14.0, 0.04)
mat_obj.data.materials.append(make_mat("MatBlueBright", (0.18, 0.45, 0.72), roughness=0.7))

grid_mat = make_mat("GridWhite", (0.78, 0.89, 0.98), roughness=0.5)
for i in range(-6, 7):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(i * 1.0, 0, 0.002))
    lx = bpy.context.active_object
    lx.scale = (0.018, 13.6, 0.004)
    lx.data.materials.append(grid_mat)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, i * 1.0, 0.002))
    ly = bpy.context.active_object
    ly.scale = (13.6, 0.018, 0.004)
    ly.data.materials.append(grid_mat)

# ── Import REAL CAD 2-Cylinder Engine GLB ────────────────────────────────────
glb_path = os.path.abspath("blender-3d/ep01_dong_co/2CylinderEngine.glb")
bpy.ops.import_scene.gltf(filepath=glb_path)

mesh_objs = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name not in ("WoodenDesk", "CuttingMat") and not o.name.startswith("Cube")]

# Normalize all imported root objects into a single EngineRig centered on the mat
root_objs = [o for o in bpy.context.scene.objects if o.parent is None and o not in (desk, mat_obj) and not o.name.startswith("Cube")]

rig = bpy.data.objects.new("EngineRig", None)
scene.collection.objects.link(rig)
for ro in root_objs:
    ro.parent = rig

bpy.context.view_layer.update()

# Compute world bounding box of all engine meshes
all_pts = []
for o in mesh_objs:
    for v in o.bound_box:
        all_pts.append(o.matrix_world @ Vector(v))

min_v = Vector((min(p.x for p in all_pts), min(p.y for p in all_pts), min(p.z for p in all_pts)))
max_v = Vector((max(p.x for p in all_pts), max(p.y for p in all_pts), max(p.z for p in all_pts)))
size = max_v - min_v
center = (min_v + max_v) * 0.5
max_dim = max(size.x, size.y, size.z, 0.001)
scale_f = 3.2 / max_dim

rig.scale = (scale_f, scale_f, scale_f)
rig.location = (-center.x * scale_f, -center.y * scale_f, -min_v.z * scale_f + 0.15)
bpy.context.view_layer.update()

# Sync PBR base colors into Workbench diffuse_color & brighten dark metals so it pops!
for m in bpy.data.materials:
    if m.name in ("WoodLight", "MatBlueBright", "GridWhite"):
        continue
    r, g, b = 0.72, 0.75, 0.80
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type == "BSDF_PRINCIPLED":
                bc = n.inputs["Base Color"].default_value
                r, g, b = bc[0], bc[1], bc[2]
                break
    # Lift overly dark materials slightly for crisp cel-shaded readability
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    if luma < 0.25:
        r, g, b = min(1.0, r + 0.22), min(1.0, g + 0.24), min(1.0, b + 0.28)
    m.diffuse_color = (r, g, b, 1.0)

# Recompute normalized world center of the engine for radial Exploded View
bpy.context.view_layer.update()
engine_center = Vector((0.0, 0.0, (size.z * scale_f) * 0.5 + 0.15))

# Record each mesh object's rest local position & outward explode direction
part_rest = {}
for o in mesh_objs:
    # World center of this part
    pts = [o.matrix_world @ Vector(v) for v in o.bound_box]
    pc = sum(pts, Vector((0, 0, 0))) / 8.0
    diff = pc - engine_center
    if diff.length < 0.05:
        diff = Vector((0.0, 0.0, 0.3))
    else:
        diff.normalize()
    # Convert world direction into parent local space
    inv_rot = o.parent.matrix_world.to_3x3().inverted() if o.parent else rig.matrix_world.to_3x3().inverted()
    local_dir = inv_rot @ diff
    part_rest[o.name] = (o.location.copy(), local_dir, (pc - engine_center).length)

# ── Camera + Tracking Target ─────────────────────────────────────────────────
cam_data = bpy.data.cameras.new("MainCam")
cam_data.lens = 42
cam_obj = bpy.data.objects.new("MainCam", cam_data)
scene.collection.objects.link(cam_obj)
scene.camera = cam_obj

target_obj = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target_obj)
target_obj.location = engine_center

track = cam_obj.constraints.new(type="TRACK_TO")
track.target = target_obj
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"

def smoothstep(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)

def lerp(a, b, t):
    return a + (b - a) * t

# Beat-synced camera keyframes + Exploded View factor + 3D callout target
s1_s, s1_e = beats["s1"]
s2_s, s2_e = beats["s2"]
s3_s, s3_e = beats["s3"]
s4_s, s4_e = beats["s4"]
s5_s, s5_e = beats["s5"]
s6_s, s6_e = beats["s6"]

frame_targets = {}

for f in range(1, TOTAL_FRAMES + 1):
    # Compute exploded amount (0.0 = assembled, 1.0 = full exploded view)
    if f < s2_s:
        explode = 0.0
    elif f <= s2_e:
        t = (f - s2_s) / max(1, s2_e - s2_s)
        explode = smoothstep(min(1.0, t * 1.4)) * 0.85
    elif f <= s3_e:
        explode = 0.85
    elif f <= s4_e:
        explode = 0.65
    elif f <= s5_e:
        t = (f - s5_s) / max(1, s5_e - s5_s)
        explode = lerp(0.65, 0.0, smoothstep(t))
    else:
        explode = 0.0

    # Gentle turntable rotation so viewer sees full 3D depth
    angle = (f / TOTAL_FRAMES) * math.tau * 0.85 + 0.45

    # Camera radius, height & focus point per beat
    if f <= s1_e:
        rad, cam_z = 5.4, 2.7
        look = engine_center + Vector((0, 0, 0.05))
        callout_3d = engine_center + Vector((0, 0, 0.35))
    elif f <= s2_e:
        t = smoothstep((f - s2_s) / max(1, s2_e - s2_s))
        rad, cam_z = lerp(5.4, 6.8, t), lerp(2.7, 3.3, t)
        look = engine_center + Vector((0, 0, 0.1))
        callout_3d = engine_center + Vector((0, 0, 0.45))
    elif f <= s3_e:
        # Zoom into top cylinder head / combustion chamber
        t = smoothstep((f - s3_s) / max(1, s3_e - s3_s))
        rad, cam_z = lerp(6.8, 4.4, t), lerp(3.3, 2.9, t)
        look = engine_center + Vector((0, 0, 0.55))
        callout_3d = engine_center + Vector((0, 0, 0.85))
    elif f <= s4_e:
        # Lower angle on crankshaft / connecting rod area
        t = smoothstep((f - s4_s) / max(1, s4_e - s4_s))
        rad, cam_z = lerp(4.4, 4.7, t), lerp(2.9, 1.5, t)
        look = engine_center + Vector((0, 0, -0.25))
        callout_3d = engine_center + Vector((0, 0, -0.25))
    elif f <= s5_e:
        # Pull back as engine re-assembles cleanly
        t = smoothstep((f - s5_s) / max(1, s5_e - s5_s))
        rad, cam_z = lerp(4.7, 5.5, t), lerp(1.5, 2.5, t)
        look = engine_center
        callout_3d = engine_center + Vector((0.35, 0, 0.1))
    else:
        rad, cam_z = 5.5, 2.6
        look = engine_center
        callout_3d = engine_center + Vector((0, 0, 0.25))

    cam_obj.location = (math.cos(angle) * rad, math.sin(angle) * rad, cam_z)
    target_obj.location = look

    # Apply exploded offset to every CAD part
    for o in mesh_objs:
        rest_loc, ldir, dist = part_rest[o.name]
        o.location = rest_loc + ldir * (explode * (0.45 + dist * 0.55))

    bpy.context.view_layer.update()

    # Project 3D callout point to 2D pixel coords for exact leader line!
    co_2d = world_to_camera_view(scene, cam_obj, callout_3d)
    px = int(max(40, min(RES_X - 40, co_2d.x * RES_X)))
    py = int(max(220, min(RES_Y - 240, (1.0 - co_2d.y) * RES_Y)))
    frame_targets[str(f)] = [px, py]

    scene.frame_set(f)
    scene.render.filepath = os.path.join(out_dir, f"frame_{f:04d}.png")
    bpy.ops.render.render(write_still=True)

with open(os.path.join(out_dir, "targets.json"), "w", encoding="utf-8") as fp:
    json.dump(frame_targets, fp)

print(f"Rendered {TOTAL_FRAMES} bright CAD Workbench frames + targets.json to {out_dir}")
