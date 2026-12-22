import { Mesh, OrthographicCamera, Scene, ShaderMaterial, WebGLRenderer } from 'three';
import { buildTurntable } from './turntableModels';

// Render visible models in a single atlas, then copy each square to its card.
const visible = new Map();
const scene = new Scene();
const camera = new OrthographicCamera(0,2,0,-2,.1,20);
camera.position.z = 5;
let renderer, frame, previous = 0, lastSize = '';
const finish = new ShaderMaterial({
  vertexColors: true,
  vertexShader: `
    varying vec3 normalV, tint;
    void main(){
      normalV = normalMatrix * normal;
      tint = color;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
    }`,
  fragmentShader: `
    varying vec3 normalV, tint;
    void main(){
      vec3 n = normalize(normalV);
      vec3 r = reflect(vec3(0.,0.,-1.),n);
      float stripe = abs(dot(r, normalize(vec3(.9,.3,.12))));
      float light = .25 + .35 * (n.y + 1.) + .55 * max(n.z,0.);
      float highlight = pow(max(0.,1.-abs(stripe-.52)),12.);
      float metal = smoothstep(.02,.34,tint.b);
      vec3 lit = tint * light * mix(1.,.15+.7*stripe,metal);
      lit += vec3(.95,.96,1.) * highlight * mix(.075,.83,metal);
      gl_FragColor = vec4(lit,1.);
      #include <colorspace_fragment>
    }`,
});
function draw(now) {
  frame = 0;
  if (!visible.size || document.hidden) return;
  frame = requestAnimationFrame(draw);
  // Keep motion time-based while limiting shared canvas transfers.
  if (now - previous < 1000/30 - 1) return;
  previous = now;
  const columns = Math.ceil(Math.sqrt(visible.size));
  const rows = Math.ceil(visible.size/columns);
  const tile = Math.min(visible.size > 4 ? 224 : visible.size > 1 ? 288 : 448, Math.max(...Array.from(visible.values(), v => v.size)));
  const size = [columns,rows,tile].join('/');
  if (size !== lastSize) {
    renderer.setSize(tile*columns,tile*rows,false);
    camera.right = columns*2;
    camera.bottom = -rows*2;
    camera.updateProjectionMatrix();
    lastSize = size;
  }
  let index = 0;
  for (const item of visible.values()) {
    const col = index % columns, row = Math.floor(index/columns);
    item.x = col*tile;
    item.y = row*tile;
    item.mesh.position.set(col*2+1,-row*2-1,0);
    // Rotate about local Y, then tilt the axis for a clear view of depth.
    item.mesh.rotation.set(.19, now * Math.PI / 4800 + item.offset, -.32, 'ZXY');
    index++;
  }
  renderer.render(scene,camera);
  for (const [canvas,item] of visible) {
    item.ctx.globalCompositeOperation = 'copy';
    item.ctx.drawImage(renderer.domElement,item.x,item.y,tile,tile,0,0,canvas.width,canvas.height);
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true';
  }
}

function resume() {
  if (visible.size && !frame && !document.hidden) frame = requestAnimationFrame(draw);
}

export function attach(canvas,id) {
  const geometry = buildTurntable(id);
  if (!geometry) return;
  if (!renderer) {
    renderer = new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.domElement.addEventListener('webglcontextlost', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const element of visible.keys()) delete element.dataset.ready;
    });
    renderer.domElement.addEventListener('webglcontextrestored', resume);
    document.addEventListener('visibilitychange',resume);
  }
  const mesh = new Mesh(geometry,finish);
  const ctx = canvas.getContext('2d');
  const item = {mesh,ctx,offset: (id.length + id.charCodeAt(id.length-1)) * .4};
  function resize() {
    const side = Math.min(canvas.clientWidth,canvas.clientHeight);
    item.size = Math.max(96,Math.min(448,Math.ceil(side * Math.min(devicePixelRatio,1.25)/32)*32));
    if (canvas.width !== item.size) canvas.width = canvas.height = item.size;
  }
  resize();
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  visible.set(canvas,item);
  scene.add(mesh);
  resume();
  return () => {
    watcher.disconnect();
    scene.remove(mesh);
    geometry.dispose();
    visible.delete(canvas);
    if (!visible.size) {
      cancelAnimationFrame(frame);
      frame = 0;
      document.removeEventListener('visibilitychange',resume);
      renderer.dispose();
      renderer = null;
      lastSize = '';
    }
  };
}

