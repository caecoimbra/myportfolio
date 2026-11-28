"""Transfer the visible forearm tattoo from Caetano's existing coin portrait."""

import math
import tempfile
from pathlib import Path

import bpy
import numpy as np
import OpenImageIO as oiio


def forearm_texture(portrait):
    # The four measured points follow the photographed forearm from wrist to elbow.
    photo = oiio.ImageBuf(str(portrait)).get_pixels()
    height, width = photo.shape[:2]
    across, along = np.meshgrid(np.linspace(-1, 1, 256), np.linspace(1, 0, 256))
    band = np.clip((across + .77) / 1.54, 0, 1)
    edge_a = (1-along[..., None])*np.array([.548, .673]) + along[..., None]*np.array([.925, .830])
    edge_b = (1-along[..., None])*np.array([.486, .756]) + along[..., None]*np.array([.810, .948])
    uv = edge_a*(1-band[..., None]) + edge_b*band[..., None]
    rgb = photo[(uv[..., 1]*(height-1)).astype(int), (uv[..., 0]*(width-1)).astype(int), :3]
    # Ink depresses the red channel and local warmth; preserve the line art
    # while dropping photographed skin, shadow along the shirt and the crop edges.
    red, green, blue = rgb.transpose(2, 0, 1)
    density = np.clip((.233 - red + .5*(green+blue)) / .122, 0, 1)
    density *= np.clip((.72-red)/.25, 0, 1) * np.clip((red-.19)/.14, 0, 1)
    density *= np.clip((.76 - np.abs(across))/.19, 0, 1)
    density *= np.clip(np.minimum(along, 1-along)/.075, 0, 1)
    skin = np.array([233, 179, 152])
    ink = np.array([70, 63, 67])
    pixels = (skin + (ink-skin)*density[..., None]*.88).astype(np.uint8)
    with tempfile.TemporaryDirectory() as directory:
        png = Path(directory) / 'forearm-ink.png'
        if not oiio.ImageBuf(np.ascontiguousarray(pixels)).write(str(png)):
            raise RuntimeError('Unable to bake the tattoo texture')
        image = bpy.data.images.load(str(png))
        image.name = 'Forearm • original portrait detail'
        image.pack()
    return image


def apply(body, rig, portrait):
    mesh = body.data
    surface = body.data.materials[0].copy()
    surface.name = 'Cae • forearm ink'
    nodes = surface.node_tree.nodes
    sample = nodes.new('ShaderNodeTexImage')
    sample.image = forearm_texture(portrait)
    surface.node_tree.links.new(sample.outputs['Color'], nodes.get('Principled BSDF').inputs['Base Color'])
    index = len(mesh.materials)
    mesh.materials.append(surface)
    uv = mesh.uv_layers.new(name='Forearm wrap')
    forearm = rig.data.bones['forearm.L']
    elbow, wrist = forearm.head_local, forearm.tail_local
    for polygon in mesh.polygons:
        if polygon.center.x < .14 or not wrist.z <= polygon.center.z <= elbow.z:
            continue
        polygon.material_index = index
        for loop in polygon.loop_indices:
            v = mesh.vertices[mesh.loops[loop].vertex_index].co
            t = max(0, min(1, (v.z-wrist.z)/(elbow.z-wrist.z)))
            centre = wrist.lerp(elbow, t)
            angle = math.atan2(v.y-centre.y, v.x-centre.x)
            u = (.54 + angle/math.tau) % 1
            uv.data[loop].uv = (u, t)
        # The cylindrical seam is on the underside, in completely uninked skin.
        us = [uv.data[loop].uv.x for loop in polygon.loop_indices]
        if max(us) - min(us) > .5:
            for loop in polygon.loop_indices:
                if uv.data[loop].uv.x < .5:
                    uv.data[loop].uv.x += 1
