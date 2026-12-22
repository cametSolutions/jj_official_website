import {
  BoxGeometry, BufferAttribute, CatmullRomCurve3, Color, CylinderGeometry,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Illustrations derived from the listing photographs, in relative units.
export function buildTurntable(id) {
  const key = id.startsWith('jj-shop-') ? Number(id.slice(8)) : id;
  const parts = [];
  const steel = 0xced7e2, grip = 0x272535, dark = 0x676675;
  function part(geometry, x, y, color = steel, z = 0, angle = 0) {
    geometry.rotateZ(angle).translate(x,y,z);
    const rgb = new Color(color);
    const values = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < values.length; i += 3) rgb.toArray(values,i);
    geometry.setAttribute('color',new BufferAttribute(values,3));
    parts.push(geometry);
  }
  function rod(x, y, length, radius, color, top = radius, angle = 0, z = 0) {
    part(new CylinderGeometry(top,radius,length,20),x,y,color,z,angle);
  }
  function slab(x,y,w,h,d,color,angle = 0,z = 0) {
    part(new BoxGeometry(w,h,d),x,y,color,z,angle);
  }
  function ball(x,y,r,color,z = 0) { part(new SphereGeometry(r,16,10),x,y,color,z); }
  function ring(x,y,r,color,wire = .025) {
    part(new TorusGeometry(r,wire,8,36).scale(1,1.15,1),x,y,color);
  }
  function tube(points,r,color,z = 0) {
    const curve = new CatmullRomCurve3(points.map(([x,y]) => new Vector3(x,y,z)));
    part(new TubeGeometry(curve,32,r,8),0,0,color);
  }
  function handle(radius = .11) {
    rod(0,-.57,.78,radius,grip,radius*.92);
    rod(0,-.12,.13,radius*.92,grip,.055);
    rod(0,-.98,.05,radius*.8,grip,radius);
    rod(0,-.05,.04,.058,dark);
  }
  function joint(y) {
    for (const z of [-.046,.046]) {
      ball(0,y,.052,dark,z);
      slab(0,y,.062,.009,.009,grip,.6,z*2.1);
    }
  }
  const scissors = [19739,19741,19742,19743,19744,19746,19747,19748];
  if (scissors.includes(key) || [1322,1341,1351].includes(key)) {
    const black = scissors.includes(key);
    const pivot = black ? .28 : .13;
    const width = key >= 19744 ? .061 : .083;
    for (const side of [-1,1]) {
      const x = side * .18;
      ring(x,-.82,.147,black ? grip : steel,.028);
      tube([[x,-.65],[x*.57,-.59],[0,-.55],[0,pivot]],.036,black ? grip : steel,side*.036);
      if (black) {
        rod(side*.047,-.05,.69,.036,steel,.043,side*.035,side*.032);
        rod(-side*.046,.67,.78,width,steel,.009,-side*.055,side*.034);
      } else {
        const bend = key === 1322 ? .13 : 0;
        tube([[0,pivot],[side*.07,.52],[side*(key===1351?.15:.055)+bend,.91],[bend+side*.035,1]],.032,steel,side*.03);
      }
    }
    if (key===1351) rod(-.32,-.3,.68,.016,dark,.016,Math.PI/2);
    joint(pivot);
  } else if ([1293,1330,1370,19582,'OR1829'].includes(key)) {
    for (const side of [-1,1]) {
      const c = key===1293 ? grip : steel;
      const spread = key===1293 ? .23 : .39;
      if (key==='OR1829') ring(side*.24,-.77,.15,steel);
      tube([[side*spread,key==='OR1829'?-.65:-.97],[side*spread*.91,-.57],[side*.14,.02],[0,.28]],.049,c,side*.04);
      if (key===1330) tube([[0,.28],[side*.18,.77],[-.04+side*.12,.99]],.045,steel,side*.04);
      else rod(-side*.064,.61,.71,.082,key===19582?0x46428a:steel,key===1293?.008:.042,side*.13,side*.035);
    }
    joint(.28);
    if (key===1330 || key==='OR1829') rod(0,-.23,1,.023,dark,.023,Math.PI/2);
  } else if (key===19735) {
    handle(.12);
    rod(0,.32,.8,.045);
    rod(0,.79,.52,.126,steel,.126,Math.PI/2);
    for (const side of [-1,1]) {
      rod(side*.245,.79,.065,.164,steel,.164,Math.PI/2);
      rod(side*.195,.79,.013,.134,dark,.134,Math.PI/2);
    }
  } else if ([19718,19720,19722,19723,19724,19725].includes(key)) {
    const curved = key===19718;
    const r = curved ? .039 : .013 + [19720,19722,19723,19724,19725].indexOf(key)*.004;
    tube([[0,-.54],[0,.16],[-.026,.44],[-.19,.75],[-.4,1]],r);
    rod(0,-.68,.66,.051,steel,.04);
    rod(0,-.47,.26,.072);
    for(let i=0;i<6;i++) rod(0,-.96+i*.046,.02,.065,dark);
    if (curved) ball(-.4,1,.057);
  } else if (['OR11122',1283,1297,1299,1317].includes(key)) {
    handle(key===1283?.08:.12);
    rod(0,.37,.9,.03);
    if (key===1283) tube([[0,.8],[.02,.94],[.12,1],[.22,.94],[.24,.88]],.02);
    if (key===1299 || key===1317) slab(0,.49,key===1299?.13:.085,1,.037);
    if (key===1297) slab(0,.88,.048,.25,.023);
    if (key==='OR11122') {
      rod(0,.87,.27,.062);
      for(const x of [-.56,-.31,.31,.56]) {
        rod(x,.56,.79,.05);
        if (x < 0) slab(x,.97,x < -.4 ? .19 : .14,.09,.14);
        else rod(x,.97,.09,x > .4 ? .1 : .075);
      }
    }
  } else if ([1287,1435,'OR7109'].includes(key)) {
    const c = key===1287 ? grip : steel;
    rod(0,-.05,1.82,.045);
    slab(.18,.85,.45,.109,.21,c);
    slab(.39,.79,.055,.14,.21,c);
    if (key==='OR7109') { ring(.45,.8,.094,steel); slab(0,-.55,.119,.86,.07); }
  } else if (key==='OR1134' || key===19726 || key==='OR4590') {
    const c = key==='OR1134' ? grip : steel;
    rod(0,.86,key==='OR4590'?.8:1.35,.075,c,.075,Math.PI/2);
    if(key==='OR1134') tube([[0,.86],[0,.35],[-.1,-.12],[0,-.62],[-.06,-.96]],.11,grip);
    else rod(0,-.06,1.85,key===19726?.009:.04,steel,.048);
    if(key==='OR4590') slab(0,-.97,.65,.074,.15);
  } else if (key===1374 || key==='OR69020' || key===19730) {
    for (const x of key===1374?[-.25,.25]:[0]) {
      rod(x,0,2,.046);
      const count = key==='OR69020'?48:11;
      for(let i=0;i<count;i++) rod(x,.94-i*1.8/count,1.6/count,.068,steel);
    }
  } else if (key===570 || key===1286 || key==='OR0589-23R') {
    const pts = key===570?[[0,-1],[0,0],[.18,.15],[.18,1]]:
      key===1286?[[0,-1],[0,.32],[-.1,.69],[-.42,1]]:[[0,-1],[.08,-.75],[0,-.37],[0,.63],[-.06,.8],[0,1]];
    tube(pts,.036,key==='OR0589-23R'?grip:steel);
    if(key!=='OR0589-23R') for(const [x,y] of [pts[0],pts.at(-1)]) rod(x,y,.07,.066);
  } else if ([1285,19728,20640,'HF5888-03'].includes(key)) {
    rod(0,0,2,.045,steel,.023);
    rod(0,-.64,.72,.079,key===20640?grip:steel,.055);
    if(key===1285) ring(0,1,.036,steel,.014);
    if(key===19728 || key===20640) slab(0,.67,.087,.64,.035);
    if(key==='HF5888-03') {
      rod(0,-.41,.066,.29);
      tube([[-.46,-.9],[-.44,.78],[-.36,1]],.022);
    }
  } else return null;
  const geometry = mergeGeometries(parts);
  parts.forEach(part => part.dispose());
  geometry.center();
  geometry.computeBoundingSphere();
  const scale = .89 / geometry.boundingSphere.radius;
  return geometry.scale(scale,scale,scale);
}

