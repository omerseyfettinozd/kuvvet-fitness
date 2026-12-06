"""KUVVET kas haritası (Z-Anatomy): ön/arka gri, kırmızı ve kas başına kimlik render'ları.
blender -b --factory-startup --python render_za.py -- <za-dl> <çıktı> [onizleme]"""
import bpy, sys, re, json, math, os
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = args[0], args[1]
PREVIEW = len(args) > 2 and args[2] == "onizleme"
os.makedirs(OUT, exist_ok=True)
RES = (420, 875) if PREVIEW else (840, 1750)

GROUPS = [
    ("quad", r"rectus femoris|vastus"),
    ("hamstring", r"biceps femoris|semitendinosus|semimembranosus"),
    ("kalca", r"gluteus (maximus|medius|minimus)|adductor (longus|brevis|magnus|minimus)|gracilis|pectineus"),
    ("kalf", r"gastrocnemius|soleus|plantaris"),
    ("karin", r"rectus abdominis|(external|internal) (abdominal )?oblique muscle|pyramidalis"),
    ("gogus", r"pectoralis major"),
    ("lat", r"latissimus dorsi|teres major"),
    ("ustsirt", r"trapezius|rhomboid|levator scapulae"),
    ("yanomuz", r"(acromial|clavicular) part of deltoid"),
    ("arkaomuz", r"spinal part of deltoid|infraspinatus|teres minor"),
    ("biceps", r"biceps brachii|brachialis|brachioradialis"),
    ("triceps", r"triceps brachii|anconeus"),
]
HIDE = r"bursa|septum|sheath|cross section|transversalis|diaphragmatic fascia|iliopsoas fascia|piriformis fascia|investing|clavipectoral|pectoral fascia|deltoid fascia|brachial fascia|antebrachial fascia|crural fascia|fascia lata|popliteal fascia|masseteric fascia|temporal fascia|cervical fascia|dorsal fascia|anterior layer of thoracolumbar|middle layer of thoracolumbar|tendinous ring|tendinous arch"
WHITE = r"tendon|aponeuros|linea alba|tract|retinacul|ligament|thoracolumbar|tendinous|epicranial"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=f"{SRC}/MuscularSystem100.fbx")
muscles = [o for o in bpy.data.objects if o.type == "MESH"]
bpy.ops.import_scene.fbx(filepath=f"{SRC}/SkeletalSystem100.fbx")
skel = [o for o in bpy.data.objects if o.type == "MESH" and o not in muscles]

def bone_keep(n):
    if re.search(r"\.(i|j|el|er|ol|or)$", n) or re.search(r"\.[eo]\d+[lr]?$", n) or n.startswith("("):
        return False
    return True
bones = [o for o in skel if bone_keep(o.name) and len(o.data.polygons) > 0]
for o in skel:
    if o not in bones:
        o.hide_render = True
shown = []
for o in muscles:
    if re.search(HIDE, o.name, re.I) or len(o.data.polygons) == 0:
        o.hide_render = True
    else:
        shown.append(o)
for o in bpy.data.objects:   # FBX'teki boş/yardımcı nesneler ve gizli bırakılmış parçalar
    if o.type == "MESH" and o.hide_get():
        o.hide_set(False)
print("GOSTERILEN", len(shown), "KEMIK", len(bones))

def clean(n):
    n = re.sub(r"\.(l|r)$", "", n).strip("()")
    n = re.sub(r"\s+muscle\b", "", n, flags=re.I)
    return n[0].upper() + n[1:]
def group_of(n):
    if re.search(r"hallucis|pollicis|bursa|arytenoid|eye|bulb", n, re.I):
        return None
    for g, rx in GROUPS:
        if re.search(rx, n, re.I):
            return g
    return None

mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in shown + bones:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c); mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
mid = (mn + mx) / 2; H = mx.z - mn.z
print("BOYUT", round(mx.x - mn.x, 3), round(mx.y - mn.y, 3), round(H, 3))

# Kas başına kimlik: R ve G 8'in katları (32x32 = 1024 kimlik), B=255 kas işareti.
meta = []
for i, o in enumerate(sorted(shown, key=lambda o: o.name), start=1):
    side = "sol" if o.name.endswith(".l") else "sag" if o.name.endswith(".r") else ""
    meta.append({"id": i, "ad": clean(o.name), "grup": group_of(o.name), "taraf": side, "beyaz": bool(re.search(WHITE, o.name, re.I))})
    o["kimlik"] = i
json.dump(meta, open(f"{OUT}/kaslar.json", "w"), ensure_ascii=False, indent=0)

rig = bpy.data.objects.new("duzenek", None); scene.collection.objects.link(rig); rig.location = mid
cam_d = bpy.data.cameras.new("kamera"); cam_d.type = "ORTHO"; cam_d.ortho_scale = H * 1.035
cam = bpy.data.objects.new("kamera", cam_d); scene.collection.objects.link(cam)
cam.parent = rig; cam.location = (0, -6, 0); cam.rotation_euler = (math.radians(90), 0, 0); scene.camera = cam

def area(name, loc, power, size, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, "AREA"); d.energy = power; d.size = size; d.color = color
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o); o.parent = rig; o.location = loc
    tc = o.constraints.new("TRACK_TO"); tc.target = rig; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
area("anahtar", (-2.0, -3.0, 1.9), 300, 1.6, (1.0, 0.96, 0.92))
area("dolgu", (2.6, -2.6, 0.3), 70, 3.0, (0.9, 0.94, 1.0))
area("kenar_sol", (-2.6, 2.2, 1.1), 260, 0.9)
area("kenar_sag", (2.6, 2.2, 0.9), 260, 0.9)
area("ust", (0, -0.4, 3.2), 70, 1.6)

world = bpy.data.worlds.new("dunya"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.008, 0.008, 0.008, 1)

def principled(name, base, rough, sss=0.0, sss_r=(1, 0.3, 0.2), coat=0.0, sheen=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = sss_r
    b.inputs["Subsurface Scale"].default_value = 0.003
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.25
    b.inputs["Sheen Weight"].default_value = sheen
    return m
MAT = {
    "gri": principled("kas_gri", (0.16, 0.16, 0.165), 0.42, 0.06, (0.5, 0.5, 0.5), coat=0.15, sheen=0.12),
    "kirmizi": principled("kas_kirmizi", (0.30, 0.012, 0.009), 0.36, 0.3, (1.0, 0.15, 0.08), coat=0.22, sheen=0.08),
    "beyaz": principled("tendon", (0.42, 0.41, 0.39), 0.32, 0.0, coat=0.25),
    "kemik": principled("kemik", (0.36, 0.34, 0.30), 0.6),
}
def set_mat(o, m):
    o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons:
        p.material_index = 0
white_ids = {m["id"] for m in meta if m["beyaz"]}

def cycles_setup():
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for t in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            if any(d.type == t for d in prefs.devices):
                break
        except Exception:
            pass
    for d in prefs.devices:
        d.use = d.type != "CPU"
    scene.cycles.device = "GPU"
    scene.cycles.samples = 64 if PREVIEW else 384
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.render.filter_size = 1.2

scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"

def to_lin(v):
    v = v / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

def render(view, kind):
    rig.rotation_euler = (0, 0, 0 if view == "on" else math.pi)
    if kind in ("gri", "kirmizi"):
        cycles_setup()
        for o in shown:
            set_mat(o, MAT["beyaz"] if o["kimlik"] in white_ids else MAT[kind])
        for o in bones:
            set_mat(o, MAT["kemik"])
    else:
        scene.render.engine = "BLENDER_WORKBENCH"
        sh = scene.display.shading; sh.light = "FLAT"; sh.color_type = "OBJECT"
        sh.show_cavity = False; sh.show_shadows = False; sh.show_object_outline = False; sh.show_specular_highlight = False
        scene.display.render_aa = "OFF"; scene.render.film_transparent = True
        scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"
        for o in shown:
            i = o["kimlik"]; o.color = (to_lin((i % 32) * 8), to_lin((i // 32) * 8), to_lin(255), 1.0)
        for o in bones:
            o.color = (0, 0, 0, 1)
    # Kimlik geçişinde dış oblik aponörozunu gizle: altındaki rectus abdominis kendi kimliğini alsın.
    for o in shown:
        n = o.name.lower()
        o.hide_render = (kind == "kimlik" and "external abdominal oblique" in n) or (kind == "kimlik2" and "abdominal oblique" in n)
    scene.render.filepath = f"{OUT}/{view}_{kind}.png"
    bpy.ops.render.render(write_still=True)
    print("YAZILDI", scene.render.filepath)

KINDS = ("kimlik2",) if len(args) > 2 and args[2] == "kimlik2" else ("gri", "kirmizi", "kimlik")
for view in ("on", "arka"):
    for kind in KINDS:
        render(view, kind)
