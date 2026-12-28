# Original Hockeysurr slapshot rig. Render with Blender 4.3: blender -b -t 4 -P art/slapshot745-render.py
# Frames are emitted to /tmp/slap745; pack with ImageMagick montage -background none -geometry 160x160+0+0 -tile 5x5, then encode WebP.
import bpy, math, os, json
from mathutils import Vector, Quaternion
from bpy_extras.object_utils import world_to_camera_view
from math import sin, cos, radians
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=200;scene.render.resolution_y=200;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.display.shading.light='STUDIO';scene.display.shading.studio_light='paint.sl'
scene.display.shading.color_type='MATERIAL';scene.display.shading.show_shadows=True
scene.display.shading.show_cavity=True;scene.display.shading.cavity_type='BOTH';scene.display.shading.curvature_ridge_factor=1.2;scene.display.shading.curvature_valley_factor=.7
scene.display.shading.show_specular_highlight=False;scene.display.shading.background_type='WORLD'
scene.display.render_aa='16'
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);return m
hood=mat('Charcoal training jacket',(.19,.235,.265))
hoodLight=mat('Jacket details',(.26,.31,.34))
pants=mat('Black hockey trousers',(.09,.108,.122))
boot=mat('Black skates',(.035,.045,.055))
glove=mat('Dark padded gloves',(.095,.12,.15))
pads=mat('Glove pads',(.14,.17,.19))
helmet=mat('Charcoal helmet',(.12,.15,.18))
helmetTrim=mat('Helmet rim',(.045,.065,.08))
skin=mat('Skin',(.65,.40,.27))
steel=mat('Steel',(.68,.77,.82))
white=mat('Light grey skate holder',(.76,.80,.83))
shaft=mat('Stick carbon shaft',(.035,.047,.06))
tape=mat('Grip tape',(.78,.82,.83))
bladetape=mat('Blade tape',(.14,.16,.18))
def ell(n,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12)
 ob=bpy.context.object;ob.name=n;ob.data.materials.append(m)
 for p in ob.data.polygons:p.use_smooth=True
 return ob
def cube(n,m,bev=0):
 bpy.ops.mesh.primitive_cube_add(size=2)
 ob=bpy.context.object;ob.name=n;ob.data.materials.append(m)
 if bev:
  mod=ob.modifiers.new('Rounded edges','BEVEL');mod.width=bev;mod.segments=3
  mod=ob.modifiers.new('Surface normals','WEIGHTED_NORMAL')
 return ob
def sphere(o,pos,scale,rot=None):
 o.location=pos;o.scale=scale;o.rotation_mode='QUATERNION';o.rotation_quaternion=rot or Quaternion()
def segment(o,a,b,rx,ry,pad=0):
 a,b=Vector(a),Vector(b);d=b-a
 sphere(o,(a+b)*.5,(rx,ry,d.length*.5+pad),d.to_track_quat('Z','Y'))
def v(x):return Vector(x)
def make_tube(name,material,rings):
 n=20
 mesh=bpy.data.meshes.new(name)
 verts=[(0,0,0)]*(rings*n)
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(rings-1) for i in range(n)]
 faces += [tuple(reversed(range(n))),tuple((rings-1)*n+i for i in range(n))]
 mesh.from_pydata(verts,[],faces);mesh.update()
 ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob);ob.data.materials.append(material)
 for p in mesh.polygons:p.use_smooth=True
 mod=ob.modifiers.new('Smooth tailored garment','SUBSURF');mod.levels=2;mod.render_levels=2
 return ob
def tube(ob,points,radii):
 n=20
 for j,(p,rr) in enumerate(zip(points,radii)):
  p=v(p); tangent=(v(points[min(j+1,len(points)-1)])-v(points[max(0,j-1)])).normalized()
  x=tangent.cross(v((0,1,0))).normalized();y=x.cross(tangent).normalized()
  for i in range(n):
   a=math.tau*i/n
   ob.data.vertices[j*n+i].co=p+x*(rr[0]*cos(a))+y*(rr[1]*sin(a))
 ob.data.update()

def rotz(deg):return Quaternion((0,0,1),radians(deg))
def box(o,loc,dimensions,q):
 sphere(o,loc,tuple(k/2 for k in dimensions),q)
# torso layered, hood and jacket collar, head helmet and visor
hips=ell('hips',pants); chest=ell('chest',hood); stomach=ell('waist',hood);collar=ell('hood collar',hoodLight)
jacket=make_tube('Seamless training jacket',hood,8);chest.hide_render=True;stomach.hide_render=True;hips.hide_render=True;zipper=cube('zip',hoodLight,.25);neck=ell('neck',skin);face=ell('head',skin);nose=ell('nose',skin);shell=ell('helmet',helmet);rim=ell('helmet lower edge',helmetTrim);visor=ell('visor upper strip',helmetTrim)
chin=ell('helmet chinstrap',helmetTrim)
legs=[]
for side in ('left','right'):
 legs.append({k:ell(side+' '+k,m) for k,m in [('thigh',pants),('knee',pants),('shin',pants),('boot',boot)]})
 legs[-1]['cloth']=make_tube(side+' continuous trousers',pants,8)
 for k in ('thigh','knee','shin'):legs[-1][k].hide_render=True
 legs[-1]['holder']=cube(side+' holder',white,.30);legs[-1]['blade']=cube(side+' steel skate',steel,.3);legs[-1]['toe']=ell(side+' toe',boot)
arms=[]
for side in ('top','lower'):
 arms.append({k:ell(side+' '+k,m) for k,m in [('shoulder',hood),('upper sleeve',hood),('elbow',hood),('forearm',hood),('glove',glove),('knuckles',pads),('thumb',glove)]})
for a in arms:
 a['sleeve']=make_tube('Continuous sleeve',hood,8)
 for k in ('shoulder','upper sleeve','elbow','forearm','knuckles'):a[k].hide_render=True
stick=cube('single continuous carbon shaft',shaft,.10);grip=cube('top grip tape',tape,.15);blade=cube('curved taped blade',bladetape,.4);heelpiece=ell('blade heel',bladetape)
# Static camera: front, a few degrees above the ice.
bpy.ops.object.camera_add(location=(0,-8,2.52));cam=bpy.context.object
target=v((0,0,1.08));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=2.85;scene.camera=cam
# Pose keys (seconds, pelvis x, pelvis z, upper torso x, yaw, top hand xyz, shaft angle from +x in x-z plane)
# Blade is raised behind the player then driven down onto the ice and through the puck.
# 0.60 = impact. Each hand stays fixed relative to stick geometry, never independently animated.
keys=[
 (0.00,.05,.79,.02,-9,(.14,-.38,1.18),-66),
 (.12,.06,.80,.05,-12,(.18,-.42,1.23),-54),
 (.28,.13,.81,.11,-27,(.10,-.31,1.17),12),
 (.44,.18,.79,.17,-40,(.04,-.30,1.12),52),
 (.50,.16,.77,.15,-34,(.13,-.39,1.20),25),
 (.55,.07,.74,.03,-13,(.30,-.45,1.26),-35),
 (.60,-.04,.71,-.13,13,(.25,-.53,1.27),-120),
 (.64,-.10,.71,-.20,24,(.17,-.55,1.18),-152),
 (.72,-.16,.75,-.26,40,(.08,-.50,1.22),-192),
 (.84,-.16,.79,-.23,46,(.02,-.40,1.29),-215),
 (.96,-.13,.80,-.17,40,(.05,-.37,1.27),-220),
]
# Intermediate angles must take the short continuous path from clockwise windup to downswing.
# Last angles below -180 raise the blade in front of the player on the left.
def blend(t):
 for a,b in zip(keys,keys[1:]):
  if t<=b[0]+1e-8:
   u=(t-a[0])/(b[0]-a[0]);u=max(0,min(1,u));u=u*u*(3-2*u)
   return [a[i]+(b[i]-a[i])*u if i!=5 else tuple(a[i][j]+(b[i][j]-a[i][j])*u for j in range(3)) for i in range(1,7)]
 return list(keys[-1][1:])
def elbow(a,b,side):
 # Fixed lengths plus a natural outward elbow plane, with minimum-extension fall-back.
 d=b-a;dist=d.length;L1=.34;L2=.34
 if dist>=L1+L2-.006:
  return a+d*.50 + v((side*.025,.02,0))
 unit=d.normalized()
 x=(L1*L1-L2*L2+dist*dist)/(2*dist)
 h=math.sqrt(max(.0,L1*L1-x*x))
 pole=v((side*.9,.52,-.30));pole=pole-unit*pole.dot(unit)
 return a+unit*x+pole.normalized()*h
def pose(t):
 px,pz,tx,yaw,top,ang=blend(t);top=v(top);q=rotz(yaw)
 hip=v((px,.025,pz));should=v((tx,-.035,pz+.44))
 axis=should-hip;torsoQ=axis.to_track_quat('Z','Y') @ rotz(yaw)
 sphere(hips,hip,(.205,.139,.161),q)
 sphere(stomach,hip+axis*.31,(.175,.128,.255),torsoQ)
 sphere(chest,hip+axis*.70,(.242,.151,.277),torsoQ)
 tube(jacket,[hip-v((0,0,.165)),hip-v((0,0,.085)),hip+axis*.08,hip+axis*.28,hip+axis*.60,hip+axis*.84,should+v((0,0,.025)),should+v((0,0,.10))],[(.158,.113),(.208,.142),(.200,.14),(.188,.128),(.225,.151),(.239,.139),(.223,.118),(.09,.079)])
 sphere(collar,should+v((0,.018,.055)),(.113,.11,.070),q)
 sphere(neck,should+v((0,-.013,.11)),(.069,.07,.13),q)
 hp=should+v((-.01,-.035,.25));hq=rotz(-30-18*max(0,1-abs(t-.60)/.30))
 sphere(face,hp,(.090,.090,.120),hq)
 sphere(nose,hp+hq@v((0,-.085,-.008)),(.029,.031,.038),hq)
 sphere(shell,hp+v((0,.012,.057)),(.112,.104,.115),hq)
 sphere(rim,hp+v((0,.008,.00)),(.112,.103,.025),hq)
 sphere(visor,hp+hq@v((0,-.086,.024)),(.088,.022,.021),hq)
 sphere(chin,hp+hq@v((0,-.008,-.073)),(.083,.088,.012),hq)
 # Jacket zip and seams run along front instead of a team crest or jersey.
 zipper_pos=(hip+axis*.66)+torsoQ@v((0,-.151,0))
 box(zipper,zipper_pos,(.012,.013,.34),torsoQ)
 # Feet anchored on ice, knees flex and shift weight. No teleported limbs.
 for i,dct in enumerate(legs):
  s=-1 if i==0 else 1
  h=hip+q@v((s*.139,0,-.04))
  ankle=v((-.46 if i==0 else .44,-.055 if i==0 else .095,.123))
  knee=(h+ankle)*.5+v((s*.065,-.145,.01))
  segment(dct['thigh'],h,knee,.119,.122,.043);sphere(dct['knee'],knee,(.113,.113,.123))
  segment(dct['shin'],knee,ankle,.084,.093,.025)
  tube(dct['cloth'],[h+v((0,0,.09)),h,h.lerp(knee,.40),h.lerp(knee,.83),knee,knee.lerp(ankle,.25),knee.lerp(ankle,.77),ankle],[(.105,.10),(.125,.13),(.127,.12),(.101,.107),(.098,.102),(.092,.10),(.081,.086),(.068,.073)])
  bq=rotz(-23 if i==0 else 16)
  foot=ankle+v((0,-.047,-.021))
  sphere(dct['boot'],foot,(.089,.154,.100),bq)
  sphere(dct['toe'],foot+bq@v((0,-.097,-.022)),(.084,.084,.052),bq)
  box(dct['holder'],foot+v((0,-.025,-.080)),(.054,.245,.051),bq)
  box(dct['blade'],foot+v((0,-.025,-.112)),(.023,.260,.027),bq)
 # Stick always a single continuous, straight solid shaft, with two grips separated by 0.55 m.
 # Angle in x-z plane; retain slight forward y component, normalized.
 a=radians(ang);D=v((cos(a),-.13,sin(a))).normalized()
 lower=top+D*.55;butt=top-D*.12
 end=top+D*1.35
 # Contact blade remains flush to the ice; no underground stick.
 # Blade has small perpendicular toe extending leftwards at contact.
 perp=v((D.z,0,-D.x)).normalized()
 toe=end+perp*.21
 # Blade turns with the shaft but lies flat at the moment of contact.
 # Blend a plausible hockey blade direction at impact independent of shaft flex angle.
 contact=max(0,1-abs(t-.60)/.065)
 toe=end+((perp*(1-contact)+v((-1,0,0))*contact).normalized()*.22)
 # At impact the heel should touch ice; correct height by adjusting both hands and shaft together.
 if abs(t-.60)<.028:
  contact2=1-abs(t-.60)/.028;dz=(.045-end.z)*contact2
  top.z+=dz;lower.z+=dz;butt.z+=dz;end.z+=dz;toe.z+=dz
 # Avoid blade crossing the ice between pose keys.
 lowest=min(end.z,toe.z)
 if lowest<.035:
  dz=.035-lowest
  for p in (top,lower,butt,end,toe):p.z+=dz
 segment(stick,butt,end,.014,.014)
 segment(grip,butt,top+D*.045,.019,.019)
 segment(blade,end,toe,.026,.045)
 sphere(heelpiece,end,(.026,.028,.034))
 for i,(hand,dct) in enumerate(zip((top,lower),arms)):
  s=-1 if i==0 else 1
  sh=should+q@v((s*.235,-.005,-.02))
  # Elbows physically link shoulder to the grip position.
  e=elbow(sh,hand,s)
  sphere(dct['shoulder'],sh,(.106,.108,.122))
  segment(dct['upper sleeve'],sh,e,.084,.086,.038)
  sphere(dct['elbow'],e,(.085,.087,.087))
  segment(dct['forearm'],e,hand,.068,.071,.02)
  tube(dct['sleeve'],[sh.lerp(should,.37),sh,sh.lerp(e,.4),sh.lerp(e,.87),e,e.lerp(hand,.20),e.lerp(hand,.72),hand],[(.085,.087),(.112,.104),(.095,.090),(.076,.075),(.076,.078),(.076,.079),(.066,.070),(.059,.062)])
  gq=D.to_track_quat('Z','Y')
  sphere(dct['glove'],hand,(.083,.076,.085),gq)
  sphere(dct['knuckles'],hand+v((0,-.053,0)),(.071,.030,.064),gq)
  sphere(dct['thumb'],hand+gq@v((.054,0,.035)),(.037,.045,.050),gq)
 if abs(t-.60)<1e-6:
  ndc=world_to_camera_view(scene,cam,toe)
  print('SLAP_CONTACT',ndc.x,1-ndc.y, 'world',list(toe),flush=True)
 return toe
# Fixed 25 evenly sampled frames, 25 fps from 0 to 0.96 seconds.
out='/tmp/slap745'
os.makedirs(out,exist_ok=True)
import sys
indices=[int(i) for i in sys.argv[sys.argv.index('--')+1:]] if '--' in sys.argv else list(range(25))
for i in indices:
 pose(i/25)
 scene.render.filepath=f'{out}/{i:02}.png'
 bpy.ops.render.render(write_still=True)
