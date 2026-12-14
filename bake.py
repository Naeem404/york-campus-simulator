import json, math, re
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import linemerge

root=ET.parse('keele.osm').getroot()
def tags(n):
    return {t.get('k'):t.get('v') for t in n.findall('tag')}
def xy(n):
    return (round((float(n.get('lon'))+79.503)*80450,1),round((43.7738-float(n.get('lat')))*111120,1))
nodes={n.get('id'):xy(n) for n in root.findall('node')}
trees=[xy(n) for n in root.findall('node') if tags(n).get('natural')=='tree']
ways={w.get('id'):[nodes[n.get('ref')] for n in w.findall('nd')] for w in root.findall('way')}
buildings=[]
metadata=[]
campus=Polygon(ways['15396822']).buffer(10)
entries=[xy(n) for n in root.findall('node') if tags(n).get('entrance') in ('main','yes')]
ground=[]
def add(t,p):
    if len(p)<2 or t.get('indoor') or t.get('tunnel')=='yes' or t.get('location')=='underground': return
    name=t.get('name','')
    if p[0]==p[-1] and len(p)>3:
        poly=Polygon(p).simplify(.38)
        if poly.area<3 or not (-1200<poly.centroid.x<875 and -900<poly.centroid.y<770):return
        pts=list(poly.exterior.coords)[:-1]
        if 'building' in t:
            h=re.search(r'[\d.]+',t.get('height',''))
            h=float(h[0]) if h else float(t.get('building:levels','3') or 3)*3.8+1
            if t['building']=='roof': return
            floors=max(1,round(float(t.get('building:levels',h/3.8))))
            floors={'Ross Building':10,'Scott Library':5,'Bergeron Centre for Engineering Excellence':5,'Second Student Centre':4,'Kaneff Tower':12,'York University':1}.get(name,floors)
            buildings.append([name,round(h,1),pts])
            metadata.append((poly.buffer(0),t['building'],floors))
            if any(i in name for i in ['Vari Hall','Student Centre','Osgoode','Schulich','Bergeron','York University','Ross Building','York Lanes','College']):
                print(name,poly.bounds, h)
            return
        kind=('water' if t.get('natural')=='water' or t.get('amenity')=='fountain' else
              'woods' if t.get('natural') in ['wood','scrub'] or t.get('landuse')=='forest' else
              'paved' if t.get('amenity')=='parking' or t.get('area:highway') or t.get('area')=='yes' and 'highway' in t else
              'pitch' if t.get('leisure')=='pitch' else None)
        if kind:
            if kind=='water':print(name,poly.bounds)
            ground.append([kind,0,pts])
            return
    road=t.get('highway')
    if road and road not in ['construction','proposed','elevator','corridor','platform']:
        path=road in ['footway','steps','path','pedestrian','cycleway']
        width={'service':5,'footway':2.7,'path':2,'pedestrian':6,'steps':3,'cycleway':3}.get(road,8)
        ground.append(['path' if path else 'road',width,list(LineString(p).simplify(.3).coords)])
for w in root.findall('way'):add(tags(w),ways[w.get('id')])
for r in root.findall('relation'):
    t=tags(r)
    if t.get('type')!='multipolygon': continue
    lines=[ways[m.get('ref')] for m in r.findall('member') if m.get('role')=='outer' and m.get('ref') in ways]
    if not lines: continue
    line=linemerge(lines)
    for l in getattr(line,'geoms',[line]):add(t,list(l.coords))
directory=[]
obstacles=[p for p,_,_ in metadata]+[Polygon(p).buffer(0) for k,_,p in ground if k=='water']
for index,(poly,kind,floors) in enumerate(metadata):
    name=buildings[index][0]
    if kind in ('garage','detached','semidetached_house','terrace') or not campus.intersects(poly) or poly.is_empty:continue
    if not name and poly.area<65:continue
    nearby=[p for p in obstacles if p.distance(poly)<9]
    pts=buildings[index][2]
    candidates=[]
    for a,b in zip(pts,pts[1:]+pts[:1]):
        length=math.dist(a,b)
        if length<2.3:continue
        nx,nz=(a[1]-b[1])/length,(b[0]-a[0])/length
        if poly.contains(Point((a[0]+b[0])/2+nx*.1,(a[1]+b[1])/2+nz*.1)):nx,nz=-nx,-nz
        samples=[(.5,0),(.25,-1),(.75,-1)]
        for x,z in entries:
            u=((x-a[0])*nz-(z-a[1])*nx)/length
            if -.02<=u<=1.02 and abs((x-a[0])*nx+(z-a[1])*nz)<.5:samples.append((u,100))
        for u,bonus in samples:
            u=min(1-1.1/length,max(1.1/length,u))
            x=a[0]+u*(b[0]-a[0]);z=a[1]+u*(b[1]-a[1])
            if name=='Vari Hall' and math.hypot(x+36,z-82)<17:continue
            line=LineString([(x+nx*.65,z+nz*.65),(x+nx*4,z+nz*4)])
            clearance=min(p.distance(line) for p in nearby)
            if clearance<.43:continue
            candidates.append((bonus+min(length,28)/4+clearance,x,z,nx,nz))
    if not candidates:
        print('No clear entrance',index,name,kind)
        continue
    score,x,z,nx,nz=max(candidates)
    corners=list(poly.minimum_rotated_rectangle.exterior.coords)
    dims=sorted(round(math.dist(a,b),1) for a,b in zip(corners,corners[1:]))[:1]+[round(max(math.dist(a,b) for a,b in zip(corners,corners[1:])),1)]
    directory.append([index,kind,floors,round(x,2),round(z,2),round(math.atan2(nx,nz),4),dims,score>90])
print('Venues',len(directory),'mapped doors',sum(d[-1] for d in directory))
tiles=Image.new('RGB',(512,512))
for i in range(2):
    for j in range(2):tiles.paste(Image.open(f'{2286+i}-{2985+j}.png'),(256*i,256*j))
dem=[]
for z in range(-940,821,20):
    for x in range(-1240,921,20):
        u=round(((x/80450-79.503+180)/360*8192-2286)*256)
        v=round(((1-math.asinh(math.tan(math.radians(43.7738-z/111120)))/math.pi)*4096-2985)*256)
        a,b,c=tiles.getpixel((u,v))
        dem.append(round(a*256+b+c/256-32768,1))
print(len(buildings),len(ground),min(dem),max(dem))
data=json.dumps(dict(buildings=buildings,ground=ground,trees=trees,dem=dem,directory=directory),separators=(',',':'))
Path('map.json').write_text(data)
Path('public/keele-data.json').write_text(data)
