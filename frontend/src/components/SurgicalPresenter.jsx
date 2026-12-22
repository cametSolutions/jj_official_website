import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

function WalkingLeg({ back = false }) {
  return <g className={back ? 'profile-step profile-step-back' : 'profile-step'}>
    <path className="profile-thigh" fill="none" stroke={back ? '#46345c' : '#715590'} strokeWidth="18" strokeLinecap="round"/>
    <path className="profile-boot" fill="none" stroke={back ? '#30243d' : '#39294a'} strokeWidth="9" strokeLinecap="round"/>
  </g>;
}

function WalkingBody() {
  return <>
    <WalkingLeg back/>
    <path d="M79 116Q94 112 104 127Q109 138 106 153L102 184Q89 192 72 184L75 154Q70 131 79 116Z" fill="url(#presenter-scrubs)"/>
    <path d="M79 123Q89 120 100 132M78 176Q88 180 99 176" fill="none" stroke="#ad8cc6" strokeOpacity=".55" strokeWidth="2"/>
    <WalkingLeg/>
  </>;
}

export default function SurgicalPresenter({ scope }) {
  const anchor = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const slot = anchor.current;
    const travel = slot.firstElementChild;
    let frame = 0;
    function update() {
      frame = 0;
      const docks = [...scope.current.querySelectorAll('.guide-dock')];
      const from = slot.getBoundingClientRect();
      const width = slot.querySelector("svg").clientWidth || 1;
      const targets = [{ x: 0, y: 0, scale: 1, at: 0 }];
      for (const dock of docks) {
        const rect = dock.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        targets.push({
          x: rect.left + rect.width / 2 - from.left,
          y: center - from.top,
          scale: rect.width / width,
          at: Math.max(1, center + scrollY - innerHeight * .67),
        });
      }
      const index = targets.findIndex(point => point.at > scrollY);
      const next = targets[index < 0 ? targets.length - 1 : Math.max(1, index)];
      const prev = targets[index < 0 ? targets.length - 1 : Math.max(0, index - 1)];
      const start = Math.max(prev.at, next.at - Math.min(innerHeight * .56, (next.at - prev.at) * .85));
      const t = Math.min(1, Math.max(0, (scrollY - start) / Math.max(1, next.at - start)));
      const eased = t * t * (3 - 2 * t);
      const mix = key => prev[key] + (next[key] - prev[key]) * eased;
      const stride = Math.sin(t * Math.PI * 6);
      const walking = Math.sin(t * Math.PI);
      const first = prev.at === 0;
      // For long gaps enter at the next chapter instead of crossing product cards.
      const x = first ? mix('x') : next.x - 38 * (1 - eased);
      const y = first ? mix('y') : next.y;
      const waiting = !first && scrollY < start && index > 0;
      const target = waiting ? prev : next;
      const parked = index < 0 || waiting;
      travel.style.transform = parked
        ? `translate3d(${target.x}px,${target.y}px,0) scale(${target.scale})`
        : `translate3d(${x}px,${y - Math.abs(stride) * walking * 6}px,0) scale(${mix('scale')})`;
      travel.style.opacity = first || parked ? 1 : Math.min(1, t * 3);
      travel.style.setProperty('--presenter-stride', `${stride * walking * 21}deg`);
      slot.toggleAttribute('data-presenter-travelling', scrollY > 0);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    if (scope.current) observer.observe(scope.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      travel.style.removeProperty('transform');
      travel.style.removeProperty('--presenter-stride');
      travel.style.removeProperty('--presenter-lean');
      slot.removeAttribute('data-presenter-travelling');
    };
  }, [reduced, scope]);

  return <div className="surgical-presenter-anchor" ref={anchor} aria-hidden="true">
    <div className="surgical-presenter-travel">
      <div className="performer-blocking"><div className="performer-shadow"/>
      <svg className="surgical-presenter-art" viewBox="0 0 180 270">
        <defs>
          <linearGradient id="presenter-scrubs" x2="1" y2="1"><stop stopColor="#9878bd"/><stop offset="1" stopColor="#493364"/></linearGradient>
          <radialGradient id="presenter-skin" cx=".37" cy=".28" r=".76"><stop stopColor="#e7b18e"/><stop offset="1" stopColor="#9a624c"/></radialGradient>
          <linearGradient id="presenter-mask" x2="1" y2="1"><stop stopColor="#edf8f2"/><stop offset="1" stopColor="#8bb6ae"/></linearGradient>
          <g id="presenter-profile">
            <path d="M65 66Q64 44 89 43Q112 44 114 65L117 76L126 84L118 89Q118 110 102 119L80 114Q66 103 65 66Z" fill="url(#presenter-skin)"/>
            <path d="M65 72Q54 55 66 38Q80 24 106 34Q120 40 119 64L103 66L85 64L70 75Z" fill="url(#presenter-scrubs)"/>
            <ellipse cx="78" cy="83" rx="7" ry="9" fill="#be886c"/>
            <path d="M68 58Q89 49 116 56" fill="none" stroke="#c4a9df" strokeWidth="2"/>
            <circle cx="110" cy="75" r="2.7" fill="#382d29"/>
            <path d="M109 98l7 1" stroke="#865647" strokeWidth="1.5" strokeLinecap="round"/>
          </g>
        </defs>
        <g transform="translate(90 245) scale(.88 1.09) translate(-90 -245)">
        <g className="performer-front-body">
        <g className="performer-leg performer-leg-left">
          <path d="M57 173H88L84 237H61Z" fill="#624881"/><path d="M61 233H84L92 245Q91 251 84 251H54Q48 246 61 233Z" fill="#372742"/>
        </g>
        <g className="performer-leg performer-leg-right">
          <path d="M92 173H123L119 237H96Z" fill="#4e386b"/><path d="M96 233H119L127 245Q126 251 119 251H89Q83 246 96 233Z" fill="#30243d"/>
        </g>
        <path className="performer-torso" d="M47 182Q53 162 47 144Q55 127 73 121H106Q126 126 134 144Q128 162 134 182Q91 194 47 182Z" fill="url(#presenter-scrubs)"/>
        <path d="M104 144h16v10l-8 4-8-4Z" fill="#503969" fillOpacity=".54" stroke="#bf9dd7" strokeOpacity=".42"/>
        <g className="performer-rest-arms">
          <g className="performer-arm performer-arm-left">
            <path d="M45 137Q36 134 32 148L26 168L43 172L53 149Z" fill="url(#presenter-scrubs)"/>
            <path d="M29 166L42 170L37 193Q42 197 39 201L36 199L35 206Q33 214 26 209Q22 206 24 199Z" fill="url(#presenter-skin)"/>
            <path d="m28 201-1 5m5-4-1 6" stroke="#9a624c" strokeWidth="1" strokeLinecap="round"/>
          </g>
          <g className="performer-arm performer-arm-right">
              <path d="M135 137Q144 134 148 148L154 168L137 172L127 149Z" fill="url(#presenter-scrubs)"/>
              <path d="M151 166L138 170L143 193Q138 197 141 201L144 199L145 206Q147 214 154 209Q158 206 156 199Z" fill="url(#presenter-skin)"/>
              <path d="m152 201 1 5m-5-4 1 6" stroke="#9a624c" strokeWidth="1" strokeLinecap="round"/>
            
          </g>
        </g>
        <path d="M75 108H105V128L90 144 75 128Z" fill="url(#presenter-skin)"/>
        <path d="m69 126 21 18 20-18" fill="none" stroke="#c4a9df" strokeWidth="3"/>
        <g className="performer-front-face">
        <path d="M55 62 Q56 38 90 36 Q124 38 126 62 L123 92 Q116 119 90 124 Q63 119 57 93Z" fill="url(#presenter-skin)"/>
        <path d="M55 64 Q48 52 57 37 Q74 20 105 24 Q126 29 131 47 L126 65 Q90 53 55 64Z" fill="url(#presenter-scrubs)"/>
        <path d="M59 53 Q91 42 124 54" fill="none" stroke="#c4a9df" strokeOpacity=".55" strokeWidth="2"/>
        <path d="M85 101Q90 104 95 101" fill="none" stroke="#865647" strokeWidth="1.7" strokeLinecap="round"/>
        <g className="performer-mask">
        <path d="m64 86-9-8m62 8 9-8" stroke="#d3e8e2" strokeWidth="3"/>
        <path d="M62 86 Q90 73 119 86 L114 107 Q93 125 67 107Z" fill="url(#presenter-mask)"/>
        <path d="M72 95Q90 102 109 95M74 102Q90 109 106 103" fill="none" stroke="#608e85" strokeOpacity=".52"/>
        </g>
        <path d="M68 70q7-4 14 0m16 0q7-4 14 0" fill="none" stroke="#53382e" strokeLinecap="round" strokeWidth="2.5"/>
        <circle cx="76" cy="76" r="2.7" fill="#382d29"/><circle cx="105" cy="76" r="2.7" fill="#382d29"/>
        </g>
        </g>
        <g className="performer-profile-left"><g transform="translate(180 0) scale(-1 1)">
          <WalkingBody/>
          <use href="#presenter-profile"/>
          <path className="profile-free-arm" d="M85 138 91 162 85 189" fill="none" stroke="#755692" strokeWidth="15" strokeLinecap="round"/>
          <circle className="profile-free-arm" cx="85" cy="193" r="6" fill="url(#presenter-skin)"/>
        </g></g>
        <g className="performer-profile-right">
          <WalkingBody/>
          <use href="#presenter-profile"/>
          <path d="m78 84 21 6 25-7-3 19-20 14-9-9 7-17" fill="url(#presenter-mask)" stroke="#d5ebe4" strokeWidth="1.5"/>
        </g>
        <g className="performer-acting-arms">
          <path className="performer-front-grip-arm" fill="none" stroke="#745695" strokeWidth="12" strokeLinecap="round"/>
          <path className="performer-front-grip-arm" transform="translate(180 0) scale(-1 1)" fill="none" stroke="#695082" strokeWidth="12" strokeLinecap="round"/>
        </g>
        <g className="performer-profile-carry">
          <path d="M83 137Q90 154 103 159L139 152" fill="none" stroke="#503969" strokeWidth="11" strokeLinecap="round"/>
          <path d="M97 138Q88 158 73 157L43 152" fill="none" stroke="#745695" strokeWidth="11" strokeLinecap="round"/>
        </g>
        <g className="performer-tray">
          <path d="m33 144 17-12h83l16 12-10 15H43Z" fill="#a9a3b4" stroke="#f2e9f3" strokeWidth="2"/>
          <path d="M43 153h95l-3 6H46Z" fill="#6d637c"/>
          <g className="performer-tray-tools" fill="none" stroke="#fff6ff" strokeWidth="2" strokeLinecap="round">
            <path d="m59 140 23 6m-20-3a3 2 0 1 0 0 .1m23 4 23-7m-15-2 27 7m-19-10 28 6m-79 0 14 3"/>
            <path d="m69 135 24 6m19 7 18-4" stroke="#d2c6db"/>
          </g>
          <g className="performer-tray-grip" fill="url(#presenter-skin)">
            <path d="M34 147q5-5 10 0l5 7q0 7-6 7l-8-3q-5-4-1-11Z"/>
            <path d="M146 147q-5-5-10 0l-5 7q0 7 6 7l8-3q5-4 1-11Z"/>
            <path d="m36 151 6-2m-5 6 6-2m101-2-6-2m5 6-6-2" fill="none" stroke="#865647" strokeOpacity=".65" strokeLinecap="round"/>
          </g>
        </g>
        </g>
      </svg></div>
    </div>
  </div>;
}




