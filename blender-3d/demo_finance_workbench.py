"""
GNDC Blender 3D Finance Workbench Demo (10s @ 24fps = 240 frames, 720x1280 vertical 9:16)
Run headless: blender -b -P blender-3d/demo_finance_workbench.py -- /tmp/blender_frames
Inspired by LinKipiT's physical workbench + real Blender Cycles lighting & contact shadows.
"""
import math
import os
import sys
import bpy
from mathutils import Vector

argv = sys.argv
out_dir = argv[argv.index("--") + 1] if "--" in argv else "/tmp/blender_frames"
os.makedirs(out_dir, exist_ok=True)

# 1. Reset scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.shadow_intensity = 0.55
scene.display.shading.show_cavity = True
scene.display.shading.show_object_outline = True
scene.display.shading.object_outline_color = (0.05, 0.06, 0.08)

scene.render.resolution_x = 720
scene.render.resolution_y = 1280
scene.render.resolution_percentage = 100
scene.render.fps = 20
scene.frame_start = 1
scene.frame_end = 200
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(out_dir, "frame_")
scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
scene.view_settings.look = "None"
scene.view_settings.exposure = 0.25

# World background (warm bright studio)
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.16, 0.18, 0.22, 1.0)
bg.inputs["Strength"].default_value = 0.7

# Helper: Principled material
def make_mat(name, color, roughness=0.45, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, alpha)
    m.metallic = metallic
    m.roughness = roughness
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    elif "Transmission" in bsdf.inputs:
        bsdf.inputs["Transmission"].default_value = transmission
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m

# Helper: Procedural Blue Cutting Mat material (LinKipiT signature!)
def make_cutting_mat():
    m = bpy.data.materials.new("BlueCuttingMat")
    m.diffuse_color = (0.10, 0.34, 0.65, 1.0)
    m.diffuse_color = (*color, alpha)
    m.metallic = metallic
    m.roughness = roughness
    m.use_nodes = True
    nt = m.node_tree
    nodes = nt.nodes
    links = nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.55

    tex_coord = nodes.new("ShaderNodeTexCoord")
    brick = nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.0
    brick.inputs["Scale"].default_value = 18.0
    brick.inputs["Mortar Size"].default_value = 0.025
    brick.inputs["Mortar Smooth"].default_value = 0.1
    brick.inputs["Color1"].default_value = (0.07, 0.24, 0.48, 1.0)
    brick.inputs["Color2"].default_value = (0.07, 0.24, 0.48, 1.0)
    brick.inputs["Mortar"].default_value = (0.55, 0.78, 0.96, 1.0)
    brick.inputs["Brick Width"].default_value = 0.5
    brick.inputs["Row Height"].default_value = 0.5

    links.new(tex_coord.outputs["Generated"], brick.inputs["Vector"])
    links.new(brick.outputs["Color"], bsdf.inputs["Base Color"])
    return m

# Materials
mat_wood = make_mat("WoodDesk", (0.48, 0.31, 0.17), roughness=0.52)
mat_pegboard = make_mat("Pegboard", (0.58, 0.42, 0.25), roughness=0.65)
mat_cutting = make_cutting_mat()
mat_steel = make_mat("DarkSteel", (0.16, 0.19, 0.24), roughness=0.32, metallic=0.82)
mat_chrome = make_mat("Chrome", (0.82, 0.85, 0.88), roughness=0.18, metallic=0.95)
mat_gold = make_mat("Gold", (0.95, 0.68, 0.12), roughness=0.22, metallic=0.92)
mat_copper = make_mat("Copper", (0.85, 0.42, 0.18), roughness=0.28, metallic=0.88)
mat_red = make_mat("CrimsonRed", (0.85, 0.15, 0.12), roughness=0.35, metallic=0.1)
mat_orange = make_mat("AmberOrange", (0.95, 0.48, 0.08), roughness=0.30, emission=(0.95, 0.48, 0.08), emission_strength=0.6)
mat_green = make_mat("EmeraldGreen", (0.12, 0.78, 0.46), roughness=0.30, emission=(0.12, 0.78, 0.46), emission_strength=0.5)
mat_glass = make_mat("ClearGlass", (0.75, 0.90, 1.0), roughness=0.15, metallic=0.0, alpha=0.22, transmission=0.0)
mat_glow_orb = make_mat("GlowOrb", (1.0, 0.78, 0.22), roughness=0.1, emission=(1.0, 0.72, 0.15), emission_strength=6.0)
mat_rail = make_mat("BlackRail", (0.09, 0.10, 0.12), roughness=0.4, metallic=0.65)

def add_bevel(obj, width=0.025, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments

# 2. Workbench Environment
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.25))
desk = bpy.context.active_object
desk.scale = (14.0, 9.0, 0.5)
desk.data.materials.append(mat_wood)

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.015))
mat_obj = bpy.context.active_object
mat_obj.scale = (7.2, 5.2, 0.03)
mat_obj.data.materials.append(mat_cutting)
add_bevel(mat_obj, 0.01, 1)

# Background pegboard wall
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 3.8, 3.2))
wall = bpy.context.active_object
wall.scale = (14.0, 0.2, 7.0)
wall.data.materials.append(mat_pegboard)

# Metal base frame rails on cutting mat (like LinKipiT's aluminum extrusion frame)
for y_pos in (-1.35, 1.35):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, y_pos, 0.09))
    r = bpy.context.active_object
    r.scale = (5.4, 0.14, 0.12)
    r.data.materials.append(mat_rail)
    add_bevel(r, 0.015, 1)
for x_pos in (-2.63, 2.63):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x_pos, 0, 0.09))
    r = bpy.context.active_object
    r.scale = (0.14, 2.84, 0.12)
    r.data.materials.append(mat_rail)
    add_bevel(r, 0.015, 1)

# 3. LEFT: 3D Bank Vault (Lãi suất huy động hút tiền)
vault_x = -1.75
bpy.ops.mesh.primitive_cube_add(size=1, location=(vault_x, 0.0, 0.88))
vault_body = bpy.context.active_object
vault_body.scale = (1.45, 1.45, 1.65)
vault_body.data.materials.append(mat_steel)
add_bevel(vault_body, 0.05, 2)

# Vault circular door on front (-Y face)
bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.56, depth=0.14, location=(vault_x, -0.74, 0.90), rotation=(math.radians(90), 0, 0))
vault_door = bpy.context.active_object
vault_door.data.materials.append(mat_chrome)

# Rotating vault wheel (parent empty for rotation)
wheel_empty = bpy.data.objects.new("VaultWheelPivot", None)
scene.collection.objects.link(wheel_empty)
wheel_empty.location = (vault_x, -0.84, 0.90)

bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.045, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
wheel_ring = bpy.context.active_object
wheel_ring.data.materials.append(mat_gold)
wheel_ring.parent = wheel_empty

for k in range(4):
    ang = math.radians(k * 45)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.028, depth=0.66, location=(0, 0, 0), rotation=(0, ang, 0))
    spoke = bpy.context.active_object
    spoke.data.materials.append(mat_gold)
    spoke.parent = wheel_empty

# Animate vault wheel spinning smoothly
wheel_empty.rotation_euler = (0, 0, 0)
wheel_empty.keyframe_insert(data_path="rotation_euler", frame=1)
wheel_empty.rotation_euler = (0, math.radians(540), 0)
wheel_empty.keyframe_insert(data_path="rotation_euler", frame=200)

# Stack of gold coins next to vault (rising as cash flows in)
coins = []
for i in range(6):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.22, depth=0.08, location=(vault_x - 0.55, -0.95, 0.07 + i * 0.085))
    c = bpy.context.active_object
    c.data.materials.append(mat_gold)
    c.scale = (0.001, 0.001, 0.001)
    c.keyframe_insert(data_path="scale", frame=1 + i * 28)
    c.scale = (1.0, 1.0, 1.0)
    c.keyframe_insert(data_path="scale", frame=14 + i * 28)
    coins.append(c)

# 4. CENTER: 3D Glass Liquidity Tank (Thanh khoản HOSE rơi từ 38.643 tỷ -> 15.000 tỷ)
bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.68, depth=0.16, location=(0, 0, 0.12))
tank_base = bpy.context.active_object
tank_base.data.materials.append(mat_steel)

bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.60, depth=2.10, location=(0, 0, 1.25))
tank_glass = bpy.context.active_object
tank_glass.data.materials.append(mat_glass)

bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.66, depth=0.14, location=(0, 0, 2.34))
tank_cap = bpy.context.active_object
tank_cap.data.materials.append(mat_copper)

# Liquid core inside tank (drops from 1.90 height to 0.72 height = -61%)
bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.51, depth=1.0, location=(0, 0, 0.20))
liquid = bpy.context.active_object
liquid.data.materials.append(mat_orange)
# Move origin to bottom by offsetting Z via scale+location keyframes
for fr, h in [(1, 1.92), (35, 1.92), (160, 0.74), (240, 0.74)]:
    liquid.scale = (1.0, 1.0, h)
    liquid.location = (0, 0, 0.21 + h / 2.0)
    liquid.keyframe_insert(data_path="scale", frame=fr)
    liquid.keyframe_insert(data_path="location", frame=fr)

# 5. Curved Copper Pipe connecting Liquidity Tank -> Bank Vault + Flowing Energy Orbs
curve_data = bpy.data.curves.new("FlowPipeCurve", type="CURVE")
curve_data.dimensions = "3D"
curve_data.bevel_depth = 0.085
curve_data.bevel_resolution = 6
spline = curve_data.splines.new("BEZIER")
pts = [
    Vector((0.0, 0.0, 0.60)),
    Vector((-0.55, -0.55, 0.65)),
    Vector((-1.15, -0.45, 1.25)),
    Vector((-1.75, 0.0, 1.25)),
]
spline.bezier_points.add(len(pts) - 1)
for i, p in enumerate(pts):
    bp = spline.bezier_points[i]
    bp.co = p
    bp.handle_left_type = "AUTO"
    bp.handle_right_type = "AUTO"
pipe_obj = bpy.data.objects.new("FlowPipe", curve_data)
scene.collection.objects.link(pipe_obj)
pipe_obj.data.materials.append(mat_copper)

# Flowing glowing gold orbs traveling from tank to vault along the pipe path
def sample_path(t):
    # Cubic Bezier interpolation across pts[0..3]
    u = 1.0 - t
    return (u**3) * pts[0] + 3 * (u**2) * t * pts[1] + 3 * u * (t**2) * pts[2] + (t**3) * pts[3]

for k in range(5):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.125, location=(0, 0, 0.6))
    orb = bpy.context.active_object
    orb.data.materials.append(mat_glow_orb)
    for fr in range(1, 201, 5):
        t = ((fr / 48.0) + k * 0.2) % 1.0
        orb.location = sample_path(t) + Vector((0, 0, 0.14))
        orb.keyframe_insert(data_path="location", frame=fr)

# 6. RIGHT: 3D Descending Stock Bars (T9 -> T10 -> T11 -> T12)
bar_heights = [1.85, 1.48, 1.12, 0.72]
for idx, h in enumerate(bar_heights):
    bx = 1.15 + idx * 0.42
    bpy.ops.mesh.primitive_cube_add(size=1, location=(bx, 0.0, 0.05))
    b = bpy.context.active_object
    b.data.materials.append(mat_red if idx < 3 else mat_orange)
    add_bevel(b, 0.02, 1)
    # Rise up sequentially in frames 10..90, then pulse slightly
    start_f = 10 + idx * 14
    b.scale = (0.30, 0.36, 0.05)
    b.location = (bx, 0.0, 0.06)
    b.keyframe_insert(data_path="scale", frame=start_f)
    b.keyframe_insert(data_path="location", frame=start_f)

    b.scale = (0.30, 0.36, h)
    b.location = (bx, 0.0, 0.04 + h / 2.0)
    b.keyframe_insert(data_path="scale", frame=start_f + 22)
    b.keyframe_insert(data_path="location", frame=start_f + 22)

# 7. Studio 3-Point Lighting (Warm Key + Cool Rim + Soft Fill)
def add_light(name, ltype, loc, rot_deg, energy, color, size=2.0):
    ld = bpy.data.lights.new(name=name, type=ltype)
    ld.energy = energy
    ld.color = color
    if ltype == "AREA":
        ld.size = size
    lo = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(lo)
    lo.location = loc
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    return lo

add_light("KeyLight", "AREA", (4.5, -5.5, 6.2), (48, 0, 35), 420, (1.0, 0.94, 0.86), size=3.5)
add_light("FillLight", "AREA", (-5.0, -3.5, 4.0), (55, 0, -52), 180, (0.78, 0.88, 1.0), size=4.0)
add_light("RimLight", "AREA", (0.0, 3.2, 5.0), (-45, 0, 180), 260, (1.0, 0.85, 0.65), size=3.0)

# 8. Smooth Continuous 3D Camera Flight (Track-To Target)
target = bpy.data.objects.new("CamTarget", None)
scene.collection.objects.link(target)

cam_data = bpy.data.cameras.new("MainCam")
cam_data.lens = 42
cam_data.dof.use_dof = False
cam_data.dof.focus_object = target
cam_data.dof.aperture_fstop = 4.5
cam = bpy.data.objects.new("MainCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam

track = cam.constraints.new(type="TRACK_TO")
track.target = target
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"

# Camera & target flight path (continuous, smooth, no jumps)
cam_keys = [
    (1,   (0.2,  -7.4, 4.5), (0.0,  0.0, 1.0)),   # Wide 3/4 workbench establishing
    (65,  (2.4,  -6.2, 3.6), (0.6,  0.0, 1.0)),   # Orbit right to descending stock bars
    (130, (-0.3, -5.4, 3.0), (-0.4, 0.0, 1.15)),  # Push-in on dropping glass tank & pipe
    (240, (-2.8, -5.9, 3.5), (-1.1, 0.0, 1.0)),   # Sweep left to spinning bank vault & gold
]
for fr, cloc, tloc in cam_keys:
    cam.location = cloc
    cam.keyframe_insert(data_path="location", frame=fr)
    target.location = tloc
    target.keyframe_insert(data_path="location", frame=fr)

# Render animation
bpy.ops.render.render(animation=True)
print("Blender 3D render finished:", out_dir)
