"""Starting point for 3D effects: extruded text that spins in, rendered with a transparent background.
  blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python text3d.py -- \
          --out <empty folder> --text "SALAM" [--frames 45] [--width 1080] [--height 1920] \
          [--color "#ffd21f"] [--font file.ttf] [--still 30]
Copy it into the project's work folder and change the scene to match the reference."""
import argparse, math, sys
import bpy

ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True)
ap.add_argument("--text", default="3D")
ap.add_argument("--frames", type=int, default=45)
ap.add_argument("--width", type=int, default=1080)
ap.add_argument("--height", type=int, default=1920)
ap.add_argument("--color", default="#ffd21f")
ap.add_argument("--font")
ap.add_argument("--still", type=int, help="render only this frame")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])


def linear(hex_color):
    rgb = [int(hex_color.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb] + [1.0]


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

curve = bpy.data.curves.new("title", "FONT")
curve.body = a.text
curve.align_x = curve.align_y = "CENTER"
curve.extrude, curve.bevel_depth, curve.bevel_resolution = 0.16, 0.018, 3
if a.font:
    curve.font = bpy.data.fonts.load(a.font)
title = bpy.data.objects.new("title", curve)
scene.collection.objects.link(title)
mat = bpy.data.materials.new("paint")
mat.use_nodes = True
shader = mat.node_tree.nodes["Principled BSDF"]
shader.inputs["Base Color"].default_value = linear(a.color)
shader.inputs["Metallic"].default_value = 0.25
shader.inputs["Roughness"].default_value = 0.32
curve.materials.append(mat)
bpy.context.view_layer.update()
title.rotation_euler.x = math.pi / 2  # stand upright, facing the camera on -Y

cam = bpy.data.cameras.new("cam")
cam.lens, cam.sensor_fit, cam.sensor_width = 60, "HORIZONTAL", 36
camera = bpy.data.objects.new("cam", cam)
width = max(title.dimensions.x, 0.5)
camera.location = (0, -width * 1.25 * cam.lens / cam.sensor_width, 0)  # text fills about 80% of the width
camera.rotation_euler = (math.pi / 2, 0, 0)
scene.collection.objects.link(camera)
scene.camera = camera

for name, energy, rotation in (("key", 3.2, (50, 0, -35)), ("fill", 1.1, (75, 0, 45)), ("rim", 2.5, (-40, 0, 160))):
    light = bpy.data.lights.new(name, "SUN")
    light.energy = energy
    obj = bpy.data.objects.new(name, light)
    obj.rotation_euler = [math.radians(v) for v in rotation]
    scene.collection.objects.link(obj)
world = bpy.data.worlds.new("world")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.25, 0.25, 0.28, 1)
scene.world = world

scene.frame_start, scene.frame_end = 1, a.frames
for frame, turn, size in ((1, -100, 0.15), (int(a.frames * 0.4), 12, 1.08), (int(a.frames * 0.55), -4, 1.0), (a.frames, 8, 1.0)):
    title.rotation_euler.z = math.radians(turn)
    title.scale = (size,) * 3
    title.keyframe_insert("rotation_euler", frame=max(frame, 1))
    title.keyframe_insert("scale", frame=max(frame, 1))

engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
scene.view_settings.view_transform = "Standard"  # the default AgX washes out graphic colors
r = scene.render
r.resolution_x, r.resolution_y, r.fps = a.width, a.height, 30
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
if a.still:
    scene.frame_set(a.still)
    r.filepath = f"{a.out}/f_{a.still:04d}.png"
    bpy.ops.render.render(write_still=True)
else:
    r.filepath = f"{a.out}/f_"
    bpy.ops.render.render(animation=True)
