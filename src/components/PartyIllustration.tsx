export default function PartyIllustration() {
  return (
    <svg
      viewBox="0 0 520 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: '460px' }}
    >
      {/* ── BACKGROUND ATMOSPHERE ── */}
      {/* City skyline silhouette */}
      <rect x="0" y="340" width="520" height="100" fill="#0d0d0d"/>
      <rect x="10" y="300" width="40" height="60" rx="2" fill="#141414"/>
      <rect x="18" y="308" width="8" height="8" fill="#FFD700" opacity="0.4"/>
      <rect x="30" y="308" width="8" height="8" fill="#FFD700" opacity="0.2"/>
      <rect x="18" y="320" width="8" height="8" fill="#FF6B00" opacity="0.3"/>
      <rect x="60" y="280" width="55" height="80" rx="2" fill="#141414"/>
      <rect x="68" y="290" width="9" height="9" fill="#FFD700" opacity="0.5"/>
      <rect x="82" y="290" width="9" height="9" fill="#FFD700" opacity="0.3"/>
      <rect x="68" y="304" width="9" height="9" fill="#FF6B00" opacity="0.4"/>
      <rect x="82" y="304" width="9" height="9" fill="#FFD700" opacity="0.2"/>
      <rect x="430" y="285" width="50" height="75" rx="2" fill="#141414"/>
      <rect x="438" y="295" width="9" height="9" fill="#FFD700" opacity="0.4"/>
      <rect x="452" y="295" width="9" height="9" fill="#FF6B00" opacity="0.3"/>
      <rect x="438" y="309" width="9" height="9" fill="#FFD700" opacity="0.2"/>
      <rect x="465" y="270" width="40" height="90" rx="2" fill="#141414"/>
      <rect x="472" y="280" width="8" height="8" fill="#FFD700" opacity="0.5"/>
      <rect x="484" y="280" width="8" height="8" fill="#FF6B00" opacity="0.3"/>
      <rect x="472" y="293" width="8" height="8" fill="#FFD700" opacity="0.4"/>

      {/* Rooftop floor */}
      <rect x="80" y="335" width="360" height="14" rx="4" fill="#1a1a1a" stroke="#2a2a2a" strokeWidth="1"/>
      <rect x="80" y="342" width="360" height="7" rx="2" fill="#222"/>

      {/* String lights */}
      <path d="M90 200 Q150 215 210 205 Q270 195 330 210 Q390 225 440 210" stroke="#FFD700" strokeWidth="1.5" fill="none" opacity="0.7"/>
      {[110,150,190,230,270,310,350,390,425].map((x, i) => (
        <ellipse key={i} cx={x} cy={205 + (i % 3) * 6} rx="5" ry="7"
          fill={i % 3 === 0 ? '#FFD700' : i % 3 === 1 ? '#FF6B00' : '#E91E8C'}
          opacity="0.85"/>
      ))}

      {/* ── CONFETTI & ATMOSPHERE ── */}
      {[
        {x:100,y:80,r:4,c:'#FFD700'},{x:200,y:55,r:3,c:'#FF6B00'},
        {x:320,y:65,r:5,c:'#E91E8C'},{x:430,y:75,r:3,c:'#FFD700'},
        {x:480,y:140,r:4,c:'#FF6B00'},{x:50,y:160,r:3,c:'#FFD700'},
        {x:160,y:40,r:2,c:'#E91E8C'},{x:380,y:45,r:3,c:'#FFD700'},
      ].map((d,i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} opacity="0.7"/>)}

      {/* Confetti strips */}
      <rect x="130" y="90" width="10" height="4" rx="1" fill="#FF6B00" opacity="0.8" transform="rotate(25 130 90)"/>
      <rect x="350" y="80" width="10" height="4" rx="1" fill="#FFD700" opacity="0.7" transform="rotate(-20 350 80)"/>
      <rect x="240" y="60" width="8" height="3" rx="1" fill="#E91E8C" opacity="0.8" transform="rotate(15 240 60)"/>
      <rect x="460" y="110" width="9" height="4" rx="1" fill="#FFD700" opacity="0.6" transform="rotate(-30 460 110)"/>
      <rect x="75" y="120" width="8" height="3" rx="1" fill="#E91E8C" opacity="0.6" transform="rotate(40 75 120)"/>

      {/* Music notes */}
      <text x="95" y="175" fontSize="18" fill="#FFD700" opacity="0.7">♪</text>
      <text x="415" y="165" fontSize="14" fill="#FF6B00" opacity="0.6">♫</text>
      <text x="260" y="150" fontSize="12" fill="#FFD700" opacity="0.5">♪</text>

      {/* ── SPEAKER (left) ── */}
      <rect x="82" y="255" width="52" height="72" rx="8" fill="#1a1a1a" stroke="#FF6B00" strokeWidth="1.5"/>
      <circle cx="108" cy="282" r="18" fill="#111" stroke="#FF6B00" strokeWidth="1.5"/>
      <circle cx="108" cy="282" r="10" fill="#1a1a1a" stroke="#FFD700" strokeWidth="1"/>
      <circle cx="108" cy="282" r="4" fill="#FF6B00"/>
      <circle cx="108" cy="260" r="3" fill="#FFD700"/>
      <circle cx="108" cy="308" r="6" fill="#111" stroke="#FF6B00" strokeWidth="1.2"/>
      <circle cx="108" cy="308" r="2.5" fill="#FFD700"/>
      {/* Sound waves */}
      <path d="M138 274 Q148 282 138 290" stroke="#FFD700" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.8"/>
      <path d="M145 268 Q160 282 145 296" stroke="#FF6B00" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5"/>

      {/* ── PERSON 1 — MALE, DANCING ARMS UP (far left) ── */}
      {/* Slim adult proportions */}
      {/* Head */}
      <circle cx="175" cy="218" r="19" fill="#F5CBA7"/>
      {/* Short hair */}
      <path d="M156 214 Q157 198 175 196 Q193 198 194 214 Q190 205 175 204 Q160 205 156 214Z" fill="#2c1810"/>
      {/* Face details */}
      <circle cx="169" cy="217" r="2.2" fill="#2c1810"/>
      <circle cx="181" cy="217" r="2.2" fill="#2c1810"/>
      <path d="M169 224 Q175 229 181 224" stroke="#2c1810" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Beard stubble */}
      <path d="M165 225 Q175 232 185 225" stroke="#2c1810" strokeWidth="1" fill="none" opacity="0.4"/>
      {/* Neck */}
      <rect x="170" y="236" width="10" height="10" rx="4" fill="#F5CBA7"/>
      {/* T-shirt body */}
      <path d="M155 246 Q160 242 175 242 Q190 242 195 246 L197 298 L153 298 Z" fill="#FF6B00"/>
      {/* Collar */}
      <path d="M168 242 Q175 248 182 242" stroke="#cc5500" strokeWidth="1.5" fill="none"/>
      {/* Left arm raised diagonal */}
      <path d="M155 255 L128 228" stroke="#FF6B00" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="123" cy="224" r="9" fill="#F5CBA7"/>
      {/* Right arm raised */}
      <path d="M195 255 L220 232" stroke="#FF6B00" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="225" cy="228" r="9" fill="#F5CBA7"/>
      {/* Jeans */}
      <path d="M155 298 L153 340 L170 340 L175 318 L180 340 L197 340 L195 298 Z" fill="#2a4a7f"/>
      {/* Shoes */}
      <ellipse cx="161" cy="341" rx="12" ry="5" fill="#1a1a1a"/>
      <ellipse cx="189" cy="341" rx="12" ry="5" fill="#1a1a1a"/>

      {/* ── PERSON 2 — FEMALE, DANCING (center-left) ── */}
      {/* Head */}
      <circle cx="255" cy="212" r="20" fill="#FDBCB4"/>
      {/* Long hair */}
      <path d="M235 210 Q234 195 255 192 Q276 195 275 210 Q273 198 255 197 Q237 198 235 210Z" fill="#1a0a00"/>
      <path d="M235 210 Q230 230 233 248" stroke="#1a0a00" strokeWidth="8" fill="none" strokeLinecap="round"/>
      <path d="M275 210 Q278 228 276 246" stroke="#1a0a00" strokeWidth="7" fill="none" strokeLinecap="round"/>
      {/* Face */}
      <circle cx="249" cy="211" r="2" fill="#1a0a00"/>
      <circle cx="261" cy="211" r="2" fill="#1a0a00"/>
      <path d="M248 219 Q255 225 262 219" stroke="#E91E8C" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Neck */}
      <rect x="250" y="231" width="10" height="10" rx="4" fill="#FDBCB4"/>
      {/* Sleeveless top */}
      <path d="M236 241 Q241 237 255 237 Q269 237 274 241 L276 290 L234 290 Z" fill="#E91E8C"/>
      {/* One arm up */}
      <path d="M236 248 L210 225" stroke="#FDBCB4" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="205" cy="221" r="8" fill="#FDBCB4"/>
      {/* Other arm — holding drink */}
      <path d="M274 252 L296 248" stroke="#FDBCB4" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="300" cy="247" r="8" fill="#FDBCB4"/>
      {/* Cup */}
      <path d="M298 235 L306 255 L290 255 Z" fill="#1DB954" opacity="0.9"/>
      <rect x="292" y="233" width="12" height="5" rx="2" fill="#1DB954"/>
      <rect x="302" y="225" width="3" height="16" rx="1.5" fill="#FFD700"/>
      {/* Skirt / shorts */}
      <path d="M236 290 L232 340 L250 340 L255 312 L260 340 L278 340 L274 290 Z" fill="#2a2a2a"/>
      {/* Shoes with heel */}
      <ellipse cx="241" cy="341" rx="11" ry="5" fill="#E91E8C"/>
      <ellipse cx="269" cy="341" rx="11" ry="5" fill="#E91E8C"/>

      {/* ── PERSON 3 — HANDSHAKE LEFT (center) ── */}
      {/* Head */}
      <circle cx="340" cy="215" r="19" fill="#D4A574"/>
      {/* Hair fade */}
      <path d="M321 211 Q322 196 340 194 Q358 196 359 211 Q355 202 340 201 Q325 202 321 211Z" fill="#1a0a00"/>
      {/* Face */}
      <circle cx="334" cy="214" r="2" fill="#1a0a00"/>
      <circle cx="346" cy="214" r="2" fill="#1a0a00"/>
      <path d="M334 221 Q340 226 346 221" stroke="#1a0a00" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      {/* Neck */}
      <rect x="335" y="233" width="10" height="10" rx="4" fill="#D4A574"/>
      {/* Polo shirt */}
      <path d="M320 243 Q326 239 340 239 Q354 239 360 243 L362 295 L318 295 Z" fill="#FFD700"/>
      <path d="M333 239 Q340 246 347 239" stroke="#cc9900" strokeWidth="1.5" fill="none"/>
      {/* Right arm extended for handshake */}
      <path d="M318 252 L292 255" stroke="#FFD700" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="287" cy="256" r="9" fill="#D4A574"/>
      {/* Left arm normal */}
      <path d="M360 252 L382 265" stroke="#FFD700" strokeWidth="14" strokeLinecap="round"/>
      <circle cx="387" cy="267" r="8" fill="#D4A574"/>
      {/* Chinos */}
      <path d="M320 295 L317 340 L335 340 L340 316 L345 340 L363 340 L360 295 Z" fill="#4a3728"/>
      <ellipse cx="326" cy="341" rx="12" ry="5" fill="#1a1a1a"/>
      <ellipse cx="354" cy="341" rx="12" ry="5" fill="#1a1a1a"/>

      {/* HANDSHAKE — clasp between P2 (right hand at ~300) and P3 (left hand at ~287) */}
      <ellipse cx="294" cy="252" rx="16" ry="10" fill="#E8A87C" stroke="#FF6B00" strokeWidth="1.5"/>

      {/* ── PERSON 4 — FEMALE, ARMS OPEN (center-right) ── */}
      {/* Head */}
      <circle cx="415" cy="213" r="19" fill="#FDBCB4"/>
      {/* Ponytail */}
      <path d="M396 209 Q397 194 415 192 Q433 194 434 209 Q430 200 415 199 Q400 200 396 209Z" fill="#3D2B1F"/>
      <path d="M430 198 Q442 185 438 200" stroke="#3D2B1F" strokeWidth="7" fill="none" strokeLinecap="round"/>
      {/* Face */}
      <circle cx="409" cy="212" r="2" fill="#3D2B1F"/>
      <circle cx="421" cy="212" r="2" fill="#3D2B1F"/>
      {/* Happy eyes closed — laughing */}
      <path d="M407 212 Q410 209 413 212" stroke="#3D2B1F" strokeWidth="1.5" fill="none"/>
      <path d="M417 212 Q420 209 423 212" stroke="#3D2B1F" strokeWidth="1.5" fill="none"/>
      <path d="M408 219 Q415 226 422 219" stroke="#3D2B1F" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Neck */}
      <rect x="410" y="231" width="10" height="10" rx="4" fill="#FDBCB4"/>
      {/* Crop top */}
      <path d="M396 241 Q402 237 415 237 Q428 237 434 241 L434 278 L396 278 Z" fill="#FF6B00"/>
      {/* Both arms wide open */}
      <path d="M396 250 L368 242" stroke="#FDBCB4" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="363" cy="240" r="8" fill="#FDBCB4"/>
      <path d="M434 250 L460 240" stroke="#FDBCB4" strokeWidth="12" strokeLinecap="round"/>
      <circle cx="464" cy="238" r="8" fill="#FDBCB4"/>
      {/* High waist pants */}
      <path d="M396 278 L393 340 L411 340 L415 310 L419 340 L437 340 L434 278 Z" fill="#1a3a5c"/>
      <ellipse cx="402" cy="341" rx="12" ry="5" fill="#E91E8C"/>
      <ellipse cx="428" cy="341" rx="12" ry="5" fill="#E91E8C"/>

      {/* ── SPARKLE STARS ── */}
      <text x="140" y="195" fontSize="14" fill="#FFD700" opacity="0.9">✦</text>
      <text x="290" y="175" fontSize="12" fill="#FF6B00" opacity="0.7">✦</text>
      <text x="460" y="185" fontSize="10" fill="#FFD700" opacity="0.8">✦</text>
      <text x="85" y="250" fontSize="10" fill="#E91E8C" opacity="0.6">✦</text>
      <text x="480" y="255" fontSize="12" fill="#FFD700" opacity="0.6">✦</text>

      {/* ── BOTTOM TAGLINE ── */}
      <text x="260" y="395" textAnchor="middle" fontSize="13" fill="#727272" fontFamily="Poppins, sans-serif" letterSpacing="2">
        REAL PEOPLE · REAL EVENTS
      </text>
    </svg>
  )
}
