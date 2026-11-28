"""Build the interactive asset and, optionally, its editable scene and review film.

blender -b --factory-startup --python-exit-code 1 --python scripts/avatar/build.py
Pass -- --blend <path.blend> or -- --movie <path.mp4> for review outputs.
"""

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


SOURCE = Path(__file__).resolve().parent
sys.path.insert(0, str(SOURCE))

import head
import motion
import tattoo


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--glb', type=Path, default=SOURCE.parents[1] / 'dist/assets/cae-intro.glb')
    parser.add_argument('--blend', type=Path)
    parser.add_argument('--movie', type=Path)
    return parser.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])


def output(path):
    path = path.resolve()
    path.parent.mkdir(parents=True, exist_ok=True)
    return str(path)


def export_character(scene, path):
    # The browser supplies the camera, studio light and transparent background.
    scene.frame_set(scene.frame_start)
    bpy.ops.export_scene.gltf(
        filepath=output(path), export_format='GLB', export_yup=True,
        export_animations=True, export_animation_mode='SCENE',
        export_anim_scene_split_object=False, export_force_sampling=True,
        export_optimize_animation_size=True, export_anim_slide_to_zero=True,
        export_skins=True, export_morph=True, export_morph_animation=True,
        export_shared_accessors=True, export_morph_normal=False, export_try_sparse_sk=True,
        export_texcoords=True, export_tangents=False, export_extras=False,
    )


def point_at(obj, target):
    obj.rotation_euler = (target - obj.location).to_track_quat('-Z', 'Y').to_euler()


def area_light(scene, name, position, target, color, watts, size):
    light = bpy.data.lights.new(name, 'AREA')
    light.shape = 'DISK'
    light.size = size
    light.energy = watts
    light.color = color
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = position
    point_at(obj, Vector(target))


def smoothstep(start, end, value):
    t = min(1, max(0, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def create_camera(scene, mount):
    data = bpy.data.cameras.new('Portrait to steps')
    data.type = 'ORTHO'
    camera = bpy.data.objects.new('Opening camera', data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    # Pull away during the anticipation so both shoes are framed before the jump.
    for frame in sorted({*range(scene.frame_start, scene.frame_end + 1, 2), scene.frame_end}):
        scene.frame_set(frame)
        open_up = smoothstep(11, 34, frame)
        settle = smoothstep(93, 145, frame)
        chin = mount.matrix_world.translation
        close = chin + Vector((0, -.038, .13))
        wide = Vector((0, .12 - .44 * settle, 1.12 - .25 * settle))
        target = close.lerp(wide, open_up)
        yaw = math.radians(9 + 20 * open_up)
        elevation = math.radians(4 + 9 * open_up)
        camera.location = target + Vector((
            5 * math.sin(yaw) * math.cos(elevation),
            -5 * math.cos(yaw) * math.cos(elevation),
            5 * math.sin(elevation),
        ))
        point_at(camera, target)
        data.ortho_scale = .68 + (2.77 - .26 * settle - .68) * open_up
        camera.keyframe_insert('location', frame=frame)
        camera.keyframe_insert('rotation_euler', frame=frame)
        data.keyframe_insert('ortho_scale', frame=frame)


def set_up_studio(scene, mount):
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.taa_render_samples = 24
    scene.render.resolution_x = 768
    scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = 'AgX'
    scene.render.film_transparent = False
    scene.world = bpy.data.worlds.new('Deep petrol')
    scene.world.use_nodes = True
    background = scene.world.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value = (.035, .064, .071, 1)
    background.inputs['Strength'].default_value = .50

    bpy.ops.mesh.primitive_plane_add(size=150, location=(0, 0, -.133))
    floor = bpy.context.object
    floor.name = 'Studio floor'
    mat = bpy.data.materials.new('Studio • matte petrol')
    mat.diffuse_color = (.015, .030, .034, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = mat.diffuse_color
    shader.inputs['Roughness'].default_value = .92
    floor.data.materials.append(mat)

    area_light(scene, 'Key • large softbox', (-2.2, -3.6, 4.5), (0, .16, 1.45), (1, .91, .82), 350, 3.0)
    area_light(scene, 'Fill • near camera', (2.5, -3.0, 2.5), (0, .10, 1.45), (.79, .88, 1), 185, 2.8)
    area_light(scene, 'Bounce • beneath face', (-.3, -2.2, .85), (0, .12, 1.65), (1, .87, .76), 40, 2.1)
    area_light(scene, 'Rim • shoulder and hair', (1.0, 2.7, 3.6), (0, .15, 1.52), (.80, .92, 1), 380, 2.5)
    create_camera(scene, mount)
    scene.frame_set(scene.frame_start)
    if bpy.context.screen:
        for area in bpy.context.screen.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_perspective = 'CAMERA'
                area.spaces.active.overlay.show_overlays = False
                area.spaces.active.shading.type = 'MATERIAL'


def render_movie(scene, path):
    settings = scene.render.image_settings
    settings.media_type = 'VIDEO'
    settings.file_format = 'FFMPEG'
    scene.render.ffmpeg.format = 'MPEG4'
    scene.render.ffmpeg.codec = 'H264'
    scene.render.ffmpeg.constant_rate_factor = 'HIGH'
    scene.render.filepath = output(path)
    bpy.ops.render.render(animation=True)


def main():
    args = arguments()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 1, 145
    rig = motion.build_body(scene)
    tattoo.apply(bpy.data.objects['CaeBodySkin'], rig, SOURCE.parents[1] / 'dist/assets/caetano-portrait.webp')
    mount = bpy.data.objects['HeadMount']
    character = head.build_head(mount)
    head.animate_face(character)
    motion.build_steps(scene)
    export_character(scene, args.glb)
    if args.blend or args.movie:
        set_up_studio(scene, mount)
    if args.blend:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=output(args.blend), compress=True)
    if args.movie:
        render_movie(scene, args.movie)


if __name__ == '__main__':
    main()
