export default function Workshop() {
  return <svg className="jj-workshop" viewBox="0 0 600 460">
    <defs>
      <linearGradient id="workshop-yard" x2=".6" y2="1">
        <stop stopColor="#e0cbfb"/><stop offset="1" stopColor="#9478bf"/>
      </linearGradient>
      <linearGradient id="workshop-glass" x2="1" y2=".6">
        <stop stopColor="#342451"/><stop offset=".55" stopColor="#755bab"/><stop offset="1" stopColor="#49326e"/>
      </linearGradient>
      <g id="palm">
        <path d="M0 0Q9 -58 -2 -104" fill="none" stroke="#684579" strokeWidth="7"/>
        <path d="M-1 -96Q-40 -145 -62 -92Q-34 -108 -1 -96M0 -96Q28 -152 60 -107Q31 -118 0 -96" fill="#72b6a8"/>
        <path d="M0 -96Q-48 -111 -43 -62Q-24 -91 0 -96M0 -96Q47 -118 49 -72Q25 -96 0 -96" fill="#a5ddbd"/>
        <path d="M0 -96Q-8 -151 -40 -143Q-18 -123 0 -96M0 -96Q29 -117 17 -145Q-7 -126 0 -96" fill="#bbebc7"/>
      </g>
      <g id="dispatch-box">
        <path d="M0 0 22 -11 44 0 22 11Z" fill="#ffdeb0"/>
        <path d="M0 0 22 11V36L0 25" fill="#eaa36e"/>
        <path d="M22 11 44 0V25L22 36" fill="#b66855"/>
        <path d="M8 -4 30 7V15L36 12V4L14 -7Z" fill="#fff3cd"/>
      </g>
      <g id="roof-panel">
        <rect width="70" height="38" rx="3" fill="#46376c" stroke="#ae9fda" strokeWidth="2"/>
        <path d="M14 0V38M28 0V38M42 0V38M56 0V38M0 19H70" stroke="#a9a3dd" opacity=".75"/>
      </g>
    </defs>
    <ellipse cx="304" cy="367" rx="208" ry="50" fill="#1a0d2f" opacity=".32"/>
    <path d="M32 273 308 137 570 266V287L292 428 32 295Z" fill="#725193"/>
    <path d="M32 273 308 137 570 266 292 406Z" fill="url(#workshop-yard)"/>
    <path d="M292 406 570 266V287L292 428Z" fill="#50346e"/>
    <use href="#palm" transform="translate(475 224) scale(.78)"/>
    <g transform="translate(102 149) skewY(26.565)">
      <rect width="210" height="132" fill="#e1d8f3"/>
      <rect y="19" width="210" height="45" fill="url(#workshop-glass)"/>
      {Array.from({length:8},(_,i)=><path key={i} d={'M'+(i*27+10)+' 19v45'} stroke="#ad99ce" strokeWidth="3"/>)}
      <rect y="80" width="210" height="39" fill="url(#workshop-glass)"/>
      <rect x="22" y="76" width="76" height="56" fill="#f8efff"/>
      <rect x="31" y="85" width="58" height="47" fill="#4b386a"/>
      <path d="M60 85V132" stroke="#c6b2e6" strokeWidth="2"/>
      <rect x="15" y="72" width="90" height="9" fill="#8964ae"/>
      <rect x="128" width="75" height="132" fill="#fff7ef"/>
      <text x="142" y="77" fontSize="49" fontWeight="850" fill="#633c88">JJ</text>
    </g>
    <g transform="translate(312 254) skewY(-26.565)">
      <rect width="165" height="132" fill="#ab92ce"/>
      <rect y="19" width="165" height="45" fill="url(#workshop-glass)"/>
      <rect x="27" y="79" width="72" height="53" fill="#392754"/>
      <rect x="116" y="79" width="49" height="35" fill="#4b356d"/>
      {Array.from({length:5},(_,i)=><path key={i} d={'M'+(i*33+15)+' 19v45'} stroke="#9883b9" strokeWidth="3"/>)}
      <circle className="shop-signal" cx="110" cy="79" r="5" fill="#a5ffc4"/>
    </g>
    <path d="M102 149 267 66.5 477 171.5 312 254Z" fill="#fff9fc" stroke="#fff" strokeWidth="3"/>
    <path d="M127 149 267 79 452 171.5 312 241.5Z" fill="#d4c4eb"/>
    <g transform="matrix(1 .5 -1 .5 241 106)">
      {[0,1,2,3].map(i=><use href="#roof-panel" key={i} x={i%2*76} y={Math.floor(i/2)*45}/>)}
    </g>
    <path d="M339 369 409 334 499 284 520 295 380 389Z" fill="#5a426f" opacity=".36"/>
    <path d="M342 350 375 366 523 292 490 276Z" fill="#4a345e"/>
    <path d="M375 366 523 292V302L375 376Z" fill="#735995"/>
    <g transform="translate(342 319)"><g className="dispatch-travel"><use href="#dispatch-box"/></g></g>
    <use href="#palm" transform="translate(84 283) scale(.86)"/>
    <use href="#palm" transform="translate(217 356) scale(.63)"/>
  </svg>;
}
