"""Build Caetano's articulated figure and the six-second entrance in Blender.

The face is a separate sculpt. Parent its local-space geometry to HeadMount,
whose origin is under the chin. Blender space is metres, Z up, facing -Y.
"""

from math import atan2, cos, exp, pi, radians, sin, sqrt, tau

import bpy
from mathutils import Matrix, Quaternion, Vector


FPS = 24
LAST_FRAME = 145
TREADS = ((.54, .525), (.20, .350), (-.14, .175), (-.48, 0))
SIDES = (("L", 1), ("R", -1))
PELVIS = Vector((0, 0, .80))
CHEST = Vector((0, 0, 1.11))
CHIN = Vector((0, 0, 1.335))
FOOTFALLS = {"L": ((59, 78, 1), (100, 119, 3)),
             "R": ((79, 99, 2), (121, 134, 3))}


def smooth(lo, hi, value):
    t = min(1.0, max(0.0, (value - lo) / (hi - lo)))
    return t * t * (3.0 - 2.0 * t)


def eased_keys(keys, frame):
    for (a, p), (b, q) in zip(keys, keys[1:]):
        if frame <= b:
            t = smooth(a, b, frame)
            return p + (q - p) * t
    return keys[-1][1]


def flow(keys, frame):
    """Nonuniform cubic Hermite interpolation through the breakdown poses."""
    for i, ((a, p), (b, q)) in enumerate(zip(keys, keys[1:])):
        if frame > b:
            continue
        t = max(0.0, (frame - a) / (b - a))
        prev_f, prev_p = keys[max(0, i - 1)]
        next_f, next_p = keys[min(len(keys) - 1, i + 2)]
        left = (q - prev_p) * (b-a) / (b-prev_f)
        right = (next_p - p) * (b-a) / (next_f-a)
        return ((2*t**3 - 3*t*t + 1)*p + (t**3 - 2*t*t + t)*left
                + (-2*t**3 + 3*t*t)*q + (t**3 - t*t)*right)
    return keys[-1][1]


def srgb(hex_color):
    values = [int(hex_color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055)**2.4 for v in values) + (1,)


def material(name, hex_color, roughness, metal=0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    color = srgb(hex_color)
    mat.diffuse_color = color
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = color
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metal
    return mat


def body_weight(z):
    hips = 1 - smooth(.84, 1.02, z)
    chest = smooth(.97, 1.16, z)
    return {"pelvis": hips, "spine": 1 - hips - chest, "chest": chest}


class Surface:
    """Accumulate one drawable per material; weights live on the sewing rings."""

    def __init__(self, name, mat):
        self.name, self.mat = name, mat
        self.vertices, self.faces, self.weights = [], [], []

    def vertex(self, point, weights):
        index = len(self.vertices)
        self.vertices.append(tuple(point))
        self.weights.append({weights: 1} if isinstance(weights, str) else weights)
        return index

    def bridge(self, lower, upper):
        for j in range(len(lower)):
            k = (j + 1) % len(lower)
            self.faces.append((lower[j], lower[k], upper[k], upper[j]))

    def ring(self, points, weights):
        return [self.vertex(p, weights(p) if callable(weights) else weights) for p in points]

    def bake(self, collection, rig, subdivision=0):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        # Mirrored panels and finger tubes share materials but have independent winding.
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(self.name, mesh)
        collection.objects.link(obj)
        mesh.materials.append(self.mat)
        for poly in mesh.polygons:
            poly.use_smooth = True
        obj.parent = rig
        groups = {}
        for i, weights in enumerate(self.weights):
            for bone, amount in weights.items():
                if amount <= .00001:
                    continue
                if bone not in groups:
                    groups[bone] = obj.vertex_groups.new(name=bone)
                groups[bone].add([i], amount, "REPLACE")
        if subdivision:
            subsurf = obj.modifiers.new("Tailoring", "SUBSURF")
            subsurf.levels = subsurf.render_levels = subdivision
            # Apply in rest pose so the web mesh receives the same topology and
            # interpolated joint weights as the authoring scene.
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.modifier_apply(modifier=subsurf.name)
        armature = obj.modifiers.new("Skeleton", "ARMATURE")
        armature.object = rig
        armature.use_deform_preserve_volume = True
        return obj


def ellipse(x, y, z, rx, ry, count):
    return [(x + rx*sin(tau*j/count), y - ry*cos(tau*j/count), z) for j in range(count)]


def lathe(surface, rows, weight, count=24):
    rings = []
    for i, row in enumerate(rows):
        ring = surface.ring(ellipse(*row, count), weight(i) if callable(weight) else weight)
        if rings:
            surface.bridge(rings[-1], ring)
        rings.append(ring)
    surface.faces.extend((tuple(reversed(rings[0])), tuple(rings[-1])))
    return rings


def tube(surface, points, radii, weights, sides=8, closed=False):
    points = [Vector(p) for p in points]
    rings = []
    for i, point in enumerate(points):
        before = points[(i-1) % len(points)] if closed else points[max(i-1,0)]
        after = points[(i+1) % len(points)] if closed else points[min(i+1,len(points)-1)]
        tangent = (after-before).normalized()
        seed = Vector((0, 1, 0)) if abs(tangent.y) < .85 else Vector((1, 0, 0))
        axis_x = tangent.cross(seed).normalized()
        axis_y = tangent.cross(axis_x)
        radius = radii[i] if isinstance(radii, (tuple, list)) else radii
        pts = [point + radius*(axis_x*cos(tau*j/sides) + axis_y*sin(tau*j/sides)) for j in range(sides)]
        ring = surface.ring(pts, weights(i) if callable(weights) else weights)
        if rings:
            surface.bridge(rings[-1], ring)
        rings.append(ring)
    if closed:
        surface.bridge(rings[-1],rings[0])
    else:
        surface.faces.extend((tuple(reversed(rings[0])), tuple(rings[-1])))


def anatomy(side):
    leg = (Vector((side*.092,.008,.81)), Vector((side*.102,-.032,.465)), Vector((side*.104,.012,.105)))
    arm = (Vector((side*.174,.001,1.222)), Vector((side*.222,.013,.996)), Vector((side*.248,-.009,.793)))
    return leg, arm


def create_rig(group):
    data = bpy.data.armatures.new("CaeSkeleton")
    rig = bpy.data.objects.new("CaeRig", data)
    group.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")

    def bone(name, head, tail, parent=None):
        b = data.edit_bones.new(name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = data.edit_bones[parent]

    bone("pelvis", PELVIS, (0,0,.94))
    bone("spine", (0,0,.94), CHEST, "pelvis")
    bone("chest", CHEST, (0,0,1.275), "spine")
    bone("head", CHIN, CHIN + Vector((0,0,.323)), "chest")
    fingers = {}
    for suffix, side in SIDES:
        s = "." + suffix
        (hip, knee, ankle), (shoulder, elbow, wrist) = anatomy(side)
        bone("thigh"+s, hip, knee, "pelvis")
        bone("shin"+s, knee, ankle, "thigh"+s)
        bone("foot"+s, ankle, (ankle.x,-.132,.057), "shin"+s)
        bone("upper_arm"+s, shoulder, elbow, "chest")
        bone("forearm"+s, elbow, wrist, "upper_arm"+s)
        bone("hand"+s, wrist, wrist + Vector((0,0,-.097)), "forearm"+s)
        for index, (dx, drop, length, spread, radius) in enumerate((
            (-.029,.041,.045,-.027,.011), (-.021,.080,.055,-.009,.0094),
            (-.005,.087,.059,-.002,.0098), (.012,.086,.053,.005,.0091), (.027,.077,.044,.012,.008))):
            base = wrist + Vector((side*dx,-.004,-drop))
            delta = Vector((side*spread,-.007,-length))
            mid, tip = base + delta*.55, base + delta
            name = f"digit{index}{s}"
            bone(name, base, mid, "hand"+s)
            bone(name+".tip", mid, tip, name)
            fingers[name] = (base, mid, tip, radius)
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.select_set(False)
    mount = bpy.data.objects.new("HeadMount", None)
    group.objects.link(mount)
    mount.parent, mount.parent_type, mount.parent_bone = rig, "BONE", "head"
    # Bone parenting uses the tail and bone axes. HeadMount must have camera
    # independent local identity (including quaternion) for runtime gaze.
    head = data.bones["head"]
    bone_tail = head.matrix_local @ Matrix.Translation((0, head.length, 0))
    mount.matrix_parent_inverse = bone_tail.inverted() @ Matrix.Translation(CHIN)
    mount.empty_display_size = .04
    return rig, fingers


def sew_shirt(shirt, trim, skin, silver):
    # The two sleeves grow directly out of armholes cut in the torso. Raising
    # the arm therefore deforms the shoulder and armpit as a continuous cloth.
    profiles = [(.795,.169,.106),(.801,.174,.111),(.821,.175,.114),
                (.878,.171,.109),(.951,.166,.108),(1.031,.164,.108),
                (1.090,.171,.113),(1.123,.180,.115),(1.159,.185,.114),
                (1.198,.186,.103),(1.228,.173,.094),(1.249,.150,.080),
                (1.261,.105,.069),(1.264,.079,.061)]
    segments, bottom, top, half = 32, 7, 11, 4
    holes = ((8,1,"L"), (24,-1,"R"))
    rings = []
    for i, (z, rx, ry) in enumerate(profiles):
        row = []
        for j in range(segments):
            a = tau*j/segments
            drape = exp(-((z-.87)/.15)**2)
            r = 1 + (.029*sin(5*a + 12*z)+.017*cos(8*a-8*z))*drape
            x, y = rx*sin(a)*r, .008-ry*cos(a)*r
            fold = .005*sin(3*a+.5) * exp(-((z-.84)/.10)**2)
            weights = body_weight(z)
            if z > 1.115:
                side_weight = .46*smooth(.095,.175,abs(x)) * (1-smooth(1.234,1.27,z))
                weights = {k:v*(1-side_weight) for k,v in weights.items()}
                weights["upper_arm."+("L" if x > 0 else "R")] = side_weight
            row.append(shirt.vertex((x,y,z+fold), weights))
        if rings:
            for j in range(segments):
                if bottom < i <= top and any(c-half <= j < c+half for c,_,_ in holes):
                    continue
                k = (j+1) % segments
                shirt.faces.append((rings[-1][j], rings[-1][k], row[k], row[j]))
        rings.append(row)
    shirt.faces.append(tuple(reversed(rings[0])))
    hem = []
    for idx in rings[0]:
        x,y,z = shirt.vertices[idx]
        hem.append((x*1.012,.008+(y-.008)*1.012,z+.003))
    tube(trim,hem,.0015,lambda i:body_weight(hem[i][2]),6,closed=True)
    for center, side, suffix in holes:
        front, back = center-half, center+half
        boundary = ([rings[bottom][j] for j in range(front,back+1)]
                    + [rings[i][back] for i in range(bottom+1,top+1)]
                    + [rings[top][j] for j in range(back-1,front-1,-1)]
                    + [rings[i][front] for i in range(top-1,bottom,-1)])
        prev = boundary
        for progress, cx, cz, rx, ry in ((.30,.190,1.191,.058,.064),(.59,.198,1.153,.060,.064),
                                        (.82,.206,1.114,.061,.063),(.93,.210,1.090,.063,.063),
                                        (.98,.2105,1.084,.063,.063),(1,.211,1.080,.062,.062)):
            row = []
            for idx in boundary:
                p = Vector(shirt.vertices[idx])
                a = atan2((p.z-1.185)/.064, (p.y-.008)/.082)
                target = Vector((side*(cx + rx*sin(a)),.006+ry*cos(a),cz+.013*sin(a)+.0015*cos(3*a)))
                pt = p.lerp(target, min(1,progress*1.6)) if progress < .5 else target
                row.append(shirt.vertex(pt, {"upper_arm."+suffix:.58+.42*progress, "chest":.42*(1-progress)}))
            shirt.bridge(prev, row)
            prev = row
        # A folded cotton edge and open underside keep the arms separate from
        # the sleeve fabric. A single closing ngon makes a round shoulder cap.
        inside, stitch = [], []
        for idx in prev:
            x,y,z = shirt.vertices[idx]
            inside.append(shirt.vertex((side*.211+(x-side*.211)*.94,
                                        .006+(y-.006)*.94,z+.0015),"upper_arm."+suffix))
            stitch.append((side*.211+(x-side*.211)*1.008,.006+(y-.006)*1.008,z+.007))
        shirt.bridge(prev,inside)
        tube(trim,stitch,.0015,"upper_arm."+suffix,6,closed=True)
    lathe(trim, [(0,.008,1.253,.086,.069),(0,.008,1.259,.089,.071),
                 (0,.008,1.266,.084,.067),(0,.008,1.268,.076,.061)], "chest", 36)
    neck_rows = [(0,.015,1.249,.069,.056),(0,.011,1.273,.064,.054),
                 (0,.011,1.312,.058,.051),(0,.014,1.347,.060,.053),(0,.018,1.373,.061,.053)]
    lathe(skin, neck_rows, lambda i: {"chest":1-i/4, "head":i/4}, 32)
    necklace(silver,profiles)


def necklace(silver,shirt_profiles):
    # A chain worn over a tee follows the actual fabric envelope in front, then
    # wraps the side of the neck where the shirt tapers sharply into the collar.
    side = []
    for x,z in ((0,1.152),(.024,1.159),(.046,1.174),(.064,1.196),
                (.077,1.220),(.082,1.243),(.080,1.254),(.075,1.260)):
        for (az,ax,ay),(bz,bx,by) in zip(shirt_profiles,shirt_profiles[1:]):
            if az<=z<=bz:
                t=(z-az)/(bz-az)
                rx,ry=ax+(bx-ax)*t,ay+(by-ay)*t
                surface_y=.008-ry*sqrt(max(0,1-(x/rx)**2))
                side.append(Vector((x,surface_y-.0048,z)))
                break
    side.extend(Vector(v) for v in ((.072,-.036,1.269),(.068,-.009,1.278),
                                    (.062,.022,1.280),(.054,.048,1.280),
                                    (.031,.064,1.279),(0,.069,1.278)))
    points = [Vector((-p.x,p.y,p.z)) for p in reversed(side)] + side[1:]
    # Arc-length parameters give the individual silver links a uniform pitch.
    knots = [(0,points[0])]
    for p in points[1:]:
        knots.append((knots[-1][0] + (p-knots[-1][1]).length,p))
    length = knots[-1][0]
    count = 62
    spacing = length/count
    centers = [flow(knots,length*i/count) for i in range(count)]
    tube(silver,centers,.00085,"chest",5,closed=True)
    for i,center in enumerate(centers):
        along = (centers[(i+1)%count] - centers[i-1]).normalized()
        outward = Vector((center.x*8, (center.y-.010)*8, .14))
        outward = (outward-along*outward.dot(along)).normalized()
        cross = along.cross(outward)
        link_axis = (.76*cross+(.65 if i%2 else -.65)*outward).normalized()
        ring = [center+along*(spacing*.68*cos(tau*j/8))+link_axis*(.0022*sin(tau*j/8)) for j in range(8)]
        tube(silver,ring,.00088,"chest",5,closed=True)


def sew_trousers(denim):
    count, tops = 24, {}
    for suffix, side in SIDES:
        s = "." + suffix
        (hip,knee,ankle), _ = anatomy(side)
        # Rings run up from the ankle. Several rings around the knee distribute
        # flexion through denim. The high ring dips into the inseam.
        shape = [(1.020,.051,.051),(1.004,.056,.053),(.991,.056,.053),(.979,.054,.052),
                 (.968,.051,.050),(.948,.055,.056),(.92,.053,.052),(.88,.054,.052),
                 (.78,.057,.055),(.68,.060,.058),(.58,.062,.060),
                 (.535,.060,.058),(.5,.061,.060),(.465,.062,.062),(.41,.065,.063),
                 (.32,.067,.065),(.23,.072,.070),(.14,.081,.078),(.085,.086,.082)]
        prev,seam,seam_weights = None,[],[]
        for k,(t,rx,ry) in enumerate(shape):
            center = hip.lerp(knee,2*t) if t < .5 else knee.lerp(ankle,2*t-1)
            shin = smooth(.36,.64,t)
            pelvis = (1-smooth(.06,.22,t))*.48
            ring = []
            for j in range(count):
                a = tau*j/count
                ripple = (.027*cos(3*a + 29*t)*exp(-((t-.51)/.13)**2)
                          + .039*cos(2*a-33*t)*exp(-((t-.94)/.065)**2))
                point = (center.x + side*rx*(1+ripple)*sin(a), center.y-ry*(1+ripple)*cos(a),
                         center.z + .004*cos(a+.4)*exp(-((t-.98)/.06)**2)
                         - (.022*max(0,-sin(a))**3 if k==len(shape)-1 else 0))
                ring.append(denim.vertex(point, {"thigh"+s:(1-shin)*(1-pelvis),"shin"+s:shin,"pelvis":pelvis}))
            if prev:
                denim.bridge(prev,ring)
            else:
                denim.faces.append(tuple(reversed(ring)))
            prev = ring
            p = Vector(denim.vertices[ring[6]])
            seam.append(p+Vector((side*.0012,0,0)))
            seam_weights.append(denim.weights[ring[6]])
        tops[suffix] = prev
        tube(denim,seam,.0016,lambda i:seam_weights[i],5)
    left, right = tops["L"], tops["R"]
    back, front = 14,22
    for j in range(back,front):
        denim.faces.append((left[j],left[j+1],right[j+1],right[j]))
    outside = list(range(front,count)) + list(range(back+1))
    edge = [left[j] for j in outside] + [right[j] for j in reversed(outside)]
    angles = [atan2(denim.vertices[i][0]/.166, (.008-denim.vertices[i][1])/.088) for i in edge]
    for z, rx, ry, amount in ((.779,.163,.099,.27),(.808,.161,.103,.07),(.845,.148,.092,0),(.852,.144,.089,0)):
        row = []
        for a in angles:
            x = rx*sin(a)
            row.append(denim.vertex((x,.008-ry*cos(a),z),{"pelvis":1-amount, "thigh."+("L" if x>=0 else "R"):amount}))
        denim.bridge(edge,row)
        edge = row
    denim.faces.append(tuple(edge))


def sew_arms_and_shoes(skin, leather, sole, fingers):
    for suffix, side in SIDES:
        s = "." + suffix
        (_,_,ankle), (shoulder,elbow,wrist) = anatomy(side)
        sizes = [(.12,.045,.046),(.25,.048,.046),(.35,.044,.043),(.43,.039,.040),
                 (.47,.036,.039),(.50,.035,.038),(.54,.035,.036),(.60,.040,.038),
                 (.68,.041,.038),(.78,.036,.034),(.88,.030,.029),(.96,.026,.024),
                 (1,.025,.023),(1.045,.030,.022),(1.095,.035,.022),(1.16,.037,.020),
                 (1.19,.035,.017),(1.205,.029,.013)]
        rows = []
        for t,rx,ry in sizes:
            if t <= .5:
                p = shoulder.lerp(elbow,2*t)
            elif t <= 1:
                p = elbow.lerp(wrist,2*t-1)
            else:
                p = wrist + Vector((0,-.001,-(t-1)*.423))
            rows.append((*p,rx,ry))
        def arm_weights(i):
            t = sizes[i][0]
            bend, hand = smooth(.385,.615,t), smooth(.92,1.08,t)
            return {"upper_arm"+s:1-bend,"forearm"+s:bend*(1-hand),"hand"+s:bend*hand}
        lathe(skin, rows, arm_weights, 20)
        for index in range(5):
            name = f"digit{index}{s}"
            base,mid,tip,r = fingers[name]
            positions = [base,base.lerp(mid,.47),mid,mid.lerp(tip,.48),mid.lerp(tip,.84),tip]
            def digit_weights(i):
                distal = smooth(1.3,3.5,i)
                palm = .5 if i==0 else 0
                return {"hand"+s:palm, name:(1-palm)*(1-distal), name+".tip":distal}
            tube(skin, positions, [r,r,r*.90,r*.82,r*.67,r*.25], digit_weights)
        x = ankle.x
        lathe(sole,[(x,-.051,.001,.049,.093),(x,-.055,.003,.055,.103),
                    (x,-.056,.012,.058,.109),(x,-.056,.025,.057,.109),
                    (x,-.055,.031,.055,.106)],"foot"+s,24)
        lathe(leather,[(x,-.054,.027,.055,.105),(x,-.058,.042,.057,.107),
                       (x,-.058,.055,.055,.105),(x,-.054,.071,.051,.096),
                       (x,-.035,.084,.050,.077),(x,-.010,.104,.047,.059),
                       (x,.009,.113,.044,.048)],"foot"+s,24)
        for i in range(3):
            y,z = -.098+i*.016,.073+i*.006
            tube(sole,[(x-.026,y,z-.004),(x-.009,y-.001,z),(x+.010,y+.003,z+.001),
                       (x+.026,y+.006,z-.003)],.0029,"foot"+s,6)


def vector_keys(keys):
    return [(f, Vector(v)) for f,v in keys]


# The root never stops abruptly at a footfall. The small lateral shifts put
# the pelvis over the foot carrying weight before the opposite leg lifts.
ROOT_KEYS = vector_keys((
    (1,(.009,.655,1.288)), (9,(.006,.651,1.286)), (15,(-.005,.641,1.273)),
    (21,(-.016,.654,1.195)), (24,(-.015,.655,1.219)), (27,(-.009,.639,1.303)),
    (30,(.002,.620,1.387)), (33,(.007,.601,1.433)), (36,(.006,.579,1.402)),
    (40,(-.001,.555,1.296)), (45,(-.010,.536,1.221)), (51,(-.012,.538,1.268)),
    (56,(-.032,.529,1.280)), (61,(-.055,.510,1.263)), (69,(-.045,.455,1.218)),
    (78,(.008,.360,1.108)), (84,(.050,.286,1.100)), (92,(.048,.166,1.054)),
    (99,(-.004,.019,.927)), (105,(-.054,-.071,.923)), (112,(-.047,-.174,.858)),
    (119,(.006,-.327,.759)), (126,(.046,-.392,.753)), (134,(.020,-.427,.768)),
    (141,(.006,-.434,.775)), (145,(.005,-.435,.773))))

# Wrist paths are in the torso's authoring coordinates. The separate hand
# direction makes the forearm lead, then lets the palm and fingers follow.
WAVE_WRIST = vector_keys((
    (1,(.246,-.063,.848)), (12,(.250,-.059,.846)), (22,(.255,.063,.854)),
    (29,(.273,-.038,.966)), (35,(.295,-.144,1.026)), (43,(.290,-.093,.932)),
    (48,(.278,-.023,.874)), (54,(.283,-.050,.926)), (60,(.324,-.095,1.140)),
    (65,(.340,-.120,1.258)), (69,(.365,-.119,1.292)), (74,(.345,-.134,1.304)),
    (79,(.382,-.121,1.284)), (84,(.351,-.130,1.264)), (91,(.306,-.102,1.066)),
    (99,(.274,-.041,.858)), (109,(.298,-.073,.870)), (120,(.262,.043,.850)),
    (132,(.250,-.044,.846)), (145,(.246,-.056,.843))))
WAVE_DIRECTION = vector_keys((
    (1,(-.04,-.16,-1)), (21,(.07,.16,-1)), (32,(.07,-.53,-.78)),
    (44,(.10,-.27,-.92)), (52,(.06,-.25,-.94)), (58,(.19,-.81,-.47)),
    (62,(.38,-.78,.40)), (66,(.28,-.18,.94)), (70,(.44,-.13,.88)),
    (75,(-.23,-.16,.97)), (80,(.36,-.12,.93)), (85,(-.12,-.23,.96)),
    (89,(.05,-.69,.63)), (93,(.11,-.91,-.18)), (100,(.02,-.19,-.99)),
    (145,(-.04,-.16,-1))))
OTHER_WRIST = vector_keys((
    (1,(-.245,-.043,.841)), (14,(-.248,-.045,.848)), (22,(-.258,.080,.855)),
    (30,(-.278,-.034,.939)), (35,(-.300,-.122,1.004)), (44,(-.313,-.042,.916)),
    (50,(-.277,.038,.859)), (59,(-.258,-.031,.845)), (72,(-.293,-.111,.872)),
    (79,(-.288,-.070,.858)), (91,(-.272,.078,.856)), (99,(-.258,.014,.843)),
    (111,(-.286,-.110,.880)), (121,(-.254,-.028,.849)),
    (133,(-.242,.018,.840)), (145,(-.243,-.041,.841))))


def turn(pitch=0, roll=0, yaw=0):
    return (Quaternion((0,0,1), radians(yaw)) @ Quaternion((0,1,0), radians(roll))
            @ Quaternion((1,0,0), radians(pitch)))


def rigid(origin, q):
    return Matrix.Translation(origin) @ q.to_matrix().to_4x4()


def two_bone(pivot, target, length_a, length_b, pole):
    axis = (target-pivot).normalized()
    distance = min(length_a+length_b-.0002,max(abs(length_a-length_b)+.0002,(target-pivot).length))
    side = (pole-axis*pole.dot(axis)).normalized()
    a = (length_a**2-length_b**2+distance**2) / (2*distance)
    return pivot + a*axis + sqrt(max(0,length_a**2-a*a))*side, pivot + distance*axis


def aimed(rest, name, start, end, twist):
    original = twist @ rest[name].to_quaternion()
    axis = original @ Vector((0,1,0))
    return rigid(start, axis.rotation_difference((end-start).normalized()) @ original)


def sole_anchor(suffix, level, entry=False):
    side = 1 if suffix=="L" else -1
    y,z = TREADS[level]
    return Vector((side*.105,y + (.070 if entry else .004) + (.009 if side==1 else -.010),z))


def foot_trajectory(suffix, frame):
    side = 1 if suffix=="L" else -1
    # Both feet have their own lift-off and impact, separated by two frames.
    launch, landing = (26,40) if side==1 else (27,42)
    entry = sole_anchor(suffix,0,True)
    standing = sole_anchor(suffix,0)
    if frame < launch:
        return entry, 0
    if frame < landing:
        t = (frame-launch)/(landing-launch)
        position = entry.lerp(standing,smooth(0,1,t))
        position.z += (.174 if side==1 else .149)*sin(pi*t)**1.22
        pitch = eased_keys(((0,0),(.22,13),(.54,4),(.81,-9),(1,0)),t)
        return position,pitch
    prev_level = 0
    for start,end,level in FOOTFALLS[suffix]:
        if frame < start:
            break
        target = sole_anchor(suffix,level)
        if frame < end:
            t = (frame-start)/(end-start)
            # On a descending staircase the leading shoe must first travel
            # past the upper nosing, then lower its heel into the next step.
            advance = smooth(0,.91,t)
            point = standing.lerp(target,advance)
            reach = level-prev_level
            height = .120 if reach==1 else (.146 if reach==2 else .097)
            point.z = (standing.z + (target.z-standing.z)*smooth(.27,1,t)
                       + height*sin(pi*t)**1.14)
            point.x += side*.015*sin(pi*advance)
            pitch = eased_keys(((0,0),(.20,12),(.47,2),(.73,-12),(1,0)),t)
            return point,pitch
        standing,prev_level = target,level
    return standing,0


def pose_matrices(rest, frame):
    root = flow(ROOT_KEYS,frame)
    stepping = smooth(53,70,frame)*(1-smooth(127,142,frame))
    sway = sin((frame-59)*pi/20.5)*stepping
    impulse = eased_keys(((1,-1),(16,2),(22,14),(29,-6),(35,-3),(45,10),(53,0),(145,0)),frame)
    pelvis_q = turn(2+impulse*.38+2*stepping,-3.7*sway,1-5.2*sway)
    chest_q = turn(impulse+2.6*stepping,2.8*sway,1+6.5*sway)
    chest = root + pelvis_q @ (CHEST-PELVIS)

    def upper(point):
        return chest + chest_q @ (Vector(point)-CHEST)

    mats = {"pelvis":rigid(root,pelvis_q @ rest["pelvis"].to_quaternion()),
            "spine":rigid(root+pelvis_q @ Vector((0,0,.14)),pelvis_q.slerp(chest_q,.54) @ rest["spine"].to_quaternion()),
            "chest":rigid(chest,chest_q @ rest["chest"].to_quaternion())}
    # The eyes and the neck can respond to the pointer as an additive layer.
    # These rotations are the character's intentional glance at the next tread.
    pitch = eased_keys(((1,-2),(11,-4),(19,8),(26,12),(34,-3),(43,6),(49,9),
                        (60,-2),(68,-5),(81,-3),(92,8),(107,11),(122,5),(139,-2),(145,-2)),frame)
    yaw = eased_keys(((1,-5),(11,7),(19,5),(32,1),(47,-5),(61,7),(71,11),
                      (84,7),(96,-4),(113,-7),(127,1),(142,6),(145,6)),frame)
    roll = eased_keys(((1,2),(12,-2),(23,-3),(34,2),(48,3),(63,-4),(73,-6),
                       (85,-3),(101,2),(117,-2),(136,1),(145,0)),frame)
    mats["head"] = rigid(upper(CHIN),turn(pitch,roll,yaw) @ rest["head"].to_quaternion())
    for suffix,side in SIDES:
        s = "."+suffix
        (hip,knee,ankle),(shoulder,elbow,wrist) = anatomy(side)
        real_hip = root + pelvis_q @ (hip-PELVIS)
        ground,pitch = foot_trajectory(suffix,frame)
        foot_q = turn(pitch,0,side*3)
        contact = Vector((ankle.x,-.055,.001))
        desired = ground + foot_q @ (ankle-contact)
        apex,real_ankle = two_bone(real_hip,desired,(knee-hip).length,(ankle-knee).length,
                                   Vector((side*.10,-1,0)))
        mats["thigh"+s] = aimed(rest,"thigh"+s,real_hip,apex,pelvis_q)
        mats["shin"+s] = aimed(rest,"shin"+s,apex,real_ankle,foot_q)
        mats["foot"+s] = rigid(real_ankle,foot_q @ rest["foot"+s].to_quaternion())
        target = upper(flow(WAVE_WRIST if suffix=="L" else OTHER_WRIST,frame))
        start = upper(shoulder)
        wave = smooth(51,63,frame)*(1-smooth(86,97,frame)) if suffix=="L" else 0
        # The arm uncoils slightly away from the ribcage during the greeting.
        pole = Vector((side*(.44+.45*wave),.8-.61*wave,-.39-.59*wave))
        mid,end = two_bone(start,target,(elbow-shoulder).length,(wrist-elbow).length,pole)
        mats["upper_arm"+s] = aimed(rest,"upper_arm"+s,start,mid,chest_q)
        mats["forearm"+s] = aimed(rest,"forearm"+s,mid,end,chest_q)
        if suffix=="L":
            direction = chest_q @ flow(WAVE_DIRECTION,frame).normalized()
            # At rest the palm faces the thigh. It gradually supinates toward
            # the visitor, retaining a readable thumb silhouette at the peak.
            openness = smooth(50,66,frame)*(1-smooth(86,101,frame))
            dorsal = Vector((.90*(1-openness)+.07, .32+.68*openness, .08))
            dorsal = (dorsal-direction*dorsal.dot(direction)).normalized()
            basis = Matrix((direction.cross(dorsal).normalized(),direction,dorsal)).transposed()
            mats["hand"+s] = rigid(end,basis.to_quaternion())
        else:
            direction = chest_q @ Vector((.045,-.16,-1)).normalized()
            dorsal = Vector((-.95,.35,.07))
            dorsal = (dorsal-direction*dorsal.dot(direction)).normalized()
            mats["hand"+s] = rigid(end,Matrix((direction.cross(dorsal),direction,dorsal)).transposed().to_quaternion())
    return mats


def animate(scene, rig, fingers):
    scene.render.fps,scene.frame_start,scene.frame_end = FPS,1,LAST_FRAME
    rest = {b.name:b.matrix_local.copy() for b in rig.data.bones}
    previous = {}
    for frame in range(1,LAST_FRAME+1):
        matrices = pose_matrices(rest,frame)
        for name,desired in matrices.items():
            bone,pose = rig.data.bones[name],rig.pose.bones[name]
            if bone.parent:
                parent = bone.parent.name
                basis = bone.convert_local_to_pose(desired,rest[name],parent_matrix=matrices[parent],
                                                   parent_matrix_local=rest[parent],invert=True)
            else:
                basis = bone.convert_local_to_pose(desired,rest[name],invert=True)
            p,q,_ = basis.decompose()
            if name in previous:
                q.make_compatible(previous[name])
            previous[name] = q.copy()
            pose.location,pose.rotation_quaternion = p,q
            pose.keyframe_insert("location",frame=frame,group=name)
            pose.keyframe_insert("rotation_quaternion",frame=frame,group=name)
        for name in fingers:
            index = int(name[5])
            wave = smooth(56+index*.7,66+index*.6,frame)*(1-smooth(84+index*.5,96+index*.5,frame)) if name.endswith(".L") else 0
            curl = .31+.032*index-wave*(.30+.022*index)
            curl += wave*.041*sin((frame-67)*.47-index*.55)
            spread = wave*(index-2)*.059
            for extra,ratio in (("",1),(".tip",.68)):
                pb = rig.pose.bones[name+extra]
                pb.rotation_mode = "XYZ"
                pb.rotation_euler = (curl*ratio,0,0 if extra else spread)
                pb.keyframe_insert("rotation_euler",frame=frame,group=name+extra)
    rig.animation_data.action.name = "CaeEntrance"
    for f,n in ((1,"Meet the visitor"),(21,"Anticipation"),(33,"Airborne"),(41,"Landing"),
                (45,"Weight settles"),(70,"Wave"),(78,"First step"),(99,"Second step"),
                (119,"Third step"),(134,"Feet together"),(145,"At rest")):
        scene.timeline_markers.new(n,frame=f)
    scene.frame_set(1)


def build_body(scene=None):
    scene = scene or bpy.context.scene
    group = bpy.data.collections.new("Cae Character")
    scene.collection.children.link(group)
    rig,fingers = create_rig(group)
    skin = Surface("CaeBodySkin",material("Cae Skin","E9B398",.58))
    cotton = Surface("CaeTee",material("Cae Black Cotton","222427",.87))
    trim = Surface("CaeCollar",material("Cae Ribbed Collar","15171A",.81))
    denim = Surface("CaeTrousers",material("Cae Charcoal Twill","353C47",.83))
    leather = Surface("CaeSneakers",material("Cae Graphite Leather","262C32",.61))
    soles = Surface("CaeSoles",material("Cae Rubber","C7C6BF",.74))
    silver = Surface("CaeChain",material("Cae Chain Silver","DEDCD8",.31,.59))
    sew_shirt(cotton,trim,skin,silver)
    sew_trousers(denim)
    sew_arms_and_shoes(skin,leather,soles,fingers)
    for surface,subdiv in ((cotton,1),(trim,0),(denim,1),(leather,1),(soles,0),(silver,0),(skin,1)):
        surface.bake(group,rig,subdiv)
    animate(scene,rig,fingers)
    return rig


def step_part(group, name, parent, at, size, mat, radius):
    mesh = bpy.data.meshes.new(name)
    dx,dy,dz = [v*.5 for v in size]
    coords = [(x*dx,y*dy,z*dz) for x,y,z in
              ((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1))]
    mesh.from_pydata(coords,[],((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)))
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name,mesh)
    group.objects.link(obj)
    obj.parent,obj.location = parent,at
    bevel = obj.modifiers.new("Soft edges","BEVEL")
    bevel.width,bevel.segments,bevel.harden_normals = radius,3,True
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    return obj


def build_steps(scene=None):
    scene = scene or bpy.context.scene
    group = bpy.data.collections.new("Emerging steps")
    scene.collection.children.link(group)
    stone = material("StepStone","383940",.41,.32)
    rim = material("StepAccent","D3A26D",.36,.44)
    emitter = rim.node_tree.nodes.get("Principled BSDF")
    emitter.inputs["Emission Color"].default_value = srgb("CF9555")
    emitter.inputs["Emission Strength"].default_value = .22
    for i,(y,z) in enumerate(TREADS):
        parent = bpy.data.objects.new(f"StepRoot.{i}",None)
        group.objects.link(parent)
        parent.empty_display_size = .05
        parent.location = (0,y,z)
        step_part(group,f"Step.{i}",parent,(0,0,-.030),(.74,.340,.060),stone,.016)
        step_part(group,f"StepRim.{i}",parent,(0,-.169,-.031),(.581,.006,.0065),rim,.0025)
        if i == 0:
            continue
        start,end = ((47,72),(73,91),(94,111))[i-1]
        for f,scale,drop in ((1,.001,-.058),(start,.001,-.058),(end,1,0),(LAST_FRAME,1,0)):
            parent.scale = (scale,scale,scale)
            parent.location.z = z+drop
            parent.keyframe_insert("scale",frame=f,group="Emerge")
            parent.keyframe_insert("location",frame=f,group="Emerge")
        parent.animation_data.action.name = f"Emerge.{i}"
    scene.frame_set(scene.frame_current)
    return group
