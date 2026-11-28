"""Caetano's rounded portrait sculpt, in metres from the underside of the chin.

The radial profile describes both the frontal silhouette and the side profile.
Its front is sculpted continuously across the nose, orbits, cheeks and mouth.
The portrait, glasses, short hair and expression export as standard glTF meshes.
"""

import math
import random
import struct
import tempfile
import zlib
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector


TAU = 2 * math.pi
SKIN = "#E9B398"
EYE_LEVEL = 0.178

# Height, half-width, front and back. The strong change under the jaw matters
# especially in three quarters, where a spherical head loses the sitter's chin.
PROFILE = [
    (0.000, .007, -.054, -.039), (.005, .039, -.073, -.027),
    (.018, .063, -.085, .004), (.040, .086, -.088, .042),
    (.066, .103, -.086, .068), (.095, .115, -.089, .087),
    (.127, .122, -.095, .102), (.157, .126, -.097, .111),
    (.192, .127, -.096, .119), (.228, .129, -.097, .122),
    (.262, .128, -.094, .120), (.289, .125, -.087, .114),
    (.310, .119, -.077, .106), (.329, .108, -.065, .095),
    (.345, .091, -.050, .080), (.357, .071, -.035, .065),
    (.365, .046, -.018, .045), (.370, .019, .001, .026),
    (.371, .002, .011, .014),
]


def clamp(value, low=0.0, high=1.0):
    return min(high, max(low, value))


def smoothstep(low, high, value):
    value = clamp((value - low) / (high - low))
    return value * value * (3 - 2 * value)


def profile(z, column):
    """Cubic Hermite interpolation with derivatives in physical coordinates."""
    if z <= PROFILE[0][0]:
        return PROFILE[0][column]
    if z >= PROFILE[-1][0]:
        return PROFILE[-1][column]
    for index, nxt in enumerate(PROFILE[1:]):
        if z <= nxt[0]:
            row = PROFILE[index]
            before = PROFILE[max(0, index - 1)]
            after = PROFILE[min(len(PROFILE) - 1, index + 2)]
            span = nxt[0] - row[0]
            t = (z - row[0]) / span
            tangent_a = (nxt[column] - before[column]) / (nxt[0] - before[0])
            tangent_b = (after[column] - row[column]) / (after[0] - row[0])
            return ((2*t**3 - 3*t*t + 1) * row[column]
                    + (t**3 - 2*t*t + t) * span * tangent_a
                    + (-2*t**3 + 3*t*t) * nxt[column]
                    + (t**3 - t*t) * span * tangent_b)


def bell(x, z, cx, cz, width, height):
    return math.exp(-.5 * (((x-cx)/width)**2 + ((z-cz)/height)**2))


def relief(x, z):
    """Positive displacements are towards the viewer."""
    side = abs(x)
    nasal = (.020 * bell(x,z,0,.161,.014,.036)
             + .007 * bell(x,z,0,.193,.014,.029)
             + .025 * bell(x,z,0,.132,.020,.018)
             + .019 * bell(side,z,.022,.124,.0095,.011)
             - .0035 * bell(side,z,.015,.118,.004,.006)
             - .0015 * bell(side,z,.033,.117,.005,.011)
             + .006 * bell(x,z,0,.110,.008,.011)
             + .006 * bell(x,z,0,.105,.024,.022)
             - .002 * bell(side,z,.017,.114,.005,.005))
    orbital = (.0105 * bell(side,z,.054,.211,.032,.013)
               - .008 * bell(side,z,.054,.180,.029,.019)
               + .0058 * bell(side,z,.061,.158,.026,.010)
               + .0155 * bell(side,z,.072,.134,.031,.026))
    lower = (.007 * bell(x,z,0,.084,.041,.017)
             + .0065 * bell(x,z,0,.039,.029,.015)
             - .0028 * bell(x,z,0,.056,.028,.008)
             + .0018 * bell(side,z,.006,.099,.003,.009)
             - .0025 * bell(side,z,.043,.076,.007,.009))
    return nasal + orbital + lower


def section_y(x, z):
    """Front shell Y at an anatomical landmark, including the sculpted relief."""
    width, front, back = (profile(z, i) for i in (1,2,3))
    sx = clamp(abs(x)/max(.001,width))
    # A softly squared cross section leaves the cheeks and mouth on one face.
    exponent = 2.25
    depth = max(0, 1-sx**exponent)**(1/exponent)
    return (front+back)/2 - (back-front)/2*depth - depth**2*relief(x,z)


def shell(angle, z):
    width, front, back = (profile(z, i) for i in (1,2,3))
    sine, cosine = math.sin(angle), math.cos(angle)
    x = width * sine
    if cosine >= 0:
        y = section_y(x, z)
    else:
        y = (front+back)/2 - (back-front)/2*cosine
    return Vector((x,y,z))


def srgb(hex_color):
    values = [int(hex_color[i:i+2], 16)/255 for i in (1,3,5)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055)/1.055)**2.4
                 for v in values)


def material(name, value, rough=.55, metallic=0, alpha=1):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    rgba = (*srgb(value), 1)
    mat.diffuse_color = rgba
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgba
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Alpha"].default_value = alpha
    if alpha < 1:
        mat.surface_render_method = "BLENDED"
    return mat


def mesh_object(name, vertices, faces, mat, parent):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    mesh.polygons.foreach_set("use_smooth", [True]*len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    return obj


def empty(name, parent, location=(0,0,0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = location
    obj.empty_display_size = .006
    return obj


def grid_faces(rows, columns):
    return [(row*columns+c, row*columns+(c+1)%columns,
             (row+1)*columns+(c+1)%columns, (row+1)*columns+c)
            for row in range(rows-1) for c in range(columns)]


def capped_faces(rows, columns):
    faces = grid_faces(rows, columns)
    faces.append(tuple(reversed(range(columns))))
    faces.append(tuple(range((rows-1)*columns, rows*columns)))
    return faces


def oval(name, parent, mat, centre, radii, rings=14, sides=24, deform=None):
    points = []
    for row in range(rings+1):
        lat = -.499 * math.pi + .998*math.pi * row/rings
        for col in range(sides):
            ang = TAU*col/sides
            u, v, w = (math.sin(ang)*math.cos(lat),
                       -math.cos(ang)*math.cos(lat), math.sin(lat))
            if deform:
                p = deform(u,v,w)
            else:
                p = (centre[0]+radii[0]*u, centre[1]+radii[1]*v,
                     centre[2]+radii[2]*w)
            points.append(p)
    return mesh_object(name, points, capped_faces(rings+1,sides), mat, parent)


def spline(points, steps=4):
    """Interpolating Catmull-Rom for the bridge, temples and ear folds."""
    points = [Vector(p) for p in points]
    out = []
    for i in range(len(points)-1):
        a,b,c,d = (points[max(0,i-1)],points[i],points[i+1],
                   points[min(len(points)-1,i+2)])
        for k in range(steps):
            t = k/steps
            out.append(.5 * (2*b + (-a+c)*t + (2*a-5*b+4*c-d)*t*t
                             + (-a+3*b-3*c+d)*t**3))
    return out + [points[-1]]


class Tubes:
    """Batch small metal parts or hair strands into one smooth drawable."""
    def __init__(self):
        self.points = []
        self.faces = []

    def add(self, points, radius, sides=8, closed=False):
        points = [Vector(p) for p in points]
        count = len(points)
        start = len(self.points)
        for i, p in enumerate(points):
            before = points[(i-1)%count if closed else max(0,i-1)]
            after = points[(i+1)%count if closed else min(count-1,i+1)]
            tangent = (after-before).normalized()
            guide = Vector((0,1,0))
            if abs(tangent.dot(guide)) > .94:
                guide = Vector((0,0,1))
            a = guide.cross(tangent).normalized()
            b = tangent.cross(a).normalized()
            r = radius[i] if isinstance(radius,(list,tuple)) else radius
            for j in range(sides):
                angle = TAU*j/sides
                self.points.append(p + r*(math.cos(angle)*a+math.sin(angle)*b))
        for i in range(count if closed else count-1):
            for j in range(sides):
                n = (i+1)%count
                self.faces.append((start+i*sides+j, start+i*sides+(j+1)%sides,
                                   start+n*sides+(j+1)%sides, start+n*sides+j))
        if not closed:
            self.faces.append(tuple(start+j for j in reversed(range(sides))))
            self.faces.append(tuple(start+(count-1)*sides+j for j in range(sides)))

    def make(self, name, parent, mat):
        return mesh_object(name, self.points, self.faces, mat, parent)


def skin_tones(mesh):
    attr = mesh.color_attributes.new(name="Tint", type="BYTE_COLOR", domain="POINT")
    base, blush, shadow = (np.array(srgb(v)) for v in (SKIN,"#DE9070","#AF775D"))
    colors = np.empty((len(mesh.vertices),4), dtype=np.float32)
    for i, vertex in enumerate(mesh.vertices):
        x,y,z = vertex.co
        front = smoothstep(-.015,.095,-y)
        flush = front * (.48*bell(abs(x),z,.071,.129,.032,.029)
                         + .38*bell(x,z,0,.127,.024,.021))
        fold = front * (.22*bell(abs(x),z,.017,.112,.0045,.004)
                        + .24*bell(abs(x),z,.054,.167,.025,.009)
                        + .14*bell(abs(x),z,.052,.194,.026,.009)
                        + .10*bell(abs(x),z,.04,.076,.005,.005))
        colors[i,:3] = base*(1-flush-fold) + blush*flush + shadow*fold
        colors[i,3] = 1
    attr.data.foreach_set("color", colors.ravel())


def smile_skin(x, y, z):
    front = smoothstep(-.012,.078,-y)
    if not front:
        return (x,y,z)
    side = abs(x)
    mouth = bell(side,z,.034,.076,.016,.013)
    cheek = bell(side,z,.064,.129,.028,.026)
    lower = bell(side,z,.056,.159,.025,.009)
    return (x + math.copysign(.0036*mouth + .001*cheek,x)*front,
            y - (.0018*cheek + .0015*mouth)*front,
            z + (.0062*mouth + .0025*cheek + .0012*lower)*front)


def key_deform(obj, name, deform):
    obj.shape_key_add(name="Basis")
    key = obj.shape_key_add(name=name)
    for point in key.data:
        point.co = deform(*point.co)
    return key


def face_shell(parent, mat):
    sides = 120
    # Refinement follows the features. The broad back of the skull shares rings.
    levels = sorted(set(np.linspace(.0003,.107,21).tolist() +
                        np.linspace(.108,.207,39).tolist() +
                        np.linspace(.209,.363,27).tolist() + [.366,.368,.3695,.3708]))
    # Concentrate the existing vertices around the nose and lips. The smooth
    # back of the skull needs fewer columns than the narrow nostril wings.
    angles = [TAU*col/sides-math.pi for col in range(sides)]
    angles = [angle - .58*math.sin(angle) for angle in angles]
    points = [shell(angle,z) for z in levels for angle in angles]
    obj = mesh_object("Portrait • skin", points, capped_faces(len(levels),sides), mat,parent)
    skin_tones(obj.data)
    return obj, key_deform(obj,"Smile",smile_skin)


def lips(parent, upper, lower, parting):
    """Two nested lip surfaces share a curved seam and taper into the cheeks."""
    keys = []
    width = .041

    def middle(x):
        u = x/width
        return .0755 + .00075*u + .00185*u*u - .00040*math.cos(math.pi*u)

    for upper_lip, mat in ((True,upper),(False,lower)):
        points, faces = [], []
        columns, rows = 37, 7
        for row in range(rows):
            t = row/(rows-1)
            for col in range(columns):
                x = width * (2*col/(columns-1)-1)
                u = x/width
                envelope = max(0,1-u*u)**.75
                cupid = math.exp(-.5*((abs(u)-.24)/.16)**2)
                height = envelope*((.0050+.0016*cupid) if upper_lip else .0075)
                z = middle(x) + height*t*(1 if upper_lip else -1)
                # Sink outer margins into the skin, leaving soft lip volume.
                bulge = envelope*(.00075*(1-t)+(.00150 if upper_lip else .00210)*math.sin(math.pi*t)) + .00008
                points.append((x,section_y(x,z)-bulge,z))
        for i in range(rows-1):
            for j in range(columns-1):
                a = i*columns+j
                quad = (a,a+1,a+columns+1,a+columns)
                faces.append(quad if upper_lip else tuple(reversed(quad)))
        obj = mesh_object("Portrait • upper lip" if upper_lip else "Portrait • lower lip",
                          points,faces,mat,parent)
        # The vermilion fades into facial skin. A hard material boundary makes
        # the edges read like a second pair of lines even in a relaxed mouth.
        tint=obj.data.color_attributes.new(name="LipTint", type="BYTE_COLOR", domain="POINT")
        lip=np.array(mat.diffuse_color[:3])
        skin=np.array(srgb(SKIN))
        colors=np.ones((len(points),4),dtype=np.float32)
        for j in range(len(points)):
            row,col=divmod(j,columns)
            outer=smoothstep(.52,1,row/(rows-1))
            corner=smoothstep(.78,1,abs(2*col/(columns-1)-1))
            fade=.80*max(outer,corner)
            colors[j,:3]=lip*(1-fade)+skin*fade
        tint.data.foreach_set("color",colors.ravel())
        color=mat.node_tree.nodes.new("ShaderNodeVertexColor")
        color.layer_name="LipTint"
        shader=mat.node_tree.nodes["Principled BSDF"]
        mat.node_tree.links.new(color.outputs["Color"],shader.inputs["Base Color"])
        shader.inputs["Specular IOR Level"].default_value=.20
        keys.append(key_deform(obj,"Smile",smile_skin))
    line = Tubes()
    coords, widths = [], []
    for i in range(45):
        x = width*(2*i/44-1)
        z = middle(x)
        envelope = max(0,1-(x/width)**2)
        coords.append((x,section_y(x,z)-.00092*envelope-.00013,z))
        widths.append(.00041*(.05+.95*envelope)**.65)
    line.add(coords,widths,6)
    obj = line.make("Portrait • lip parting",parent,parting)
    keys.append(key_deform(obj,"Smile",smile_skin))
    return keys


def nose_details(parent, mat):
    # The saddles are set into the underside of the continuous nose sculpt.
    marks = Tubes()
    for sign in (-1,1):
        pts, widths = [], []
        for i in range(13):
            t = i/12
            x = sign*(.0124+.0108*t)
            z = .1153 + .0016*math.sin(math.pi*t) - .0002*t
            pts.append((x, section_y(x,z)-.00035, z))
            widths.append(.00009 + .00033*math.sin(math.pi*t)**.7)
        marks.add(pts,widths,6)
    return marks.make("Portrait • nostril folds",parent,mat)


def ears(parent, ear_mat, rim_mat, silver):
    folds, hoops = Tubes(), Tubes()
    for sign in (-1,1):
        def ear_shape(u,v,w):
            # Rotate the pinna toward the camera, then recess the warmer concha.
            u = u * (1+.12*w)
            outward = .0205*u + .0055*w
            depth = .0110*v
            if v < 0:
                depth += .0040*(-v)*math.exp(-1.9*(u*u+(w-.03)**2))
            return (sign*(.124 + .88*outward - .40*depth),
                    .003 + .40*outward + .88*depth, .141 + .045*w)

        ear = oval("Portrait • pinna "+str(sign),parent,ear_mat,
                   (0,0,0),(1,1,1),19,28,ear_shape)
        # ear_shape reflects in X for the opposite side
        if sign < 0:
            ear.data.flip_normals()
        points = []
        for u,w in [(-.16,-.34),(.09,-.13),(.32,.10),(.33,.35),(.09,.53),(-.30,.45)]:
            depth = -math.sqrt(max(.02,1-u*u-w*w))
            x,y,z = ear_shape(u,depth,w)
            points.append((x,y-.001,z))
        path = spline(points,4)
        folds.add(path,[.0001+.0017*math.sin(math.pi*i/(len(path)-1))**.6
                        for i in range(len(path))],8)
        x = sign*.131
        loop = [(x+sign*.0065*math.sin(TAU*i/36),
                 -.003+.0033*math.sin(TAU*i/36),
                 .094+.0081*math.cos(TAU*i/36)) for i in range(36)]
        hoops.add(loop,.0015,10,True)
    folds.make("Portrait • ear cartilage",parent,rim_mat)
    hoops.make("Portrait • silver hoops",parent,silver)


def brow(parent, mat, fibres_mat, sign):
    sections, ring = 34, 10
    verts = []
    for i in range(sections+1):
        t=i/sections
        envelope = .05+.95*max(0,math.sin(math.pi*t))**.59
        x=sign*(.026+.0715*t)
        z=.222+.0107*math.sin(math.pi*t)+.0016*math.sin(2*math.pi*t)-.0035*t
        z += (.0015 if sign > 0 else -.0004)*math.sin(math.pi*t)
        thick = (.0065-.0025*t)*envelope
        for j in range(ring):
            a=TAU*j/ring
            height=z+thick*math.cos(a)
            y=section_y(x,height)-.0011-.0029*envelope*math.sin(a)
            verts.append((x,y,height))
    obj=mesh_object("Portrait • brow "+str(sign),verts,capped_faces(sections+1,ring),
                    mat,parent)
    # Along positive X, the chosen ring travels from +Z towards -Y.
    if sign < 0:
        obj.data.flip_normals()
    def raise_brow(x,y,z):
        return (x,y-.0004,z+.0035*(1-.4*clamp((abs(x)-.026)/.072)))
    # Individual strokes follow the brow arch and change direction at its tail.
    fibres=Tubes()
    for i in range(24):
        start=.055+.83*i/23
        pts=[]
        for j in range(5):
            f=j/4
            t=start+(.034+.038*start)*f
            x=sign*(.026+.0715*t)
            z=.222+.0107*math.sin(math.pi*t)+.0016*math.sin(2*math.pi*t)-.0035*t
            z+=(.0015 if sign>0 else -.0004)*math.sin(math.pi*t)
            envelope=.05+.95*max(0,math.sin(math.pi*t))**.59
            thick=(.0065-.0025*t)*envelope
            cross=-.61+1.27*f+.07*math.sin(i*1.63)
            h=z+thick*cross
            depth=.0029*envelope*math.sqrt(max(.01,1-cross*cross))
            pts.append((x,section_y(x,h)-.0011-depth-.00008,h))
        fibres.add(pts,[.00011,.00030,.00033,.00024,.00007],5)
    strokes=fibres.make("Portrait • brow grain "+str(sign),parent,fibres_mat)
    return [key_deform(obj,"BrowLift",raise_brow),key_deform(strokes,"BrowLift",raise_brow)]


def eye(parent, eye_mat, glint_mat, sign):
    x = sign*.0532
    z = EYE_LEVEL + (.0004 if sign > 0 else 0)
    base = section_y(x,z)
    aim = empty("EyeAim.L" if sign>0 else "EyeAim.R",parent,(x,base-.0008,z))
    radius_x, radius_y, radius_z = .0115,.0068,.0178

    def orbital_y(dx,dz):
        return section_y(x+dx,z+dz)-base

    def squash(u,v,w):
        # A subtle turn along the orbital surface, rather than a pasted disc.
        dx,dz=radius_x*u*(1-.055*w),radius_z*w
        return (dx, radius_y*v+orbital_y(dx,dz), dz)

    def close(x0,y0,z0):
        centre = -.0045
        # The lid descends, the highlight sinks, and the closing line curves
        # gently with the lower lid. Orbit stays fixed for additive gaze input.
        target=centre+(z0-centre)*.035-.00065*(x0/radius_x)**2
        return (x0, orbital_y(x0,target)+(y0-orbital_y(x0,z0))*.24, target)

    iris = oval("Portrait • eye "+str(sign),aim,eye_mat,(0,0,0),(1,1,1),15,26,squash)
    glint_x,glint_z=-.0029,.0051
    glint_y=orbital_y(glint_x,glint_z)-radius_y*math.sqrt(
        1-(glint_x/radius_x)**2-(glint_z/radius_z)**2)
    glint = oval("Portrait • catchlight "+str(sign),aim,glint_mat,
                 (glint_x,glint_y-.00012,glint_z),(.00104,.00035,.00145),7,12)
    return aim, [key_deform(iris,"Blink",close), key_deform(glint,"Blink",close)]


def eyewear(parent, frame_mat, lens_mat, silver):
    frames, fillets = Tubes(), Tubes()
    # The panto has a broad, flatter upper outside corner, a dipping bridge,
    # and a narrower bottom. A circular wire reads very differently on him.
    outline=[(.0063,.1855),(.0106,.2012),(.026,.2124),(.050,.2180),
             (.078,.2217),(.098,.2198),(.1107,.2150),(.1154,.2075),
             (.1151,.1939),(.1100,.1740),(.1020,.1555),(.0880,.1420),
             (.0695,.1353),(.0515,.1355),(.0341,.1424),(.0202,.1548),
             (.0106,.1710)]
    for sign in (-1,1):
        rim=[(sign*x0, -.126+.021*(x0/.120)**2+.034*(z-.175), z)
             for x0,z in outline]
        contour=spline([rim[-1],*rim,rim[0],rim[1]],4)[4:4+4*len(rim)]
        radii=[]
        for x,y,z in contour:
            brow_weight=smoothstep(.190,.220,z)
            corner=smoothstep(.095,.113,abs(x))*smoothstep(.199,.214,z)
            bridge=smoothstep(.015,.007,abs(x))*smoothstep(.182,.200,z)
            radii.append(.00175+.0010*brow_weight+.0009*corner+.00045*bridge)
        frames.add(contour,radii,9,True)
        lens_points = [(sign*.060,-.122,.177)] + contour
        lens_faces = [(0,1+i,1+(i+1)%len(contour)) for i in range(len(contour))]
        if sign > 0:
            lens_faces = [tuple(reversed(f)) for f in lens_faces]
        mesh_object("Portrait • optical lens "+str(sign),lens_points,lens_faces,lens_mat,parent)
        arm_points=[(sign*.1146,-.106,.2050),(sign*.121,-.094,.2040),
                    (sign*.130,-.066,.1995),(sign*.132,-.032,.1911),
                    (sign*.131,.001,.182),(sign*.129,.014,.169),(sign*.126,.017,.155)]
        path = spline(arm_points,4)
        frames.add(path,[.0030-.0017*i/(len(path)-1) for i in range(len(path))],9)
        fillets.add(spline([(sign*.1144,-.1094,.2072),(sign*.1165,-.1075,.2071),
                            (sign*.1177,-.1056,.2068)],3),.00058,7)
    bridge = spline([(-.00795,-.1260,.1920),(-.0063,-.1291,.1958),
                     (-.0034,-.1311,.1972),(0,-.1315,.1974),
                     (.0034,-.1311,.1972),(.0063,-.1291,.1958),
                     (.00795,-.1260,.1920)],4)
    frames.add(bridge,.00225,10)
    frames.make("Portrait • panto frame and temples",parent,frame_mat)
    fillets.make("Portrait • frame hinges",parent,silver)


def hairline(angle):
    # Forehead, temples, sides and nape have independently shaped boundaries.
    theta = abs(angle)
    stations = [(0,.317), (.29,.319), (.57,.316), (.79,.303),
                (.97,.289), (1.10,.267), (1.23,.217), (1.42,.198),
                (1.70,.191), (1.93,.153), (2.34,.132), (math.pi,.128)]
    for (p,z),(q,w) in zip(stations,stations[1:]):
        if theta <= q:
            return z+(w-z)*smoothstep(p,q,theta)+.0007*math.sin(6*angle)
    return stations[-1][1]


def haircut_point(angle, height):
    base = hairline(angle)
    z = base+(.3709-base)*height
    p = shell(angle,z)
    thick = .00020+.00125*smoothstep(0,.46,height)
    # Last rings tuck up over the crown, where radial offsets would leave a seam.
    w = smoothstep(.32,.370,z)
    p.x += thick*math.sin(angle)*(1-w)
    p.y -= thick*math.cos(angle)*(1-w)
    p.z += thick*w
    return p


def hair_texture():
    """A deterministic packed sRGB map, including skin fade and tiny short fibres."""
    width,height = 640,256
    rng = np.random.default_rng(29)
    xv,yv = np.meshgrid(np.arange(width),np.arange(height))
    u,v = xv/(width-1), 1-yv/(height-1)
    angle = np.abs((u-.5)*TAU)
    # Width in UV compensates for the much shorter crop on the forehead.
    transition = .20+.12*np.sin(angle/2)**2
    variation = (.012*np.sin(TAU*u*17)+.006*np.sin(TAU*u*41+1.3))
    density = np.clip((v+variation)/transition,0,1)
    density *= density*(3-2*density)
    roots = np.array([128.,118.,103.])
    skin = np.array([233.,179.,152.])
    base = skin[None,None,:]*(1-density[:,:,None]) + roots[None,None,:]*density[:,:,None]
    base += ((rng.normal(0,3.5,(height,width)) * density
              + 2.7*np.sin(TAU*u*8+6*v)*density)[:,:,None])
    # At this length the scalp reads through. Layer short tapered strokes with
    # roots darker than tips; geometry only supplies the outermost fine fringe.
    for _ in range(27000):
        px=int(rng.integers(width)); py=int(rng.integers(height))
        coverage=density[py,px]
        if rng.random() > .09+.91*coverage:
            continue
        theta=(px/width-.5)*TAU
        dx=rng.normal(1.20*math.sin(theta-.50),1.0)
        dy=-rng.uniform(1.8,5.7)
        shade=rng.choice((-1.,1.))*rng.uniform(13,49)*(.40+.60*coverage)
        for k in range(5):
            amount=k/4
            xx=int(round(px+amount*dx))%width
            yy=min(height-1,max(0,int(round(py+amount*dy))))
            base[yy,xx] += shade*(1-.55*amount)
    pixels=np.clip(base,0,255).astype(np.uint8)
    def chunk(kind,payload):
        return (struct.pack(">I",len(payload))+kind+payload
                +struct.pack(">I",zlib.crc32(kind+payload)&0xffffffff))
    scanlines=b"".join(bytes([0])+row.tobytes() for row in pixels)
    png=(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",width,height,8,2,0,0,0))
         +chunk(b"IDAT",zlib.compress(scanlines,7))+chunk(b"IEND",b""))
    with tempfile.TemporaryDirectory() as folder:
        path=Path(folder)/"ash-blond-fibre.png"
        path.write_bytes(png)
        image=bpy.data.images.load(str(path))
        image.pack()
    return image


def buzzcut(parent, mat, fuzz_mat):
    cols,rows=112,30
    points=[haircut_point(TAU*c/cols-math.pi,r/(rows-1))
            for r in range(rows) for c in range(cols)]
    faces=grid_faces(rows,cols)
    faces.append(tuple(range(cols*(rows-1),cols*rows)))
    obj=mesh_object("Portrait • close ash blond crop",points,faces,mat,parent)
    uv=obj.data.uv_layers.new(name="CropUV")
    for face in obj.data.polygons:
        indices=list(face.vertices)
        is_seam=any(i%cols==0 for i in indices) and any(i%cols==cols-1 for i in indices)
        for loop, index in zip(face.loop_indices,indices):
            row, col=divmod(index,cols)
            u=1 if is_seam and col==0 else col/cols
            uv.data[loop].uv=(u,row/(rows-1))
    tex=mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image=hair_texture()
    mat.node_tree.links.new(tex.outputs["Color"],mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    rng=random.Random(39)
    verts, triangles=[],[]
    for _ in range(950):
        angle=rng.uniform(-math.pi,math.pi)
        height=rng.uniform(.15,.96)
        p=haircut_point(angle,height)
        near=haircut_point(angle+.008,height)
        up=haircut_point(angle,height+.005)
        tangent=(near-p).normalized()
        rising=(up-p).normalized()
        normal=tangent.cross(rising).normalized()
        half_width=rng.uniform(.00012,.00021)*tangent
        length=rng.uniform(.0009,.00195)
        tip=p+length*(.69*rising+.62*normal+rng.uniform(-.45,.45)*tangent)
        start=len(verts)
        verts.extend((p-half_width,p+half_width,tip))
        triangles.append((start,start+1,start+2))
    fuzz_mat.use_backface_culling=False
    mesh_object("Portrait • hairline fibres",verts,triangles,fuzz_mat,parent)


def build_head(anchor):
    """Attach the sculpt at a chin-level anchor; all dimensions are metres."""
    parent=empty("CaePortrait",anchor)
    skin=material("Portrait skin • vertex tint",SKIN,.59)
    nodes=skin.node_tree.nodes
    shader=nodes["Principled BSDF"]
    color=nodes.new("ShaderNodeVertexColor")
    color.layer_name="Tint"
    skin.node_tree.links.new(color.outputs["Color"],shader.inputs["Base Color"])
    shader.inputs["Subsurface Weight"].default_value=.035
    shader.inputs["Subsurface Scale"].default_value=.010
    shader.inputs["Specular IOR Level"].default_value=.22
    face,skin_smile=face_shell(parent,skin)
    smile=[skin_smile]
    smile += lips(parent,material("Upper lip • rosewood","#C47B70",.60),
                  material("Lower lip • apricot","#D58C7D",.57),
                  material("Lip crease","#895951",.73))
    nose_details(parent,material("Warm nostril shadow","#BF907D",.72))
    silver=material("Brushed silver","#D3D6D7",.25,.83)
    ears(parent,material("Pinna • warm peach","#E6A88C",.60),
         material("Ear fold • apricot","#DEA185",.58),silver)
    brow_mat=material("Dark ash brow","#5E4639",.68)
    brow_mat.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=.20
    brow_grain=material("Brow • fine fibres","#80624D",.78)
    brows=[key for s in (-1,1) for key in brow(parent,brow_mat,brow_grain,s)]
    eye_mat=material("Warm dark onyx eyes","#1B1818",.24)
    eye_mat.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=.21
    shine=material("Eye catchlight","#E2DCD0",.3)
    blink,aims=[],[]
    for s in (-1,1):
        aim,keys=eye(parent,eye_mat,shine,s)
        aims.append(aim)
        blink.extend(keys)
    eyewear(parent,material("Dark smoke panto acetate","#272222",.30,.03),
            material("Clear optical glass","#A4B0B6",.27,0,.015),silver)
    hair_mat=material("Buzz cut • ash blond","#857C6C",.84)
    hair_mat.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value=.13
    buzzcut(parent,hair_mat,material("Buzz cut • fine tips","#A79B85",.86))
    return {"root":parent, "eyes":aims, "face":face,
            "smile":smile, "blink":blink, "brows":brows}


def animate_face(head, timing=None):
    """Acting in scene frames (24 fps). The browser may still aim both eyes."""
    blink=[(1,0),(10,0),(12,.2),(13,1),(14,.86),(16,0),
           (42,0),(44,.32),(45,1),(47,.03),(49,0),
           (104,0),(106,.2),(107,1),(109,.18),(111,0),(145,0)]
    smile=[(1,0),(52,0),(59,.10),(65,.61),(72,1),(79,.92),
           (86,.57),(94,.09),(99,0),(145,0)]
    brow_lift=[(1,.04),(8,.33),(18,.08),(32,.38),(40,.10),(48,.14),
               (60,.35),(71,.70),(78,.59),(93,.05),(114,.18),(145,0)]
    if timing:
        blink=timing.get("blink",blink)
        smile=timing.get("smile",smile)
        brow_lift=timing.get("brows",brow_lift)
    for keys,sequence in ((head["blink"],blink),(head["smile"],smile),
                          (head["brows"],brow_lift)):
        for key in keys:
            for frame,value in sequence:
                key.value=value
                key.keyframe_insert(data_path="value",frame=frame,group=key.name)
