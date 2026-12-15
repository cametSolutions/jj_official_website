const offices = [
  { name: 'United States', x: 103, y: 144, labelY: 171, path: 'M325 203 Q219 38 103 144' },
  { name: 'UAE', x: 250, y: 126, labelY: 108, path: 'M325 203 Q326 130 250 126' },
  { name: 'Oman', x: 353, y: 115, labelY: 95, path: 'M325 203 Q397 166 353 115' },
];

export default function CompanyConnections() {
  return <figure className="company-connections" data-reveal-item>
    <svg viewBox="0 0 470 300" role="img" aria-labelledby="company-connections-title">
      <title id="company-connections-title">A rotating globe showing JJ instruments and catalogue information moving from Kerala, India, to its offices in the United States, UAE and Oman</title>
      <defs>
        <radialGradient id="company-globe-light" cx=".37" cy=".32" r=".68">
          <stop stopColor="#bb90cc" stopOpacity=".46"/>
          <stop offset="1" stopColor="#2d1c3a" stopOpacity=".65"/>
        </radialGradient>
      </defs>
      <g className="company-globe-grid" fill="none">
        <circle cx="235" cy="150" r="128" fill="url(#company-globe-light)"/>
        <circle cx="235" cy="150" r="128"/>
        <ellipse cx="235" cy="150" rx="128" ry="83"/>
        <ellipse cx="235" cy="150" rx="128" ry="40"/>
        <path d="M107 150H363"/>
        {[0, 1, 2, 3, 4, 5].map(index => <path key={index}
          className="company-globe-meridian"
          style={{ '--spin-delay': `${-index * 2}s`, '--rest-angle': `${index * 30}deg` }}
          d="M235 22 A128 128 0 0 1 235 278"/>)}
      </g>
      {offices.map(({ name, x, y, labelY, path }, index) => <g key={name}>
        <path className="company-connection-line" d={path}/>
        {[0, 1].map(type => <g key={type} className="company-route-packet"
          style={{ offsetPath: `path("${path}")`, animationDelay: `${index * .7 + type * 2.6}s` }}>
          <circle r="10" fill={type ? '#f5e3ff' : '#ffe5c1'}/>
          {type ? <path d="M-3 -5H2L5 -2V5H-3ZM-1 0H3M-1 2H3" className="company-packet-icon"/>
            : <path d="M-5 -2 0 -5 5 -2V3L0 6 -5 3ZM-5 -2 0 1 5 -2M0 1V6" className="company-packet-icon"/>}
        </g>)}
        <circle className="company-office-dot" cx={x} cy={y} r="4"/>
        <text className="company-office-label" x={x} y={labelY} textAnchor="middle">{name}</text>
      </g>)}
      <circle className="company-home-halo" cx="325" cy="203" r="14"/>
      <circle className="company-office-dot company-home-dot" cx="325" cy="203" r="6"/>
      <text className="company-office-label company-home-label" x="325" y="235" textAnchor="middle">Kerala, India</text>
      <text className="company-home-caption" x="325" y="253" textAnchor="middle">Manufacturing base</text>
    </svg>
    <figcaption className="company-connections-legend">
      <span>Instruments</span><span>Catalogue information</span>
    </figcaption>
  </figure>;
}
