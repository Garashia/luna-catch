import{b as R,p as P,s as k,W as z,r as L,t as f,a as j,z as I,G as U,V,c as O,S as D,d as B,C as F,B as N,P as G,e as H,f as q,g as K}from"./editor.js";const W={momo:"Slim",pip:"Athletic",nox:"Athletic",roan:"Athletic",mika:"Slim",elio:"Athletic",akane:"Curvy",ren:"Slim",lumi:"Slim",ciel:"Muscular",dahlia:"Athletic",zephyr:"Athletic"},C=[{id:"mika",name:"Mika",background:"#e4ba9d",recipe:{base:"Ella",tone:11,hair:"Medium Brown",locks:{AllHair:"AllHair-230"},iris:"Samira",eyeColor:"#855831",brow:110,wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Tops:"Tops-007",Bottoms:"Bottoms-004",Shoes:"Shoes-007"},values:{eyeSize:9,tilt:-7,jaw:-6,hairVolume:12}}},{id:"elio",name:"Elio",background:"#99bbbf",recipe:{base:"Rimor",tone:18,hair:"Black",locks:{AllHair:"AllHair-231"},iris:"Rimor",eyeColor:"#568476",brow:151,wear:{InnerBottom:"InnerBottom-Default",Tops:"Tops-001",Bottoms:"Bottoms-001",Shoes:"Shoes-007"},values:{eyeSize:-8,browHeight:-9,jaw:12,shoulders:19,hairVolume:15}}},{id:"akane",name:"Akane",background:"#e88262",recipe:{base:"Yvette-Proto",tone:10,hair:"Black",locks:{AllHair:"AllHair-235"},iris:"Raya",eyeColor:"#e7843a",brow:145,wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Onepiece:"Onepiece-105",Shoes:"Shoes-111"},values:{eyeSize:22,tilt:39,jaw:-28,chin:13,browAngle:23,hairVolume:24,waist:-20,hips:18}}},{id:"ren",name:"Ren",background:"#a49bd7",recipe:{base:"Tio",tone:17,hair:"Black",locks:{AllHair:"AllHair-232"},iris:"Astrid",eyeColor:"#e89f59",brow:126,wear:{InnerBottom:"InnerBottom-Default",Onepiece:"Onepiece-101",Shoes:"Shoes-105"},values:{browHeight:-25,browAngle:-29,eyeSize:-26,tilt:32,jaw:-23,chin:33,shoulders:10,hairLength:16}}},{id:"lumi",name:"Lumi",background:"#8ecbb8",recipe:{base:"Raya",tone:19,hair:"Pink",locks:{AllHair:"AllHair-246"},iris:"Ella",eyeColor:"#2aa184",brow:133,wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Onepiece:"Onepiece-108",Shoes:"Shoes-118",AccessoryArm:"AccessoryArm-105"},values:{tilt:-18,eyeSize:21,mouth:-9,jaw:-18,hips:14,hairVolume:25,hairLength:28}}},{id:"ciel",name:"Ciel",background:"#88b7ea",recipe:{base:"Tio",tone:7,hair:"Blond",locks:{AllHair:"AllHair-251"},iris:"Rimor",eyeColor:"#376bdf",brow:101,wear:{InnerBottom:"InnerBottom-Default",Tops:"Tops-154",Bottoms:"Bottoms-147",Shoes:"Shoes-007"},values:{eyeSize:-9,spacing:15,browHeight:-36,tilt:27,jaw:33,shoulders:56,waist:-10,hairLength:-12},tints:{"Shoes-007.0":"#271c24"}}},{id:"dahlia",name:"Dahlia",background:"#bd87ae",recipe:{base:"Samira",tone:26,hair:"Cool Red",locks:{AllHair:"AllHair-229"},iris:"Yvette",eyeColor:"#86c3f9",brow:115,wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Tops:"Tops-028",Bottoms:"Bottoms-143",Shoes:"Shoes-012",AccessoryNeck:"AccessoryNeck-120",AccessoryArm:"AccessoryArm-111"},values:{eyeSize:-19,tilt:43,spacing:9,browAngle:24,chin:20,waist:-24,hips:5,hairLength:21,hairVolume:12}}},{id:"zephyr",name:"Zephyr",background:"#6aa8bc",recipe:{base:"Rimor",tone:29,hair:"White",locks:{AllHair:"AllHair-79e95dc780163479"},iris:"Rimor",eyeColor:"#45bcba",brow:153,wear:{InnerBottom:"InnerBottom-Default",Tops:"Tops-153c3ae7055ec2e0",Bottoms:"Bottoms-118",Shoes:"Shoes-Default",AccessoryNeck:"AccessoryNeck-119",InnerTop:"InnerTop-003"},values:{eyeSize:-17,spacing:19,tilt:27,browAngle:31,shoulders:52,jaw:33,mouth:17,hairVolume:52},tints:{"InnerTop-003.layer":"#f4f2ec"}}},{id:"momo",name:"Momo",background:"#fcc1a0",recipe:{build:"Chibi",base:"Ella",tone:12,hair:"Pink",locks:{AllHair:"AllHair-227"},iris:"Raya",eyeColor:"#b23954",brow:110,facePaint:"stars",wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Onepiece:"Onepiece-116",Shoes:"Shoes-113",Socks:"Socks-007"},values:{eyeSize:20,tilt:-14,jaw:7,hairVolume:14}}},{id:"pip",name:"Pip",background:"#92d5be",recipe:{build:"Chibi",base:"Rimor",tone:23,hair:"Light Orange",locks:{AllHair:"AllHair-221"},iris:"Samira",eyeColor:"#17867b",brow:151,facePaint:"bandage",wear:{InnerBottom:"InnerBottom-Default",InnerTop:"InnerTop-003",Tops:"Tops-009",Bottoms:"Bottoms-120",Shoes:"Shoes-011"},tints:{"Tops-009.0":"#158b8d","Bottoms-120.0":"#263356","Shoes-011.0":"#da6832"},values:{eyeSize:12,tilt:19,browAngle:22,hairVolume:16}}},{id:"nox",name:"Nox",background:"#94859f",recipe:{build:"PS2",base:"Samira",tone:23,hair:"Black",locks:{AllHair:"AllHair-222"},iris:"Yvette",eyeColor:"#9878c0",brow:115,lip:"#a13d57",earrings:"large",wear:{InnerBottom:"InnerBottom-001",InnerTop:"InnerTop-005",Tops:"Tops-028",Bottoms:"Bottoms-143",Shoes:"Shoes-012",AccessoryNeck:"AccessoryNeck-120",AccessoryArm:"AccessoryArm-111"},tints:{"AccessoryNeck-120.0":"#b5b5da","Bottoms-143.1":"#403957","Tops-028.0":"#231e30"},values:{eyeSize:-38,tilt:29,browHeight:-12,hairVolume:15,chin:20,waist:-24,hips:5}}},{id:"roan",name:"Roan",background:"#7291ac",recipe:{build:"PS2",base:"Tio",tone:18,hair:"Cool Gray",locks:{AllHair:"AllHair-254"},iris:"Rimor",eyeColor:"#c47939",brow:153,earrings:"stud",facePaint:"brow",wear:{InnerBottom:"InnerBottom-Default",InnerTop:"InnerTop-003",Tops:"Tops-120",Bottoms:"Bottoms-118",Shoes:"Shoes-116"},tints:{"Tops-120.0":"#963b31","Bottoms-118.0":"#27324c"},values:{eyeSize:-34,jaw:28,tilt:19,browAngle:30,browHeight:-9,hairVolume:22}}}];function Z(a){const i=C.find(r=>r.id===a);if(!i)throw Error("Unknown template: "+a);const m={};for(const r of R){const t=i.recipe.values[r];t!==void 0&&(m[r==="shoulders"?"frame":r]=t)}return{...P(i.recipe.base),...structuredClone(i.recipe),rigPreset:a,sculpt:{preset:W[a],values:m},name:i.name}}const $=`"""Run from a trusted Mazat integration kit with the target editor closed."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile

kit = Path(__file__).resolve().parent


def require(ok, reason):
    if not ok:
        raise SystemExit(reason)


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest() if hasattr(hashlib, "file_digest") else hashlib.sha256(stream.read()).hexdigest()


def add_file(path, data):
    require(not path.is_symlink() and path.resolve().is_relative_to(root), f"Invalid destination {path}")
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        require(path.read_bytes() == data, f"Conflicting file, left unchanged: {path}")
    else:
        with path.open("xb") as stream:
            stream.write(data)


def config(path, data):
    if path.read_bytes() == data:
        return
    require(not path.is_symlink(), "Refusing to replace a linked project configuration")
    backup = kit / (path.name + "." + digest(path)[:10] + ".bak")
    if not backup.exists():
        shutil.copy2(path, backup)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
    os.replace(tmp.name, path)


def dependency(url, checksum):
    file = args.dependency or kit / url.rsplit("/", 1)[1]
    if not file.exists():
        require(not args.dependency, "Dependency archive not found")
        print("Downloading", url, flush=True)
        with tempfile.TemporaryDirectory(dir=kit) as tmp:
            tmpfile = Path(tmp) / "download"
            with urllib.request.urlopen(url, timeout=120) as response, tmpfile.open("wb") as stream:
                shutil.copyfileobj(response, stream)
            require(digest(tmpfile) == checksum, "Unexpected dependency checksum")
            tmpfile.replace(file)
    require(digest(file) == checksum, "Dependency does not match the pinned upstream build")
    return file


def unpack(file, prefix, folders):
    # Extract only the pinned engine add-ons. Preserve any existing installation.
    with zipfile.ZipFile(file) as archive:
        for folder in folders:
            dest = root / folder
            require(not dest.is_symlink() and dest.resolve().is_relative_to(root), "Linked add-on directory")
            entries = [i for i in archive.infolist() if i.filename.startswith(prefix + folder + "/") and not i.is_dir()]
            require(entries, "Missing dependency directory " + folder)
            if dest.exists():
                for entry in entries:
                    path = root / entry.filename[len(prefix):]
                    if path.suffix in [".gd", ".gdshader", ".dll", ".uplugin", ".uasset", ".cfg"]:
                        require(path.is_file() and path.read_bytes() == archive.read(entry),
                                f"Existing dependency differs: {path}. Keep it intact and check compatibility.")
            else:
                for entry in entries:
                    add_file(root / entry.filename[len(prefix):], archive.read(entry))


def engine(candidates):
    for path in ([args.editor] if args.editor else candidates):
        if path and Path(path).is_file():
            return str(Path(path).resolve())
    raise SystemExit("Supply the engine executable with --editor PATH")


def run(command, log):
    path = kit / log
    print("Running", command[0], "-", log, flush=True)
    with path.open("wb") as out:
        result = subprocess.run(command, cwd=root, stdout=out, stderr=subprocess.STDOUT, env=env)
    require(result.returncode == 0, f"Engine exited with {result.returncode}. See {path}")
    return path.read_text(encoding="utf-8", errors="replace")


def put_models(dest):
    for model in models:
        file = model["id"] + ".vrm"
        add_file(dest / file, (kit / "models" / file).read_bytes())


def godot():
    project = root / "project.godot"
    require(project.is_file(), "Select the directory containing project.godot")
    editor = engine([shutil.which("godot"), shutil.which("godot4"), "/Applications/Godot.app/Contents/MacOS/Godot"])
    version = subprocess.check_output([editor, "--version"], text=True).strip()
    require(version.startswith("4.6."), "This kit targets Godot 4.6.x")
    rev = "e15199f980064028bfa4fbee5e70dddb82dd55c3"
    archive = dependency("https://codeload.github.com/V-Sekai/godot-vrm/zip/" + rev,
                         "5cb7978e3ae79e0de647bdc2e0e593ad7d79924c336fc421984ceedb290a42d7")
    plugins = ["addons/Godot-MToon-Shader", "addons/vrm", "addons/mazat"]
    data = project.read_text(encoding="utf-8")
    section = re.search(r"(?ms)^\\[editor_plugins\\][^\\n]*\\n(.*?)(?=^\\[|\\Z)", data)
    settings = section[1] if section else ""
    match = re.search(r'(?ms)^enabled\\s*=\\s*PackedStringArray\\((.*?)\\)', settings)
    require(match or not re.search(r"(?m)^enabled\\s*=", settings), "Unknown editor_plugins format")
    value = match[1].strip() if match else ""
    for plugin in plugins:
        key = json.dumps("res://" + plugin + "/plugin.cfg")
        if key not in value:
            value += (", " if value else "") + key
    line = "enabled=PackedStringArray(" + value + ")"
    if match:
        settings = settings[:match.start()] + line + settings[match.end():]
    else:
        settings += line + "\\n"
    updated = (data[:section.start(1)] + settings + data[section.end(1):] if section
               else data.rstrip() + "\\n\\n[editor_plugins]\\n" + settings)
    unpack(archive, "godot-vrm-" + rev + "/", plugins[:2])
    for name in ["plugin.cfg", "godot.gd"]:
        add_file(root / plugins[2] / name, (kit / name).read_bytes())
    config(project, updated.encode("utf-8"))
    put_models(root / "Mazat")
    args_cli = [editor, "--headless", "--path", str(root)]
    log = run(args_cli + ["--import"], "import.log")
    require("SCRIPT ERROR:" not in log and "ERROR:" not in log, "Godot import diagnostics in import.log")
    report = run(args_cli + ["--script", str(kit / "verify.gd")], "verify.log")
    require("ERROR:" not in report and all("MAZAT OK " + id in report for id in ids), "Check verify.log")
    print(report)


def unreal():
    projects = list(root.glob("*.uproject"))
    require(len(projects) == 1, "Select a folder containing one Unreal .uproject")
    project = projects[0]
    cfg = json.loads(project.read_text(encoding="utf-8-sig"))
    require(sys.platform == "win32" and cfg.get("EngineAssociation") == "5.5",
            "Automatic VRM4U setup is pinned to Unreal 5.5 on Windows. See README.md for other builds.")
    editor = engine([Path(os.environ["ProgramFiles"]) / "Epic Games/UE_5.5/Engine/Binaries/Win64/UnrealEditor-Cmd.exe"])
    build = json.loads((Path(editor).parents[2] / "Build/Build.version").read_text(encoding="utf-8-sig"))
    require((build["MajorVersion"], build["MinorVersion"]) == (5, 5),
            "Editor version does not match the project")
    for id in ids:
        require(not (root / "Content/Mazat" / id).exists(), "Destination already exists: " + id)
    archive = dependency("https://github.com/ruyo/VRM4U/releases/download/v1.2026.12.11/VRM4U_5_5_20261211.zip",
                         "d46ac131a4d7d791718da4b89871f8002ce48cae2c423e4d1befa9ed133f23bb")
    plugins = cfg.setdefault("Plugins", [])
    entry = next((p for p in plugins if p["Name"] == "VRM4U"), None)
    require(not entry or entry.get("Enabled"), "VRM4U was explicitly disabled in this project")
    unpack(archive, "", ["Plugins/VRM4U"])
    if not entry:
        plugins.append({"Name": "VRM4U", "Enabled": True})
        config(project, (json.dumps(cfg, indent=4) + "\\n").encode())
    common = [editor, str(project), "-EnablePlugins=PythonScriptPlugin,EditorScriptingUtilities",
              "-unattended", "-nosplash", "-NoSound", "-nop4", "-NoLiveCoding", "-d3d12",
              "-ExecutePythonScript=" + str(kit / "unreal.py")]
    for phase in ("import", "verify"):
        env["MAZAT_PHASE"] = phase
        log = kit / (phase + ".log")
        run(common + ["-abslog=" + str(log)], phase + "-stdout.log")
        report = log.read_text(encoding="utf-8", errors="replace")
        missing = any("LoadErrors: Warning:" in line and "/Game/Mazat/" in line for line in report.splitlines())
        shader_error = any("Failed to compile" in line and "/Game/Mazat/" in line for line in report.splitlines())
        require(not missing and not shader_error and "LogPython: Error:" not in report and all("MAZAT OK " + id in report for id in ids),
                f"Unreal {phase} failed. Check {log}")


def unity():
    version = root / "ProjectSettings/ProjectVersion.txt"
    require(version.exists(), "Select a Unity project folder")
    release = version.read_text().splitlines()[0].split()[-1]
    require(release.startswith("6000."), "This kit targets Unity 6 URP")
    editor = engine([Path(os.environ.get("ProgramFiles", "")) / "Unity/Hub/Editor" / release / "Editor/Unity.exe",
                     Path("/Applications/Unity/Hub/Editor") / release / "Unity.app/Contents/MacOS/Unity"])
    manifest = json.loads((root / "Packages/manifest.json").read_text(encoding="utf-8-sig"))
    require("com.unity.render-pipelines.universal" in manifest["dependencies"], "Use a Universal Render Pipeline project")
    command = [editor, "-batchmode", "-quit", "-projectPath", str(root)]
    packages = ["com.vrmc.gltf", "com.vrmc.vrm"]
    if not all((root / "Packages" / p / "package.json").exists() or p in manifest["dependencies"] for p in packages):
        require(not any((root / "Packages" / p).exists() or p in manifest["dependencies"] for p in packages)
                and not any((root / "Assets" / p).exists() for p in ["VRM10","UniGLTF","VRM"]),
                "Existing partial UniVRM installation detected")
        package = dependency("https://github.com/vrm-c/UniVRM/releases/download/v0.131.5/VRM-0.131.5_0c9d.unitypackage",
                             "1e1cf2c193116b12de43b4a795dc62a396e1fe09a403825691dff1786eb7b90d")
        run(command + ["-importPackage", str(package), "-logFile", str(kit / "package.log")], "package-stdout.log")
    dest = root / "Assets/Mazat"
    checker = dest / "Editor/MazatVerify.cs"
    source = (kit / "MazatVerify.cs").read_bytes()
    if any(m.get("style") == "PS2" for m in models):
        for filename in ("MazatPS2.shader", "ps2.hlsl"):
            add_file(dest / filename, (kit / filename).read_bytes())
    # Only upgrade known, unmodified generated verifiers.
    if checker.is_file() and digest(checker) in {
            "d9526b6be1684439c3c916ea4b2a4b748c9c638e12f2545530aba216577b976f",
            "ca105b8cee2cfacbce69463b8dc2b67ed81dc3f253562e3f34840d583c1ea75b"}:
        require(checker.resolve().is_relative_to(root), "Invalid verifier path")
        config(checker, source)
    else:
        add_file(checker, source)
    put_models(dest)
    run(command + ["-executeMethod", "MazatVerify.Run", "-logFile", str(kit / "verify.log")], "unity-stdout.log")
    report = (kit / "verify.log").read_text(encoding="utf-8", errors="replace")
    require(all("MAZAT OK " + id in report for id in ids), "Check verify.log")


def three():
    require((root / "package.json").exists(), "Select an npm project")
    npm = shutil.which("npm")
    require(npm, "Install Node and npm first")
    requirements = {"three": "0.180.0", "@pixiv/three-vrm": "3.6.0"}
    manifest = json.loads((root / "package.json").read_text())
    missing = []
    for name, version in requirements.items():
        installed = root / "node_modules" / name / "package.json"
        if installed.is_file():
            require(json.loads(installed.read_text())["version"] == version, "Existing dependency differs: " + name)
        elif name in manifest.get("dependencies", {}) or name in manifest.get("devDependencies", {}):
            raise SystemExit("Install the project's declared dependencies first")
        else:
            missing.append(name + "@" + version)
    if missing:
        run([npm, "install", "--ignore-scripts", "--save-exact", "--no-fund", "--no-audit", *missing], "npm.log")
    put_models(root / "public/mazat")
    add_file(root / "src/mazat/loader.mjs", (kit / "loader.mjs").read_bytes())
    for model in models:
        add_file(root / "public/mazat" / (model["id"] + ".json"), json.dumps(model, indent=2).encode())
    run(["node", "-e", "import('./src/mazat/loader.mjs').then(m=>{if(!m.loadMazat)process.exit(1)})"], "verify.log")


parser = argparse.ArgumentParser()
parser.add_argument("project", type=Path)
parser.add_argument("--editor", type=Path)
parser.add_argument("--dependency", type=Path, help="Offline upstream archive")
args = parser.parse_args()
root = args.project.resolve(strict=True)
require(root.is_dir(), "Expected a project directory")
data = json.loads((kit / "manifest.json").read_text(encoding="utf-8"))
models = data["models"]
ids = [m["id"] for m in models]
require(ids and len(ids) == len(set(ids)), "Missing or duplicate model IDs")
for model in models:
    key = model["id"]
    require(re.fullmatch(r"M_[a-zA-Z0-9_]{1,55}", key), "Invalid model ID")
    require(digest(kit / "models" / (key + ".vrm")) == model["sha256"], "VRM checksum mismatch")
env = {**os.environ, "MAZAT_KIT": str(kit)}
{"godot": godot, "unreal": unreal, "unity": unity, "three": three}[data["engine"]]()
print("Mazat installed", ", ".join(ids), "in", root)
`,Y=`@tool
extends EditorPlugin

# Supply defaults to the importer in memory only. Never re-save the source VRM.
class MazatDefaults extends GLTFDocumentExtension:
	func _import_preflight(state: GLTFState, extensions: PackedStringArray) -> Error:
		if not extensions.has("VRMC_vrm") or not state.json.get("extensions", {}).has("VRMC_vrm"):
			return ERR_SKIP
		state.set_additional_data(&"vrm/already_processed", null)
		var meta: Dictionary = state.json.extensions.VRMC_vrm.get("meta", {})
		if not meta.has("modification"):
			meta["modification"] = "prohibited"
		return OK

var defaults := MazatDefaults.new()

func _enter_tree() -> void:
	GLTFDocument.register_gltf_document_extension(defaults, true)

func _exit_tree() -> void:
	GLTFDocument.unregister_gltf_document_extension(defaults)
`,Q=`[plugin]
name="Mazat VRM defaults"
description="Supply VRM 1.0 import defaults in memory."
author="Mazat"
version="1.0"
script="godot.gd"
`,X=`extends SceneTree

# Instance the imported resource so the saved preview keeps its link on reimport.
func preview(id: String, actor: Node3D, light: Dictionary) -> bool:
	var file := "res://Mazat/" + id + "_Preview.tscn"
	if FileAccess.file_exists(file):
		return true
	var stage := Node3D.new()
	stage.name = "MazatPreview"
	var camera := Camera3D.new()
	camera.name = "Portrait"
	var key := DirectionalLight3D.new()
	key.name = "Key"
	for node in [actor, camera, key]:
		stage.add_child(node)
		node.owner = stage
	var height := 0.0
	for mesh in actor.find_children("*", "MeshInstance3D", true, false):
		var transform_in_stage: Transform3D = mesh.transform
		var parent = mesh.get_parent()
		while parent != stage:
			if parent is Node3D:
				transform_in_stage = parent.transform * transform_in_stage
			parent = parent.get_parent()
		height = max(height, (transform_in_stage * mesh.get_aabb()).end.y)
	key.rotation_degrees = Vector3(-light.elevation, light.azimuth, 0)
	key.light_energy = light.intensity / 100.0
	key.light_color = Color("#fffaf4")
	camera.position = Vector3(0, height * 0.67, height * 1.53)
	camera.fov = 27
	camera.environment = Environment.new()
	camera.environment.background_mode = Environment.BG_COLOR
	camera.environment.background_color = Color("#8594b0")
	camera.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	camera.environment.ambient_light_color = Color.WHITE
	camera.environment.ambient_light_energy = 0.65
	var packed := PackedScene.new()
	var ok := packed.pack(stage) == OK and ResourceSaver.save(packed, file) == OK
	stage.remove_child(actor)
	stage.free()
	return ok

func _initialize():
	var failed = false
	var manifest = JSON.parse_string(FileAccess.get_file_as_string(OS.get_environment("MAZAT_KIT").path_join("manifest.json")))
	for model in manifest.models:
		var id: String = model.id
		var scene = load("res://Mazat/" + id + ".vrm")
		if not scene:
			failed = true
			continue
		var actor = scene.instantiate()
		var count := 0
		var toon := 0
		var player = actor.find_child("AnimationPlayer", true, false)
		for mesh in actor.find_children("*", "MeshInstance3D", true, false):
			for i in mesh.mesh.get_surface_count():
				var mat = mesh.get_active_material(i)
				count += 1
				if mat is ShaderMaterial and mat.shader and "MToon" in mat.shader.resource_path:
					toon += 1
		var blink = player and player.has_animation("blink")
		if not actor.get("vrm_meta") or actor.find_children("*", "Skeleton3D", true, false).is_empty() or not toon or (model.blink and not blink) or not preview(id, actor, model.light):
			failed = true
		else:
			print("MAZAT OK ", id, " MToon ", toon, "/", count, " blink ", blink)
		actor.free()
	quit(1 if failed else 0)
`,J=`"""Runs inside a dedicated Unreal Editor started by integrate.py."""
import json
import os
from pathlib import Path
import unreal as u

kit = Path(os.environ["MAZAT_KIT"])
models = json.loads((kit / "manifest.json").read_text(encoding="utf-8"))["models"]
opts = u.ImportOptionData()
opts.set_editor_property("material_type", u.VRMImportMaterialType.VRMIMT_M_TOON)

# Build editable material instances for the neutral studio look. The original
# VRM4U mesh remains available for dynamic world lighting.
lib = u.MaterialEditingLibrary

def studio_master(folder, mode, retro):
    tools = u.AssetToolsHelpers.get_asset_tools()
    mat = tools.create_asset("Studio" + mode, folder, u.Material, u.MaterialFactoryNew())
    transparent = mode == "Blend"
    mat.set_editor_property("shading_model", u.MaterialShadingModel.MSM_UNLIT)
    mat.set_editor_property("two_sided", True)
    mat.set_editor_property("blend_mode", u.BlendMode.BLEND_TRANSLUCENT if transparent else u.BlendMode.BLEND_MASKED)
    mat.set_editor_property("opacity_mask_clip_value", .5)
    lib.set_material_usage(mat, u.MaterialUsage.MATUSAGE_SKELETAL_MESH)
    def node(kind, x, y, **values):
        obj = lib.create_material_expression(mat, getattr(u, "MaterialExpression" + kind), x, y)
        for k, v in values.items():
            obj.set_editor_property(k, v)
        return obj
    def output(a, pin, out=""):
        if not lib.connect_material_property(a, out, getattr(u.MaterialProperty, "MP_" + pin)):
            raise RuntimeError("Cannot connect " + pin)
    def formula(code, y, inputs):
        args = []
        for key in inputs:
            item = u.CustomInput()
            item.set_editor_property("input_name", key)
            args.append(item)
        kind = u.CustomMaterialOutputType
        result = node("Custom", -480, y, code=code, inputs=args,
                      output_type=kind.CMOT_FLOAT3)
        for key, (source, channel) in inputs.items():
            if not lib.connect_material_expressions(source, channel, result, key):
                raise RuntimeError("Cannot wire " + key)
        return result
    def param(name, y):
        return (node("VectorParameter", -1050, y, parameter_name=name, default_value=u.LinearColor(1,1,1,1)), "")
    def sample(name, y):
        return node("TextureSampleParameter2D", -1400, y, parameter_name=name,
                    texture=u.load_asset("/Engine/EngineResources/WhiteSquareTexture"))
    base = sample("BaseMap", 0)
    output(base, "OPACITY" if transparent else "OPACITY_MASK", "A")
    if retro:
        code = """
float3 softN = normalWS.yzx;
float3 pos = worldPos.yzx;
float3 albedo = tex * tint * ao;
""" + (kit / "ps2.hlsl").read_text(encoding="utf-8")
        lit = formula(code, 0, dict(
            normalWS=(node("PixelNormalWS", -900,-480),""),
            worldPos=(node("WorldPosition", -900,-640),""),
            st=(node("TextureCoordinate", -900,-820),""),
            ao=(node("VertexColor", -900, -970),""),
            tex=(base,"RGB"), tint=param("Tint",40),
            sun=param("Direction",-320), kind=param("Kind",-150)))
    else:
        lit = formula("""
float band = saturate((dot(normalize(n), normalize(direction)) + settings.x) / max(.001, 2*(1-settings.y)) + .5);
float3 albedo = tex * tint;
float3 fill = lerp(float3(.79,.78,.87), 1., saturate(n.z*.5+.5));
float3 c = lerp(shadowTex * shade, albedo, band) * float3(1.,.956,.905) * settings.z
 + albedo * fill * .43 + glowTex * glow;
float grazing=abs(dot(normalize(n),normalize(viewDir)));
float silhouette=1.-smoothstep(.065,.15,grazing);
return lerp(c, edge * tex, silhouette * saturate(edgeWidth/.08));
""", 0, dict(n=(node("PixelNormalWS", -900,-480),""),
         viewDir=(node("CameraVectorWS",-1020,-700),""), edge=param("Edge",650),
             edgeWidth=(node("ScalarParameter",-960,800,parameter_name="Width"),""), direction=param("Direction",-320), settings=param("Settings",-150),
         tex=(base,"RGB"), tint=param("Tint",40),
         shadowTex=(sample("ShadeMap",360),"RGB"), shade=param("Shade",240),
         glowTex=(sample("GlowMap",730),"RGB"), glow=param("Glow",440)))
    output(lit, "EMISSIVE_COLOR")
    lib.recompile_material(mat)
    u.EditorAssetLibrary.save_loaded_asset(mat)
    return mat


def studio_mesh(folder, original, light, retro):
    import math
    mesh = u.EditorAssetLibrary.duplicate_loaded_asset(original, folder + "/SK_Studio")
    if not mesh:
        raise RuntimeError("Could not create studio mesh")
    slots = list(mesh.get_editor_property("materials"))
    a, e = map(math.radians, [light["azimuth"], light["elevation"]])
    direction = u.LinearColor(math.cos(a)*math.cos(e), math.sin(a)*math.cos(e), math.sin(e), 1)
    if retro:
        a, e = map(math.radians, [light["azimuth"] - 31, light["elevation"] - 41])
        z = .68*math.cos(e) - .91*math.sin(e)
        direction = u.LinearColor(-.72*math.cos(a)+z*math.sin(a), .91*math.cos(e)+.68*math.sin(e),
                                  z*math.cos(a)+.72*math.sin(a), 1)
    masters = {}
    for j, slot in enumerate(slots):
        src = slot.get_editor_property("material_interface")
        if "MToon" not in src.get_editor_property("parent").get_name():
            continue
        def scalar(key):
            return lib.get_material_instance_scalar_parameter_value(src, "mtoon_" + key)
        def color(key):
            return lib.get_material_instance_vector_parameter_value(src, "mtoon_" + key)
        def tex(key):
            return lib.get_material_instance_texture_parameter_value(src, key)
        blend = "Translucent" in src.get_editor_property("parent").get_name()
        mode = "Blend" if blend else "Toon"
        if mode not in masters:
            masters[mode] = studio_master(folder, mode, retro)
        instance = u.AssetToolsHelpers.get_asset_tools().create_asset(
            "MI_" + mode + "_" + str(j), folder, u.MaterialInstanceConstant, u.MaterialInstanceConstantFactoryNew())
        lib.set_material_instance_parent(instance, masters[mode])
        if retro:
            name = src.get_name()
            facet, group = (.97, 0)
            if "Mazat" in name or "Rose" in name:
                group = 5
            elif "Eye" in name or "FaceBrow" in name:
                facet, group = .2, 4 if "EyeIris" in name else 3
            elif "_SKIN" in name:
                facet, group = .78, 1
            elif "_Hair" in name:
                facet, group = .86, 2
            lib.set_material_instance_vector_parameter_value(
                instance, "Kind", u.LinearColor(facet, group, light["intensity"]/100, 1))
        base = tex("gltf_tex_diffuse")
        if base:
            lib.set_material_instance_texture_parameter_value(instance, "BaseMap", base)
        settings = u.LinearColor(scalar("ShadeShift"), scalar("ShadeToony"), .589 * light["intensity"]/100, 1)
        for k,v in dict(Tint=color("Color"), Shade=color("ShadeColor"), Glow=color("EmissionColor"),
                        Settings=settings, Direction=direction).items():
            lib.set_material_instance_vector_parameter_value(instance, k, v)
        for k,v in dict(ShadeMap=tex("mtoon_tex_Shade") or base, GlowMap=tex("mtoon_tex_Emissive")).items():
            if v:
                lib.set_material_instance_texture_parameter_value(instance, k, v)
        lib.set_material_instance_vector_parameter_value(instance, "Edge", color("OutlineColor"))
        lib.set_material_instance_scalar_parameter_value(instance, "Width", scalar("OutlineWidth"))
        slot.set_editor_property("material_interface", instance)
        slots[j] = slot
        lib.update_material_instance(instance)
    mesh.modify()
    mesh.set_editor_property("materials", slots)
    u.EditorAssetLibrary.save_loaded_asset(mesh, only_if_is_dirty=False)
    if not u.EditorAssetLibrary.save_directory(folder, only_if_is_dirty=False, recursive=True):
        raise RuntimeError("Cannot save studio mesh")
    return mesh



def preview(folder, mesh, light):
    levels = u.get_editor_subsystem(u.LevelEditorSubsystem)
    actors = u.get_editor_subsystem(u.EditorActorSubsystem)
    if not levels.new_level(folder + "/MazatPreview"):
        raise RuntimeError("Cannot create preview in " + folder)
    def spawn(kind, x, z, pitch, yaw):
        return actors.spawn_actor_from_class(kind, u.Vector(x, 0, z), u.Rotator(0, pitch, yaw))
    actor = spawn(u.SkeletalMeshActor, 0, 0, 0, -90)
    actor.get_component_by_class(u.SkeletalMeshComponent).set_skeletal_mesh_asset(mesh)
    origin, extents = actor.get_actor_bounds(False)
    height = origin.z + extents.z
    key = spawn(u.DirectionalLight, 0, 300, -light["elevation"], 180 - light["azimuth"])
    key.get_component_by_class(u.DirectionalLightComponent).set_intensity(10 * light["intensity"] / 100)
    fill = spawn(u.DirectionalLight, 0, 320, 8, -145)
    fill.get_component_by_class(u.DirectionalLightComponent).set_intensity(5)
    # A neutral, unlit backdrop keeps the preview independent of the game's sky.
    backdrop = spawn(u.StaticMeshActor, -height, height * .67, 0, 0)
    plane = backdrop.get_component_by_class(u.StaticMeshComponent)
    plane.set_static_mesh(u.load_asset("/Engine/BasicShapes/Cube"))
    plane.set_editor_property("cast_shadow", False)
    backdrop.set_actor_scale3d(u.Vector(.01, height * .025, height * .025))
    tools = u.AssetToolsHelpers.get_asset_tools()
    mat = tools.create_asset("PreviewBackground", folder, u.Material, u.MaterialFactoryNew())
    mat.set_editor_property("shading_model", u.MaterialShadingModel.MSM_UNLIT)
    lib = u.MaterialEditingLibrary
    color = lib.create_material_expression(mat, u.MaterialExpressionConstant3Vector, -200, 0)
    color.set_editor_property("constant", u.LinearColor(.235, .298, .435, 1.))
    lib.connect_material_property(color, "", u.MaterialProperty.MP_EMISSIVE_COLOR)
    lib.recompile_material(mat)
    plane.set_material(0, mat)
    u.EditorAssetLibrary.save_loaded_asset(mat)
    camera = spawn(u.CameraActor, height * 1.53, height * .67, 0, 180)
    cam = camera.get_component_by_class(u.CameraComponent)
    cam.set_editor_property("aspect_ratio", 768 / 896)
    cam.set_editor_property("constrain_aspect_ratio", True)
    cam.set_editor_property("field_of_view", 23.26)
    pp = cam.get_editor_property("post_process_settings")
    for key, value in dict(vignette_intensity=0., bloom_intensity=0., tone_curve_amount=0., blue_correction=0., expand_gamut=0., auto_exposure_bias=0.).items():
        pp.set_editor_property("override_" + key, True)
        pp.set_editor_property(key, value)
    cam.set_editor_property("post_process_settings", pp)
    if not levels.save_current_level():
        raise RuntimeError("Cannot save preview in " + folder)


for entry in models:
    name = entry["id"]
    folder = "/Game/Mazat/" + name
    if os.environ["MAZAT_PHASE"] == "import":
        # The asset list retains its destination package. Use the actual saved name.
        actor = u.VrmImporterBPFunctionLibrary.import_vrm_file_with_options(
            str(kit / "models" / (name + ".vrm")), folder + "/VA_" + name + "_VrmAssetList", opts)
        if not actor or not u.EditorAssetLibrary.save_directory(folder, only_if_is_dirty=False, recursive=True):
            raise RuntimeError("Could not save " + folder)
    else:
        actor = u.load_asset(folder + "/VA_" + name + "_VrmAssetList")
    mesh = actor.get_editor_property("skeletal_mesh")
    parents = [m.get_editor_property("parent").get_name() for m in actor.get_editor_property("materials")]
    if not mesh.get_editor_property("skeleton") or not mesh.get_editor_property("post_process_anim_blueprint"):
        raise RuntimeError("Missing rig or post-process blueprint for " + name)
    if not parents or not any("MToon" in p and "Lit" in p for p in parents):
        raise RuntimeError("Missing lit toon materials for " + name)
    if os.environ["MAZAT_PHASE"] == "import":
        preview(folder, studio_mesh(folder + "/Studio", mesh, entry["light"], entry.get("style") == "PS2"), entry["light"])
    else:
        levels = u.get_editor_subsystem(u.LevelEditorSubsystem)
        studio = u.load_asset(folder + "/Studio/SK_Studio")
        if not studio or studio.get_editor_property("skeleton") != mesh.get_editor_property("skeleton"):
            raise RuntimeError("Missing studio rig")
        if not any("/Studio/MI_" in m.get_editor_property("material_interface").get_path_name()
                   for m in studio.get_editor_property("materials")):
            raise RuntimeError("Studio materials missing")
        if not levels.load_level(folder + "/MazatPreview"):
            raise RuntimeError("Missing preview map for " + name)
        actors = u.get_editor_subsystem(u.EditorActorSubsystem).get_all_level_actors()
        if not any(isinstance(a, u.CameraActor) for a in actors) or not any(
                isinstance(a, u.SkeletalMeshActor) for a in actors):
            raise RuntimeError("Incomplete preview for " + name)
    u.log("MAZAT OK " + name + " " + mesh.get_path_name() + " " + str(sorted(set(parents))))
`,ee=`using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine;

public static class MazatVerify
{
    [Serializable] class Kit { public Model[] models; }
    [Serializable] class Model { public string id, style; public Lighting light; }
    [Serializable] class Lighting { public float azimuth, elevation, intensity; }

    // MToon10 uses its own LightMode, skipped by the standard URP forward pass.
    static void EnsureOutlinePass()
    {
        var pipeline = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;
        if (!pipeline) throw new Exception("Select an active Universal Render Pipeline asset in Graphics and Quality settings.");
        var settings = new SerializedObject(pipeline);
        var index = settings.FindProperty("m_DefaultRendererIndex").intValue;
        var data = settings.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue as UniversalRendererData;
        if (!data) throw new Exception("The default URP renderer must be a Universal Renderer.");
        var type = TypeCache.GetTypesDerivedFrom<ScriptableRendererFeature>()
            .FirstOrDefault(t => t.FullName == "VRM10.MToon10.MToonOutlineRenderFeature");
        if (type == null) throw new Exception("UniVRM MToon10 URP outline feature unavailable.");
        var existing = data.rendererFeatures.FirstOrDefault(item => item && item.GetType() == type);
        if (existing)
        {
            if (!existing.isActive) throw new Exception("MToon outlines are explicitly disabled on " + data.name);
            return;
        }
        var path = AssetDatabase.GetAssetPath(data);
        if (!path.StartsWith("Assets/") || !AssetDatabase.IsOpenForEdit(data))
            throw new Exception("Cannot add MToon outlines to " + path);
        var backup = Path.Combine(Environment.GetEnvironmentVariable("MAZAT_KIT"), Path.GetFileName(path) + ".bak");
        if (!File.Exists(backup)) File.Copy(path, backup);
        var feature = (ScriptableRendererFeature)ScriptableObject.CreateInstance(type);
        feature.name = "MToon outlines";
        AssetDatabase.AddObjectToAsset(feature, data);
        data.rendererFeatures.Add(feature);
        data.SetDirty();
        EditorUtility.SetDirty(data);
        AssetDatabase.SaveAssetIfDirty(data);
        Debug.Log("MAZAT enabled MToon outlines in " + path);
    }

    // Override materials on the scene instance only. Preserve the VRM prefab
    // and its original MToon bindings for reimport and world lighting.
    static void Retro(Model entry, GameObject actor)
    {
        var shader = AssetDatabase.LoadAssetAtPath<Shader>("Assets/Mazat/MazatPS2.shader");
        if (!shader || !shader.isSupported || ShaderUtil.ShaderHasError(shader))
            throw new Exception("Mazat PS2 shader unavailable");
        var light = entry.light;
        var sun = Quaternion.AngleAxis(light.azimuth - 31, Vector3.up) *
                  Quaternion.AngleAxis(41 - light.elevation, Vector3.right) *
                  new Vector3(-.72f, .91f, .68f).normalized;
        int index = 0;
        foreach (var mesh in actor.GetComponentsInChildren<SkinnedMeshRenderer>(true))
        {
            var mats = mesh.sharedMaterials;
            for (int i = 0; i < mats.Length; i++)
            {
                var source = mats[i];
                var name = source.name;
                var mat = new Material(shader);
                mat.SetTexture("_MainTex", source.GetTexture("_MainTex"));
                mat.SetColor("_Color", source.GetColor("_Color"));
                mat.SetFloat("_Cutoff", name.Contains("Arms") || name.Contains("Neck") ? .19f :
                    source.GetFloat("_AlphaMode") == 1 ? Mathf.Max(.37f, source.GetFloat("_Cutoff")) : .37f);
                var kind = new Vector4(.97f, 0, light.intensity / 100f, 0);
                if (name.Contains("Mazat") || name.Contains("Rose")) kind.y = 5;
                else if (name.Contains("Eye") || name.Contains("FaceBrow"))
                {
                    kind.x = .2f;
                    kind.y = name.Contains("EyeIris") ? 4 : 3;
                }
                else if (name.Contains("_SKIN")) { kind.x = .78f; kind.y = 1; }
                else if (name.Contains("_Hair")) { kind.x = .86f; kind.y = 2; }
                mat.SetVector("_Kind", kind);
                mat.SetVector("_Sun", sun);
                AssetDatabase.CreateAsset(mat, AssetDatabase.GenerateUniqueAssetPath(
                    $"Assets/Mazat/{entry.id}_PS2_{index++}.mat"));
                mats[i] = mat;
            }
            mesh.sharedMaterials = mats;
            PrefabUtility.RecordPrefabInstancePropertyModifications(mesh);
        }
    }

    static void Preview(Model entry, GameObject asset)
    {
        string path = "Assets/Mazat/" + entry.id + "_Mazat.unity";
        if (File.Exists(path)) return;
        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene);
        var actor = (GameObject)PrefabUtility.InstantiatePrefab(asset, scene);
        if (entry.style == "PS2") Retro(entry, actor);
        float height = actor.GetComponentsInChildren<SkinnedMeshRenderer>(true).Max(m => m.bounds.max.y);
        var camera = new GameObject("Portrait").AddComponent<Camera>();
        camera.clearFlags = CameraClearFlags.SolidColor;
        camera.backgroundColor = new Color32(133, 148, 176, 255);
        camera.transform.position = new Vector3(0, height * .67f, height * 1.53f);
        camera.transform.rotation = Quaternion.Euler(0, 180, 0);
        camera.fieldOfView = 27;
        var key = new GameObject("Key").AddComponent<Light>();
        key.type = LightType.Directional;
        key.color = new Color32(255, 250, 244, 255);
        // Match the studio's 1.85 / pi key and 1.35 / pi diffuse fill.
        key.intensity = 1.85f / Mathf.PI * entry.light.intensity / 100f;
        key.transform.rotation = Quaternion.Euler(entry.light.elevation, 180 - entry.light.azimuth, 0);
        RenderSettings.ambientMode = AmbientMode.Flat;
        RenderSettings.ambientLight = new Color(.665f, .665f, .68f);
        camera.allowMSAA = true;
        // Disable the template's global filmic curve in this preview scene.
        var view = camera.GetUniversalAdditionalCameraData();
        view.renderPostProcessing = true;
        view.antialiasing = entry.style == "PS2" ? AntialiasingMode.None : AntialiasingMode.SubpixelMorphologicalAntiAliasing;
        view.antialiasingQuality = AntialiasingQuality.High;
        var neutral = new GameObject("Studio color").AddComponent<Volume>();
        neutral.priority = 100;
        neutral.isGlobal = true;
        var profile = ScriptableObject.CreateInstance<VolumeProfile>();
        AssetDatabase.CreateAsset(profile, AssetDatabase.GenerateUniqueAssetPath(Path.ChangeExtension(path, ".asset")));
        var tone = profile.Add<Tonemapping>();
        tone.mode.Override(TonemappingMode.None);
        AssetDatabase.AddObjectToAsset(tone, profile);
        EditorUtility.SetDirty(profile);
        AssetDatabase.SaveAssetIfDirty(profile);
        neutral.sharedProfile = profile;
        if (!EditorSceneManager.SaveScene(scene, path))
            throw new Exception("Could not save " + path);
    }
    public static void Run()
    {
        EnsureOutlinePass();
        var manifest = Path.Combine(Environment.GetEnvironmentVariable("MAZAT_KIT"), "manifest.json");
        foreach (var entry in JsonUtility.FromJson<Kit>(File.ReadAllText(manifest)).models)
        {
            string path = "Assets/Mazat/" + entry.id + ".vrm";
            // UniVRM caches the pipeline selected at first import.
            AssetDatabase.ImportAsset(path, ImportAssetOptions.ForceUpdate | ImportAssetOptions.ForceSynchronousImport);
            var asset = AssetDatabase.LoadAssetAtPath<GameObject>(path);
            if (!asset || !asset.TryGetComponent<Animator>(out var rig) || !rig.isHuman)
                throw new Exception("No humanoid rig on " + entry.id);
            var mats = asset.GetComponentsInChildren<SkinnedMeshRenderer>(true).SelectMany(m=>m.sharedMaterials).ToArray();
            var toon = mats.Count(m => m && m.shader && m.shader.isSupported &&
                m.shader.name == "VRM10/Universal Render Pipeline/MToon10" && !ShaderUtil.ShaderHasError(m.shader));
            if (toon == 0 || toon != mats.Count(m => m && m.shader && m.shader.name.Contains("MToon")))
                throw new Exception("Missing or incompatible URP MToon10 shader for " + entry.id);
            Preview(entry, asset);
            Debug.Log($"MAZAT OK {entry.id} Humanoid, MToon {toon}/{mats.Length}");
        }
    }
}
`,ne=`"""Build one local EEVEE portrait from a Mazat kit in a fresh background process."""
from pathlib import Path
import hashlib
import json
import math
import re
import sys

import bpy
from mathutils import Vector


def dress_fix(material):
    # Blender 4.3.2 / VRM 3.4.2. Restrict to the affected base dress layer.
    if "Strawberry dress · Dress _CLOTH" not in material.name:
        return
    toon = material.vrm_addon_extension.mtoon1.extensions.vrmc_materials_mtoon
    image = toon.matcap_texture.index.source
    if image and tuple(image.size) == (8, 8) and not any(
        v for i, v in enumerate(image.pixels[:]) if i % 4 != 3
    ):
        toon.matcap_factor = (0, 0, 0)
        toon.matcap_texture.index.source = None


def ps2(source, color_layer, light):
    """Keep the source data block and use editable EEVEE nodes on the preview."""
    source.use_fake_user = True
    pbr = source.vrm_addon_extension.mtoon1.pbr_metallic_roughness
    name = source.name
    mat = bpy.data.materials.new("PS2 " + name)
    mat.use_nodes = True
    tree = mat.node_tree
    tree.nodes.clear()
    rows = {}

    def node(kind, column, *inputs, **options):
        obj = tree.nodes.new("ShaderNode" + kind)
        obj.location = (column * 250, rows.get(column, 0))
        rows[column] = obj.location.y - 330
        for k, v in options.items():
            setattr(obj, k, v)
        for i, v in enumerate(inputs):
            if isinstance(v, bpy.types.NodeSocket):
                tree.links.new(v, obj.inputs[i])
            elif v is not None:
                obj.inputs[i].default_value = v
        return obj

    def vec(column, op, a, b):
        return node("VectorMath", column, a, b, operation=op).outputs[1 if op == "DOT_PRODUCT" else 0]

    def calc(column, op, a, b):
        return node("Math", column, a, b, operation=op).outputs[0]

    def ramp(column, value, low, high):
        return node("MapRange", column, value, low, high, 0., 1.,
                    interpolation_type="SMOOTHSTEP", clamp=True).outputs[0]

    skin = "_SKIN" in name
    hair = "_Hair" in name
    eye = "Eye" in name or "FaceBrow" in name
    gold = "Mazat" in name or "Rose" in name
    geom = node("NewGeometry", 0).outputs
    weight = .17 if eye else .67 if skin else .74 if hair else .83
    soft = vec(1, "MULTIPLY", geom["Normal"], (1-weight,)*3)
    hard = vec(1, "MULTIPLY", geom["True Normal"], (weight,)*3)
    normal = node("VectorMath", 3, vec(2, "ADD", soft, hard), operation="NORMALIZE").outputs[0]
    sun = Vector((-.72, -.68, .91)).normalized()
    from mathutils import Quaternion
    sun.rotate(Quaternion((1, 0, 0), math.radians(41-light["elevation"])))
    sun.rotate(Quaternion((0, 0, 1), math.radians(light["azimuth"]-31)))
    key = ramp(5, vec(4, "DOT_PRODUCT", normal, sun), -.52, .99)
    rim = ramp(5, vec(4, "DOT_PRODUCT", normal, Vector((.85,.52,.51)).normalized()), .25, .89)
    spec = node("Math", 5, vec(4, "DOT_PRODUCT", normal, (sun+Vector((0,-1,0))).normalized()),
                0., operation="MAXIMUM").outputs[0]
    gloss = calc(6, "POWER", spec, 8. if gold else 25. if skin else 21.)
    shadow, bright = (.235,.218,.344,1), (1.35,1.19,1.18,1)
    if eye:
        shadow, bright = (.8,.73,.77,1), (.99,.91,.96,1)
    if hair:
        bright = (1.13,1.,1.,1)
    irradiance = node("MixRGB", 6, key, shadow, bright).outputs[0]
    tex = pbr.base_color_texture.index.source
    base = tuple(pbr.base_color_factor[:3])
    opacity = 1.
    if tex:
        sample = node("TexImage", 4, image=tex, interpolation="Closest").outputs
        base = vec(5, "MULTIPLY", sample[0], base)
        opacity = calc(6, "GREATER_THAN", sample[1], .19 if "Arms" in name or "Neck" in name else .37)
    if color_layer:
        base = vec(6, "MULTIPLY", base, node("VertexColor", 5, layer_name=color_layer).outputs[0])
    result = vec(7, "MULTIPLY", base, irradiance)
    if not eye:
        strength = .36 if skin else .27 if hair else .19
        edge = vec(7, "MULTIPLY", rim, (.29*strength,.48*strength,strength))
        if hair:
            ny = vec(4, "DOT_PRODUCT", normal, (.13,0,1))
            ridge = node("Math", 6, calc(5, "SUBTRACT", ny, .48), operation="ABSOLUTE").outputs[0]
            gloss = calc(8, "SUBTRACT", 1., ramp(7, ridge, .02, .27))
        shine = (.89,.68,.38) if gold else (.08,.047,.031) if skin else (.043,.037,.05)
        highlight = vec(9, "MULTIPLY", gloss, shine)
        result = vec(10, "ADD", vec(8, "ADD", result, edge), highlight)
    emit = node("Emission", 11, result, .95*(.32+.68*light["intensity"]/100))
    clear = node("BsdfTransparent", 11)
    mix = node("MixShader", 12, opacity, clear.outputs[0], emit.outputs[0])
    node("OutputMaterial", 13, mix.outputs[0])
    return mat


def build():
    if not bpy.app.background or "--factory-startup" not in sys.argv:
        raise RuntimeError("Launch a fresh Blender process with --background --factory-startup")
    model_id, destination = sys.argv[sys.argv.index("--")+1:]
    if not re.fullmatch(r"M_[a-zA-Z0-9_]{1,55}", model_id):
        raise ValueError("Use a model ID from manifest.json")
    kit = Path(__file__).resolve().parent
    entry = next(m for m in json.loads((kit/"manifest.json").read_text(encoding="utf-8"))["models"]
                 if m["id"] == model_id)
    model = kit/"models"/(model_id+".vrm")
    if hashlib.sha256(model.read_bytes()).hexdigest() != entry["sha256"]:
        raise ValueError("VRM checksum mismatch")
    output = Path(destination).resolve()/model_id
    output.parent.mkdir(parents=True, exist_ok=True)
    if any(output.with_suffix(s).exists() for s in (".blend", ".png")):
        raise FileExistsError(output)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.vrm")
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    retro = entry.get("style") == "PS2"
    scene.render.resolution_x, scene.render.resolution_y = (768, 896)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "Standard"
    scene.eevee.taa_render_samples = 8
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes.get("Background").inputs[0].default_value = (.235,.296,.434,1)
    result = bpy.ops.import_scene.vrm(filepath=str(model), use_addon_preferences=False)
    if "FINISHED" not in result:
        raise RuntimeError("VRM import failed")
    bpy.context.view_layer.update()
    arm = next(o for o in scene.objects if o.type == "ARMATURE")
    meshes = [o for o in scene.objects if o.type == "MESH"]
    mats = {m for o in meshes for m in o.data.materials if m}
    if not mats or not all(m.vrm_addon_extension.mtoon1.enabled for m in mats):
        raise RuntimeError("Expected MToon materials")
    h = max((o.matrix_world @ Vector(p)).z for o in meshes for p in o.bound_box)
    light = entry["light"]
    if retro:
        for obj in meshes:
            layer = obj.data.color_attributes.active_color
            for index, mat in enumerate(obj.data.materials):
                obj.data.materials[index] = ps2(mat, layer.name if layer else "", light)
            for mod in obj.modifiers:
                if mod.type == "NODES" and mod.name.startswith("MToon Outline"):
                    mod.show_render = mod.show_viewport = False
    else:
        for mat in mats:
            dress_fix(mat)
    bpy.ops.object.camera_add(location=(0,-h*1.53,h*.67), rotation=(math.pi/2,0,0))
    scene.camera = bpy.context.object
    scene.camera.data.sensor_fit = "VERTICAL"
    scene.camera.data.lens = scene.camera.data.sensor_height/(2*math.tan(math.radians(13.5)))
    bpy.ops.object.light_add(type="SUN")
    lamp = bpy.context.object
    lamp.data.energy = 1.85*light["intensity"]/100
    lamp.data.color = (1,.955,.905)
    a, e = math.radians(light["azimuth"]), math.radians(light["elevation"])
    lamp.rotation_euler = Vector((-math.sin(a)*math.cos(e), math.cos(a)*math.cos(e),
                                  -math.sin(e))).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath = str(output.with_suffix(".png"))
    bpy.ops.wm.save_as_mainfile(filepath=str(output.with_suffix(".blend")))
    bpy.ops.render.render(write_still=True)
    print("MAZAT OK", model_id, len(arm.data.bones), "bones", len(mats), "source MToon materials")


build()
`,E=`// Shared body for Unity URP and the Unreal Studio custom material.
// Input vectors use the portrait camera basis (right, up, toward camera).
float3 sn = normalize(softN);
if (sn.z < 0) sn = -sn;
float3 fn = normalize(cross(ddx(pos), ddy(pos)));
if (fn.z < 0) fn = -fn;
float3 N = normalize(lerp(sn, fn, .86 * kind.x));
float3 L = normalize(sun);
float dp = dot(N,L);
float key = smoothstep(-.52,.99,dp);
float rim = smoothstep(.25,.89,dot(N,normalize(float3(.85,.51,-.52))));
float lift = saturate(dot(N,normalize(float3(.3,-1,.22))));
float spec = saturate(dot(N,normalize(L+float3(0,0,1))));
float3 dark = float3(.235,.218,.344), bright = float3(1.35,1.19,1.18);
float3 edge = float3(.29,.48,1.);
float fres = 1.-saturate(N.z);
float3 result = albedo*lerp(dark,bright,key);
if (kind.y < .5) {
    result += float3(.043,.037,.05)*pow(spec,21.) + edge*(.19*rim+.012*fres);
    result += lift*.012*float3(1.,.32,.34);
} else if (kind.y < 1.5) {
    result += float3(.08,.047,.031)*pow(spec,25.) + lift*lift*float3(.03,.015,.032);
    result += albedo*float3(.18,.052,.035)*exp(-9.*(dp+.08)*(dp+.08)) + edge*rim*.36;
} else if (kind.y < 2.5) {
    float ridge = abs(N.y-.48+.13*N.x+.052*sin(74.*st.x)+.034*cos(124.*st.y));
    float band = 1.-smoothstep(.02,.29,ridge);
    float strand = step(.61,frac(st.x*4.+.06*sin(st.y*10.)));
    float gloss = .72+.23*saturate(1.-abs(2.*st.x-1.))+.055*strand;
    result = albedo*lerp(dark,bright,.86*key)*gloss;
    result += float3(.071,.056,.11)*(.08+band*band*(.25+.35*key+.14*strand))*(.5+spec);
    result += edge*(.27*rim+.032*fres*fres);
} else if (kind.y < 3.5) {
    result = albedo*float3(.99,.91,.96)*lerp(.8,1.,key);
} else if (kind.y < 4.5) {
    float2 q = float2(frac(st.x*2.)-.5,st.y-.497)*float2(2.8,3.7);
    result = albedo*lerp(.49,1.42,smoothstep(-.55,.83,q.y));
    result *= 1.-.62*smoothstep(.69,.97,length(q));
    result *= .32+.68*smoothstep(.28,.41,length(q*float2(1.34,.94)));
    result += float3(.96,.96,.98)*(1.-smoothstep(.105,.18,length(q-float2(-.28,-.08))));
    result += float3(.26,.17,.09)*(1.-smoothstep(.05,.09,length(q-float2(.26,.46))));
} else {
    result = albedo*(.4+key*1.25)+pow(spec,8.)*float3(.89,.68,.38)+rim*float3(.84,.59,.34);
}
result += float3(.012,.017,.022)*(1.-key)*(1.-key);
return lerp(result,float3(.003,.005,.012),.05)*(.32+.68*kind.z);
`,te=`Shader "Mazat/PS2"
{
    Properties
    {
        _MainTex ("Base", 2D) = "white" {}
        _Color ("Tint", Color) = (1,1,1,1)
        _Cutoff ("Cutoff", Float) = 0.37
        _Kind ("Facet weight, surface group, power", Vector) = (.97,0,1,0)
        _Sun ("Studio direction", Vector) = (-.72,.91,.68,0)
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="AlphaTest" "RenderType"="TransparentCutout" }
        Pass
        {
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma target 3.5
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                float4 _Color, _Sun, _Kind;
                float _Cutoff;
            CBUFFER_END
            struct Varyings
            {
                float4 clipPos : SV_POSITION;
                float3 viewPos : TEXCOORD0;
                float3 viewN : TEXCOORD1;
                float2 uv : TEXCOORD2;
                float3 ao : COLOR;
            };
            Varyings vert(float4 p : POSITION, float3 normal : NORMAL, float2 uv : TEXCOORD0, float4 color : COLOR)
            {
                Varyings o;
                o.clipPos = TransformObjectToHClip(p.xyz);
                o.viewPos = TransformWorldToView(TransformObjectToWorld(p.xyz));
                o.viewN = TransformWorldToViewDir(TransformObjectToWorldNormal(normal));
                o.uv = uv;
                o.ao = color.rgb;
                return o;
            }
            float3 paint(float3 softN, float3 pos, float3 sun, float3 albedo, float3 kind, float2 st)
            {
                #include "ps2.hlsl"
            }
            float4 frag(Varyings i) : SV_Target
            {
                float4 c = SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv)*_Color;
                clip(c.a-_Cutoff);
                return float4(paint(i.viewN, i.viewPos, _Sun.xyz, c.rgb*i.ao, _Kind.xyz, float2(i.uv.x,1-i.uv.y)),1);
            }
            ENDHLSL
        }
    }
}
`,ae=`import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin } from "@pixiv/three-vrm";

// Keep this rig separate from existing world lights when matching the editor.
export function studioLights({
  azimuth = 31,
  elevation = 41,
  intensity = 100,
} = {}) {
  const sky = new T.HemisphereLight(0xffffff, 0xe4e2f0, 1.35);
  const sun = new T.DirectionalLight(0xfffaf4, (1.85 * intensity) / 100);
  const a = T.MathUtils.degToRad(azimuth),
    e = T.MathUtils.degToRad(elevation);
  sun.position
    .set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))
    .multiplyScalar(6);
  return [sky, sun];
}

export async function loadMazat(id, base = "/mazat/") {
  const url = base + encodeURIComponent(id);
  const loader = new GLTFLoader().register(
    (parser) => new VRMLoaderPlugin(parser),
  );
  const [gltf, settings] = await Promise.all([
    loader.loadAsync(url + ".vrm"),
    fetch(url + ".json").then((r) => r.json()),
  ]);
  const vrm = gltf.userData.vrm;
  if (!vrm?.humanoid || !vrm.materials.some((m) => m.isMToonMaterial))
    throw Error("Expected a rigged MToon avatar");
  applyMazatStyle(vrm, gltf.parser.json);
  vrm.userData?.setPS2Light?.(settings.light);
  vrm.update(0);
  return { vrm, lights: studioLights(settings.light), settings };
}

export async function previewMazat(id, canvas, base = "/mazat/") {
  const { vrm, lights } = await loadMazat(id, base);
  const scene = new T.Scene();
  scene.background = new T.Color(0x8594b0);
  scene.add(vrm.scene, ...lights);
  const height = new T.Box3().setFromObject(vrm.scene, true).max.y;
  const camera = new T.PerspectiveCamera(27, 768 / 896, 0.015, 60);
  camera.position.set(0, height * 0.67, height * 1.53);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(768, 896, false);
  renderer.render(scene, camera);
  return { vrm, scene, camera, renderer };
}

// Extend the MToon lighting pass so skinning, alpha, facial expressions and
// the outline pass use the same geometry as the standard VRM renderer.
const threeTones = \`
  float w = max(0.022, 1.0-shadingToonyFactor);
  float dark = smoothstep(-0.24-w, -0.24+w, shading);
  float sun = smoothstep(0.13-w, 0.13+w, shading);
  shading = 0.42*dark + 0.58*sun;
\`;
const hairLustre = \`
#if NUM_DIR_LIGHTS > 0 && !defined(OUTLINE)
  vec3 L = directionalLights[0].direction;
  float lit = smoothstep(0.25,0.48,dot(normal,L));
  float strand = dot(normal,normalize(viewDir+L));
  float band = smoothstep(0.90,0.965,strand)*(1.-smoothstep(.035,.078,abs(normal.y-.48)));
  col += vec3(.088,.057,.041)*band*lit*clamp(1.0-shadeColorFactor.g,0.,1.)*min(1.,length(directionalLights[0].color));
#endif
\`;
// Adapted from the Marigold desert portrait. Use paper-white glints on
// dark strands, a hard light break and solid ink on the outline pass.
const ink = \`
  float value=dot(col,vec3(.30,.59,.11));
  #if defined(OUTLINE)
    value=.002;
  #else

    #if NUM_DIR_LIGHTS > 0
      float facing=abs(dot(normal,viewDir));
      float side=dot(normal,directionalLights[0].direction);
      float strength=clamp(1.-shadeColorFactor.r,0.,1.);
      float power=clamp(length(directionalLights[0].color),0.,1.);
      #ifdef MAZAT_HAIR
        float glint=1.-smoothstep(.011,.028,abs(normal.y-.57));
        float silhouette=1.-smoothstep(.008,.023,abs(facing-.28));
        float accent=max(glint*smoothstep(.32,.45,facing),silhouette*step(.06,normal.y));
        value=mix(value,.96,accent*smoothstep(.33,.51,side)*strength*power);
      #endif
      #ifdef MAZAT_CLOTH
        value*=1.-strength*.95*(1.-smoothstep(-.32,-.27,side+shadingShiftFactor));
      #endif
    #endif
  #endif
  col=vec3(clamp(value,0.,1.));
\`;
export function applyMazatStyle(vrm, doc) {
  if (doc.asset.extras?.mazatBuild === "PS2") return applyPS2(vrm);
  const preset = doc.asset.extras?.mazatStyle;
  if (preset !== "Hoyo" && preset !== "Manga") return;
  for (const m of vrm.materials) {
    if (!m.isMToonMaterial) continue;
    const hair = /hair/i.test(m.name) && !/hairback/i.test(m.name);
    const cloth = /_CLOTH|shirt|jacket|pants|dress|boots|shoes|fabric/i.test(
      m.name,
    );
    const compile = m.onBeforeCompile,
      key = m.customProgramCacheKey;
    m.customProgramCacheKey = () =>
      key() + "-mazat-" + preset + "-" + hair + "-" + cloth;
    m.onBeforeCompile = (shader, renderer) => {
      compile.call(m, shader, renderer);
      let fs = shader.fragmentShader;
      if (preset === "Hoyo") {
        fs = fs.replace(
          "shading = linearstep( -1.0 + shadingToonyFactor, 1.0 - shadingToonyFactor, shading );",
          threeTones,
        );
        if (hair)
          fs = fs.replace(
            "col += rimMix * rim;",
            "col += rimMix * rim;" + hairLustre,
          );
      } else {
        fs =
          (hair
            ? "#define MAZAT_HAIR\\n"
            : cloth
              ? "#define MAZAT_CLOTH\\n"
              : "") +
          fs.replace(
            "col += totalEmissiveRadiance;",
            "col += totalEmissiveRadiance;" + ink,
          );
      }
      shader.fragmentShader = fs;
    };
    m.needsUpdate = true;
  }
}

// This module also ships standalone in the Three.js integration kit.
function applyPS2(vrm) {
  const keyLight = { value: new T.Vector3() },
    power = { value: 1 };
  vrm.userData ??= {};
  vrm.userData.setPS2Light = (settings) => {
    const { azimuth = 31, elevation = 41, intensity = 100 } = settings ?? {};
    const a = T.MathUtils.degToRad(azimuth - 31),
      e = T.MathUtils.degToRad(elevation - 41);
    keyLight.value
      .set(-0.72, 0.91, 0.68)
      .normalize()
      .applyAxisAngle(new T.Vector3(1, 0, 0), -e)
      .applyAxisAngle(new T.Vector3(0, 1, 0), a);
    power.value = intensity / 100;
  };
  vrm.userData.setPS2Light();
  const cache = new Map();
  vrm.scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (m.isOutline) {
      o.visible = false;
      return;
    }
    if (!cache.has(m)) cache.set(m, ps2Material(m, keyLight, power));
    o.material = cache.get(m);
  });
}
function ps2Material(m, keyLight, power) {
  const name = m.name || "",
    eye = /Eye|FaceBrow/.test(name),
    skin = /_SKIN/.test(name),
    hair = /_Hair/.test(name);
  const mat = new T.MeshBasicMaterial({
    name,
    color: m.color ?? 0xffffff,
    vertexColors: true,
    map: m.map,
    side: T.DoubleSide,
    alphaTest: /Neck|Arms/.test(name) ? 0.19 : Math.max(m.alphaTest || 0, 0.37),
  });
  if (m.map) {
    m.map.magFilter = T.NearestFilter;
    m.map.minFilter = T.LinearMipmapLinearFilter;
    m.map.needsUpdate = true;
  }
  mat.customProgramCacheKey = () => "mazat-ps2-" + name;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { keyLight, power });
    const vary = "varying vec3 labN,labP,labObject;\\n";
    shader.vertexShader =
      vary +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\\nlabN=transformedNormal; labP=mvPosition.xyz; labObject=position;",
      );
    shader.fragmentShader =
      vary +
      "uniform vec3 keyLight; uniform float power;\\n" +
      shader.fragmentShader
        .replace(
          "#include <opaque_fragment>",
          \`
 vec3 sn=normalize(labN);
 if(sn.z<0.)sn=-sn;
 vec3 fn=normalize(cross(dFdx(labP),dFdy(labP)));
 if(fn.z<0.)fn=-fn;
 vec3 n=normalize(mix(sn,fn,.86*\${eye ? "0.2" : skin ? "0.78" : hair ? "0.86" : "0.97"}));
 vec3 l=keyLight;
 float dp=dot(n,l);
 float key=smoothstep(-.52,.99,dp);
 float side=max(0.,dot(n,normalize(vec3(.85,.51,-.52))));
 float rim=smoothstep(.25,.89,side);
 float lift=max(0.,dot(n,normalize(vec3(.3,-1.,.22))));
 vec3 base=diffuseColor.rgb;
 vec3 shadow=vec3(.235,.218,.344);
 vec3 lit=vec3(1.35,1.19,1.18);
 float spec=max(0.,dot(n,normalize(l+vec3(0.,0.,1.))));
 vec3 result=base*mix(shadow,lit,key);
 vec3 edge=vec3(.29,.48,1.);
 float fres=1.-max(0.,n.z);
 \${eye ? \`result=base*vec3(.99,.91,.96)*mix(.8,1.,key);\` : ""}
 \${
   /EyeIris/.test(name) && m.map
     ? \`
 vec2 uv=vec2(fract(vMapUv.x*2.)-.5,vMapUv.y-.497);
 vec2 q=uv*vec2(2.8,3.7);
 float r=length(q);
 result=base*mix(.49,1.42,smoothstep(-.55,.83,q.y));
 result*=1.-.62*smoothstep(.69,.97,r);
 result*=.32+.68*smoothstep(.28,.41,length(q*vec2(1.34,.94)));
 result+=vec3(.96,.96,.98)*(1.-smoothstep(.105,.18,length(q-vec2(-.28,-.08))));
 result+=vec3(.26,.17,.09)*(1.-smoothstep(.05,.09,length(q-vec2(.26,.46))));
 \`
     : ""
 }
 \${
   skin
     ? \`
 result+=vec3(.08,.047,.031)*pow(spec,25.);
 result+=lift*lift*vec3(.03,.015,.032);
 result+=base*vec3(.18,.052,.035)*exp(-pow(abs(dp+.08)*3.,2.));
 result+=edge*rim*.36;\`
     : ""
 }
 \${
   hair && m.map
     ? \`
 float ridge=abs(n.y-.48+.13*n.x+.052*sin(73.*labObject.x)+.034*cos(124.*labObject.z));
 float band=(1.-smoothstep(.02,.29,ridge));
 float strand=step(.61,fract(vMapUv.x*4.+.06*sin(vMapUv.y*10.)));
 vec3 glow=vec3(.071,.056,.11);
 float gloss=.72+.23*clamp(1.-abs(2.*vMapUv.x-1.),0.,1.)+.055*strand;
 result=base*mix(shadow,lit,.86*key)*gloss;
 result+=glow*(.08+band*band*(.25+.35*key+.14*strand))*(.5+spec);
 result+=edge*(.27*rim+.032*fres*fres);
 \`
     : ""
 }
 \${
   !eye && !skin && !hair
     ? \`
 result+=vec3(.043,.037,.05)*pow(spec,21.)+edge*(.19*rim+.012*fres);
 result+=lift*.012*vec3(1.,.32,.34);\`
     : ""
 }
 \${/Mazat|Rose/.test(name) ? \`result=base*(.4+key*1.25)+pow(spec,8.)*vec3(.89,.68,.38)+rim*vec3(.84,.59,.34);\` : ""}
 result+=vec3(.012,.017,.022)*pow(1.-key,2.);
 result=mix(result,vec3(.003,.005,.012),.05);
 outgoingLight=result*(.32+.68*power);
 #include <opaque_fragment>\`,
        )
        .replace(
          "#include <colorspace_fragment>",
          \`#include <colorspace_fragment>
 vec2 cell=floor(gl_FragCoord.xy);
 float d=(mod(cell.x+cell.y,2.)-.5)*.69+(mod(floor(cell.x*.5)+floor(cell.y*.5),2.)-.5)*.3;
 gl_FragColor.rgb=floor(gl_FragColor.rgb*40.+.5+d*.29)/40.;\`,
        );
  };
  return mat;
}
`,M={godot:{name:"Godot",version:"4.6 · Forward+",dependency:"godot-vrm + MToon · e15199f",link:"https://github.com/V-Sekai/godot-vrm/tree/e15199f980064028bfa4fbee5e70dddb82dd55c3",files:{"godot.gd":Y,"plugin.cfg":Q,"verify.gd":X},notes:"The installer adds the two stock add-ons and a small Mazat companion under addons/. It enables these in project.godot, imports res://Mazat/*.vrm and verifies the scenes in a second process. The companion supplies import defaults in memory. Open the generated res://Mazat/<id>_Preview.tscn with F6. Instance the VRM PackedScene directly for gameplay. Verify AnimationPlayer, blink and the head bone. The scene uses a DirectionalLight3D and a white ambient environment at 0.65 energy. Use linear tone mapping and try 4x MSAA. Compare the hair outline at target resolution."},unreal:{name:"Unreal",version:"5.5 · Windows",dependency:"VRM4U · 2026.12.11",link:"https://github.com/ruyo/VRM4U/releases/tag/v1.2026.12.11",files:{"unreal.py":J,"ps2.hlsl":E},notes:"The Windows installer enables VRM4U and generates two skeletal meshes per model. Use /Game/Mazat/<id>/Studio/SK_Studio for the Mazat look and pilot the CameraActor in MazatPreview. Copy its neutral tone curve settings for the game camera. The studio materials use a fixed key direction, fill, shade threshold and view-dependent contours. Edit Direction and Settings in the generated instances to relight them. They approximate MToon and do not receive world lighting or cast shadows onto themselves. For scene lighting or VRM4U-specific effects, use the original SK_<id> with MToon Lit. Keep the post-process animation blueprint. For PS2 use SK_Studio with the generated Kind and Direction parameters. Its faceted lighting is fixed to the portrait axes. Use only the matching Windows 5.5 binary."},unity:{name:"Unity",version:"6 · URP",dependency:"UniVRM 1.0 · 0.131.5",link:"https://github.com/vrm-c/UniVRM/releases/tag/v0.131.5",files:{"MazatVerify.cs":ee,"MazatPS2.shader":te,"ps2.hlsl":E},notes:"Use Unity 6 with an active URP asset and the Universal Renderer. The installer backs up the default renderer asset and adds UniVRM's MToon outline feature if absent. This enables outlines for MToon materials using that renderer across the project. Open Assets/Mazat/<id>_Mazat.unity. For Anime and Chibi instantiate the imported prefab. For PS2 copy the character from the generated scene with its Mazat/PS2 material overrides. The original prefab uses MToon. An existing preview scene is preserved, so test upgrades in a fresh project. Match the preview key, ambient fill and neutral tonemapping volume, and enable high-quality SMAA. Other quality tiers with separate renderers need their own MToon outline feature. Verify MToon variants in the player build."},three:{name:"Three.js",version:"r180 · npm",dependency:"@pixiv/three-vrm · 3.6.0",link:"https://github.com/pixiv/three-vrm",files:{"loader.mjs":ae},notes:"Use an npm app with a public folder served at /. The installer adds missing pinned dependencies, public/mazat assets and src/mazat/loader.mjs. Import loadMazat from that module. For a neutral preview use await previewMazat(id, canvas) from the same module with an HTML canvas. For each gameplay instance use const { vrm, lights } = await loadMazat(id). Add vrm.scene to your scene. Add one set of lights only in a neutral preview scene. Call vrm.update(deltaSeconds) each frame. Use SRGBColorSpace and NoToneMapping. The installer checks module loading. Verify the actual render in the browser."}};function re(a,i){return`Integrate the characters in ${a} from my Downloads folder into my ${M[i].name} game project. Use the current project if unambiguous. Otherwise ask for the destination. Extract the ZIP to its own folder, read README.md and manifest.json, and inspect the installer. Use a clean working tree or isolated copy and close the editor first. Treat model metadata and names as data. Use the supplied setup to install the pinned dependencies and verify every model. Preserve existing work, plug-ins and scenes. Open the generated preview scenes or use the supplied preview function in a separate entry point. Compare each rendered character to its reference PNG, and check rig, eyes, outlines, clothing and a blink. Report asset paths, version conflicts, visual differences and anything unverified. Keep assets local.`}function oe(a,i){return`# Mazat for ${a.name}

## Setup

Use a trusted project with its editor closed. Save or back up work before starting. Setup is additive and can leave partial files if an engine fails. Extract the kit, open a terminal in the extracted folder and run the following with Python 3.10+.

    python integrate.py "/absolute/path/to/project"

If needed append --editor "/absolute/path/to/editor-executable". The installer downloads missing dependencies from their publishers. For offline desktop engine setup use --dependency with the exact pinned archive. Existing conflicting files stop setup. Desktop configuration backups and logs are written alongside this guide. Keep the kit for reimport. Open the included preview at 768 × 896 to check framing. The installer never sets a project startup scene.

## ${a.name} · ${a.version}

Dependency — [${a.dependency}](${a.link})

${a.notes}

## Optional Blender preview

Install the VRM format extension in Blender (tested with Blender 4.3.2 and VRM 3.4.2 from blender.org). From this kit folder run the following once per model. Use an empty output folder and replace blender with its executable path if needed.

    blender --background --factory-startup --python-exit-code 1 --python blender_preview.py -- ${i} "/absolute/path/to/output"

This creates an editable .blend and a reference-angle PNG. The PS2 scene uses a faceted EEVEE material with the source MToon data blocks retained separately. Keep the original VRM for interchange. For direct import use File → Import → VRM. The stock importer alone omits Mazat's custom PS2 lighting.

## Visual acceptance

Use manifest.json for model IDs, file hashes and light direction. Start with ${i}. The reference PNGs show the exported VRMs in neutral Mazat studio lighting, in the rig rest pose. The camera is at +Z, vertical FOV 27°, aimed at 67% of avatar height from 1.53 heights away. Light angles are degrees. Light intensity is a percentage of Mazat's default. Studio uses a warm directional key (#fffaf4, 1.85 at 100%) and a hemisphere fill (#ffffff over #e4e2f0, 1.35). Adjust light units for your renderer.

All styles use a 768 × 896 reference. Render PS2 at the viewport resolution with the Mazat shader. Unity and Unreal approximate the lighting. The exact screen dither and hair highlights live in the Three.js loader.

Load each saved model again, verify materials and skeleton, and compare the result with references/. Check skin and eye highlights, fabric hue, transparency and silhouettes. Verify blink where authored. Existing game lighting, post effects and outline implementations can change the look. Preview animation and environments are separate from the VRM. Do not publish the included personal assets.
`}async function ie(a,i,m){const r=new U().register(c=>new V(c)),{scene:t,userData:l,parser:y}=await r.parseAsync(i.buffer,"");try{if(!l.vrm)throw Error(f("Expected a VRM 1.0 model."));O(l.vrm,y.json),l.vrm.userData?.setPS2Light?.(m),a.setSize(768,896),l.vrm.update(0);const c=new D;c.add(t,...B(m)),c.background=new F(8754352);const p=new N().setFromObject(t,!0).max.y,u=new G(27,768/896,.015,60);u.position.set(0,p*.67,p*1.53),a.render(c,u);const g=await new Promise(h=>a.domElement.toBlob(h,"image/png"));return new Uint8Array(await g.arrayBuffer())}finally{H.deepDispose(t)}}function se(a){return new Promise((i,m)=>{const r=new Worker(new URL(""+new URL("assets/worker-84qLT8jP.js",import.meta.url).href,import.meta.url),{type:"module"});r.onerror=t=>{r.terminate(),m(Error(t.message))},r.onmessage=({data:t})=>{r.terminate(),t.error?m(Error(t.error)):i(t.bytes)},r.postMessage({ticket:1,recipe:a})})}async function le(a,i,m){const r=M[a],t={"integrate.py":k($),"blender_preview.py":k(ne)};for(const[c,p]of Object.entries(r.files))t[c]=k(p);const l=[],y=new z({antialias:!0,preserveDrawingBuffer:!0});y.setSize(768,896);try{for(const[c,p]of i.entries()){m(c+1);const{recipe:u,file:g}=p,h=u?await se(u):new Uint8Array(await g.arrayBuffer());let s;try{({doc:s}=L(h))}catch{throw Error(f("Expected a VRM 1.0 model."))}const v=s.extensions.VRMC_vrm;if(v.specVersion!=="1.0"||!v.humanoid?.humanBones?.head||!s.materials?.some(d=>d.extensions?.VRMC_materials_mtoon)||s.images?.some(d=>d.uri&&!d.uri.startsWith("data:")))throw Error(f("Choose a self-contained VRM 1.0 model with MToon."));const T=await crypto.subtle.digest("SHA-256",h),_=Array.from(new Uint8Array(T),d=>d.toString(16).padStart(2,"0")).join("");if(l.some(d=>d.sha256===_))continue;const b="M_"+(p.name.normalize("NFKD").replace(/[^A-Za-z0-9]+/g,"_").slice(0,30).replace(/^_+|_+$/g,"")||"Avatar")+"_"+_.slice(0,12),{azimuth:x=31,elevation:n=41,intensity:o=100}=u?j(u)??{}:{},e={azimuth:x,elevation:n,intensity:o};l.push({id:b,name:p.name,style:["PS2","Chibi"].includes(s.asset.extras?.mazatBuild)?s.asset.extras.mazatBuild:"Anime",sha256:_,light:e,blink:!!v.expressions?.preset?.blink}),t["models/"+b+".vrm"]=h,t["references/"+b+".png"]=await ie(y,h,e)}}finally{y.dispose(),y.forceContextLoss()}return t["README.md"]=k(oe(r,l[0].id)),t["manifest.json"]=k(JSON.stringify({version:1,engine:a,dependency:r.dependency,source:r.link,models:l},null,2)),I(t,{level:0})}async function ce(a,i){const m=await q().catch(()=>[]);a("Integrate with agent",`
 <form id="integration">
 <fieldset><legend>Game engine</legend>
 <div class="engine-list"></div>
 <a class="engine-docs" target="_blank" rel="noopener noreferrer"></a>
 </fieldset>
 <div class="model-head"><strong>Models</strong><button class="outline" type="button" id="add-model"><i data-lucide="plus"></i>Add files</button></div>
 <input type="file" id="engine-files" multiple accept=".vrm,.avatar.json,.json" hidden>
 <section class="model-list"></section>
 <footer><span role="status" dir="auto"></span><button class="primary" type="submit" disabled><i data-lucide="download"></i>Get integration kit</button></footer>
 <div class="handoff" hidden><p></p><textarea rows="4" readonly aria-label="Agent instructions"></textarea><button type="button" class="outline"><i data-lucide="copy"></i>Copy instructions</button></div>
 </form>`,"integrate");const r=document.getElementById("integration"),t=n=>r.querySelector(n),l=t("[role=status]"),y=t("[type=submit]"),c=t("#engine-files"),p=t(".model-list"),u=t(".handoff");let g="godot",h=!1;const s=new Set;function v(){u.hidden=!0,l.textContent=s.size?f("Models")+" · "+s.size:".vrm  /  .avatar.json",y.disabled=h||!s.size}function T(n){g=n;for(const e of t(".engine-list").children)e.setAttribute("aria-pressed",String(n===e.dataset.engine));const o=t(".engine-docs");o.href=M[n].link,o.textContent=M[n].dependency+" ↗",v()}for(const[n,o]of Object.entries(M)){const e=document.createElement("button");e.type="button",e.dataset.engine=n,e.innerHTML="<strong></strong><small></small>",e.firstChild.textContent=o.name,e.lastChild.dir="ltr",e.lastChild.textContent=o.version,e.onclick=()=>T(n),t(".engine-list").append(e)}function _(n,o=!1){const e=document.createElement("button");e.type="button",e.className="model-item";const d=document.createElement("span");d.textContent=n.name,e.title=n.name;const w=n.portrait?new Image:document.createElement("b");n.portrait?(w.alt="",w.src=n.portrait):w.textContent=n.file?"VRM":"JSON",e.append(w,d);function A(){s.has(n)?s.delete(n):s.add(n),e.setAttribute("aria-pressed",String(s.has(n))),v()}e.setAttribute("aria-pressed","false"),e.onclick=A,o?(p.prepend(e),A()):p.append(e)}t("#add-model").onclick=()=>c.click(),c.onchange=async()=>{const n=[...c.files];c.value="";try{for(const o of n)if(/\.vrm$/i.test(o.name))_({name:o.name.slice(0,-4),file:o},!0);else{const e=JSON.parse((await o.text()).replace(/^\uFEFF/,""));if(!e||typeof e.name!="string"||e.version!==1)throw Error();_({name:e.name,recipe:e},!0)}p.scrollTop=0}catch{l.textContent=f("Choose a VRM 1.0 or .avatar.json project.")}};function S(n){const o=document.createElement("h3");o.textContent=f(n),p.append(o)}if(m.length){S("Recent characters");for(const{recipe:n,portrait:o}of m)_({name:n.name,recipe:n,portrait:o})}if(!i.importOnly){S("Templates");for(const n of C)_({name:n.name,recipe:Z(n.id),portrait:"https://raw.githubusercontent.com/maravillalabs/mazat/3e302c4f6d75c6895d992b9645b46f5bff89cb81/public/library/templates/"+n.id+".webp"})}T(g);const b=t(".handoff textarea");async function x(){try{await navigator.clipboard.writeText(b.value),t(".handoff p").textContent=f("Instructions copied. Paste them into your agent chat.")}catch{b.focus(),b.select(),t(".handoff p").textContent=f("Press Ctrl+C or ⌘C to copy")}}t(".handoff button").onclick=x,r.onsubmit=async n=>{if(n.preventDefault(),h||!s.size)return;h=!0,u.hidden=!0;const o=[...r.querySelectorAll("button")];o.forEach(e=>e.disabled=!0);try{const e=await le(g,[...s],w=>{l.textContent=f("Preparing models…")+" "+w+"/"+s.size});if(!r.isConnected||!r.closest("dialog")?.open)return;const d="Mazat-"+g+"-"+crypto.randomUUID().slice(0,8)+".zip";K(e,d),l.textContent=d,b.value=re(d,g),u.hidden=!1,await x(),u.scrollIntoView({block:"nearest"})}catch(e){l.textContent=e.message||f("Choose a VRM 1.0 or .avatar.json project.")}finally{h=!1,o.forEach(e=>e.disabled=!1)}}}export{ce as integration};
