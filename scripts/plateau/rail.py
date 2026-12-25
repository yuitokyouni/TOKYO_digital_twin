"""Build the walkable station floor outline, not all the BIM rooms.
Usage: python3 scripts/plateau/rail.py 13101_chiyoda-ku_ubld-mlit_2023_citygml_1_op.zip
Run at checkout root, with Shapely 2.1+, numpy and scipy. See register_rail.md.
"""
import sys, json, math
from pathlib import Path
from shapely import Polygon, box, LineString, union_all, constrained_delaunay_triangles, get_parts
from shapely.ops import split
from register_rail import load

rooms=load(Path(sys.argv[1]),True)
assert len(rooms)==736
rooms=list(rooms.items())
used={}
def room(i):
    uid,rings=rooms[i]
    used[i]=uid
    return union_all([Polygon([(352.65968558+.18691173*(x-1300)+.98237671*(z-700),
                                 12.25866716-.98237671*(x-1300)+.18691173*(z-700))
                                for x,z,_ in r]).buffer(0) for r in rings if len(r)>=4])
assert rooms[363][0].startswith("room_705adedd") and rooms[358][0].startswith("room_2122e9c4")
def cut(i,x,z,X,Z):
    return room(i).intersection(box(x,z,X,Z))
# Public portion at JR, M12 model join and Otemachi diagonal.
parts=[
    cut(363,111,-177,155,-130),cut(363,121,-131,137,-121),box(104,-140.6,118,-135.7),
    cut(677,124,-184,158,-159),room(415),
    cut(154,182,-365,201,-339),cut(358,30,-397,212,-362).difference(room(263)),
    # T09 central underpass. Mask exit stairs and paid area.
    room(268),room(589),cut(328,-104,-401,10,-375),
    # First bay after the West Gate. Only the paid concourse immediately
    # behind this bank is included, not the rest of the B2 mezzanine.
    cut(327,-71.05,-383,-62.95,-377.41),box(-71.05,-382.7,-62.95,-379.2),
    # Stair landing edges have millimetre to decimetre gaps in source.
    box(24.8,-390.5,25.9,-386.4),box(30,-390.4,31,-386.4),
    # Public link through the tower, missing from 2023 file. Estimated,
    # based on Metro concourse map and the two registered landings.
    box(-3.5,-411,3.5,-397),box(-4,-501,6,-410),
    room(636),cut(654,-7,-578,5.8,-527),room(369),room(682),
    # Z08 western end, bridge to Chiyoda. Visual recesses are separate
    # from the navigation outline. North/south limits estimated from
    # rooms 237/411, 211 and the station plan, not a measured survey.
    box(-232.8,-575.55,-182.35,-564.35),box(-182.5,-575.05,-177.9,-570.04),
    box(-232.8,-565,-220.35,-550),box(-232.8,-550,-224.8,-391.95),
    box(-225,-500,-221,-460),box(-232.8,-392,-207.32,-381),
    # Otemon Gate and the paid transfer to the end of the T09 platform.
    # Schematic alignment: left before the gate, stairs, diagonal, two flights.
    box(-217,-405,-207.4,-391.8),box(-209,-398.5,-192,-392.9),
    Polygon([(-192,-398.5),(-177,-389.8),(-177,-384.2),(-192,-392.9)]),
    box(-177,-389.8,-120,-384.2),box(-121,-391,-105,-383),
    # M18 dogleg in front of the fare line and branch to Z08.
    box(-2.8,-555,5.8,-548.2),box(-1,-565,3,-553),
    # T09 west to C11 and I09 including the breaks in the mezzanine.
    cut(686,-181,-382,-102,-371),room(64),box(-192.6,-379.95,-183.6,-371.4),
    box(-220,-381,-207,-369),cut(336,-221,-392,-207,-380),
    cut(725,-218.45,-370,-202.5,-121.6)
]
# Limit to the concourse connected to the main stair.
shape=union_all(parts).buffer(.27,join_style=2).buffer(-.27,join_style=2).simplify(.09)
shape=max(get_parts(shape),key=lambda p:p.area)
# L-shaped return on the edge of the paid apron. Keep it narrower than
# the hall posts, but cut *after* buffering so it cannot be filled back in.
shape=shape.difference(union_all([box(-182.4,-570.20,-177.65,-569.91),
                                 box(-178,-571.48,-177.65,-569.91)]))
print('Registered floor area',round(shape.area),shape.bounds)
assert shape.bounds[0]<-208 and shape.bounds[1]<-578 and shape.bounds[3]>-140
shape=Polygon(shape.exterior,[l for l in shape.interiors if Polygon(l).area>.5])
# Subdivide at stair ends so interpolation never crosses an elevation change.
gates=json.loads(Path(__file__).with_name('gates.json').read_text())
# Short visual depth beyond the turnstiles. These approximate pockets
# do not participate in collision or the public floor shown on the map.
shell=union_all([shape,box(-201.35,-580.35,-182.35,-575.35),
                  box(-226,-550,-214,-407)])
for x,z,a,w,*_ in gates:
    s,c=math.sin(a),math.cos(a)
    shell=shell.union(Polygon([(x+c*u+s*v,z-s*u+c*v)
          for u,v in [(-w/2+.18,.5),(w/2-.18,.5),(w/2-.18,-6.2),(-w/2+.18,-6.2)]]))
# Short preview past the link to Nijubashimae, not a second walking surface.
shell=shell.union(box(-212,-123,-206,-106))
# A and F on the Toei layout. The chamfer and short northern return
# match rooms 553/137; add each to the visual shell only.
shell=union_all([shell,room(553),room(137),
                 box(-210.6,-356.49,-208,-350.6),
                 box(-208.5,-358.5,-206.3,-356.24),
                 Polygon([(-210.6,-350.7),(-210.1,-350.9),(-205.84,-345),(-206.1,-344.6)])])
shell=Polygon(shell.exterior,[l for l in shell.interiors if Polygon(l).area>.4])
pieces=[shell]
for axis,val,a,b in [
 *[('z',z,90,220) for z in (-168,-180,-349,-362)],
 *[('x',x,-406,-360) for x in (30.4,25.4,13.6,8.7,-103,-181,-184,-192,-197,-202,-207)],
 *[('z',z,-12,10) for z in (-403,-408.5,-518,-523,-527,-530)],
 *[('x',x,-590,-568) for x in (-7,-16)],
 *[('x',x,-593,-550) for x in (-65,-90)],
 *[('x',x,-407,-382.5) for x in (-205,-197,-143,-135,-128,-122)]
]:
    l=LineString([(val,a),(val,b)] if axis=='x' else [(a,val),(b,val)])
    pieces=[q for p in pieces for q in split(p,l).geoms if q.area>1e-6]
vertices={}
def v(pt):
    return tuple(round(k,2) for k in pt)
def idx(pt):
    key=v(pt)
    return vertices.setdefault(key,len(vertices))
faces=[]
for p in pieces:
    for t in get_parts(constrained_delaunay_triangles(p)):
        tri=[idx(c) for c in list(t.exterior.coords)[:-1]]
        if len(set(tri))==3:faces.extend(tri)
loops=[[v(c) for c in list(l.coords)[:-1]] for l in [shape.exterior,*shape.interiors]]
walls=[[v(c) for c in list(l.coords)[:-1]] for l in [shell.exterior,*shell.interiors]]
out=Path('client/data/rail.js')
with out.open('w') as f:
    print('// 国土交通省 Project PLATEAU UC23-05 (2023) 地下街モデルを加工。CC BY 4.0',file=f)
    print('// Rebuild with scripts/plateau/rail.py. Joins and accessible limits estimated.',file=f)
    for key,value in [('railLoops',loops),('railWalls',walls),('railGates',gates),('railVertices',list(vertices)),('railFaces',faces)]:
        print('export const '+key+'='+json.dumps(value,ensure_ascii=False,separators=(',',':'))+';',file=f)
print(len(vertices),len(faces)//3,'triangles',len(loops),'loops',sorted(used))
