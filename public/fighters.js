// All geometry is local. The two fighters share an animation skeleton.
for (const el of document.querySelectorAll('.art')) {
  const devil = el.parentNode.dataset.team === 'black';
  const id = devil ? 'night' : 'day';
  const ink = devil ? '#fff' : '#0a0a0a', paper = devil ? '#0a0a0a' : '#fff';
  const dots = 'url(#'+id+')';
  const crown = devil ? `
    <path d="M155 95Q108 96 104 23Q130 50 172 52M236 50Q279 46 291 15Q306 76 269 96"/>
    <path fill="${ink}" stroke="none" d="M115 42Q123 75 143 78L154 62Q141 62 115 42M286 34Q264 55 249 56L263 70Q283 56 286 34"/>
  ` : `
    <g class="halo" transform="rotate(-10 199 29)">
      <ellipse cx="199" cy="29" rx="79" ry="19"/><ellipse cx="199" cy="29" rx="60" ry="9" stroke-width="3"/>
      <path d="M144 39 Q201 52 257 37" fill="none" stroke-width="2"/>
    </g>`;
  const back = devil ? `
    <path d="M143 192C69 222 67 175 63 150L83 149L47 106L27 160L47 153C45 224 93 249 153 219Z"/>
    <path d="M51 126L44 147L54 144Z" fill="${ink}" stroke="none"/>
  ` : `
    <path d="M155 138C100 152 74 97 24 98Q27 141 64 154L39 152Q49 186 90 186L72 196Q99 231 161 193Z"/>
    <path d="M47 125Q64 146 100 154M64 169Q89 182 114 176M92 199Q111 207 134 189" fill="none" stroke-width="4"/>
    <path d="M281 132Q311 93 350 93Q350 131 320 149L342 145Q335 181 290 186Z"/>
  `;
  el.innerHTML = `<svg viewBox="0 0 420 295">
    <defs>
      <pattern width="5" height="5" patternUnits="userSpaceOnUse" id="${id}" patternTransform="rotate(35)"><circle cx="2" cy="2" r="1.45" fill="${ink}"/></pattern>
      <path id="star${id}" d="M0-27Q3-3 21 0Q3 3 0 27Q-3 3-21 0Q-3-3 0-27"/>
    </defs>
    <g fill="${ink}" class="sparks">
      <use href="#star${id}" x="68" y="64"/>
      <use href="#star${id}" x="355" y="208"/>
      <use href="#star${id}" transform="translate(323 233) scale(.42)"/>
      <use href="#star${id}" transform="translate(43 82) scale(.4)"/>
      <path d="M329 81L355 31L349 67L387 46L345 94L352 73Z"/>
      <path d="M77 239L43 262L58 243L32 249L69 226L57 242Z"/>
    </g>
    <ellipse class="shadow" fill="${dots}" cx="207" cy="278" rx="85" ry="8"/>
    <g class="float">
    <g transform="rotate(-7 210 151)" fill="${paper}" stroke="${ink}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
      ${back}
      ${crown}
      <path d="M108 149C110 81 155 50 215 50C278 50 312 98 311 163Q311 207 329 228C304 229 299 215 289 220C276 226 277 248 258 247C238 247 234 224 214 230C193 237 191 257 168 249C148 242 154 219 131 218C112 219 100 233 80 217Q106 191 108 149Z"/>
      <path stroke="none" fill="${dots}" d="M109 212C154 181 94 112 172 68C112 131 143 207 194 209Q242 195 269 211Q289 194 305 204Q291 201 278 226Q265 250 251 229Q223 203 196 232Q174 254 161 226Q152 200 109 212Z"/>
      <path stroke-width="4" d="M135 123Q143 94 164 85M174 80L180 78"/>
      <g class="face">
        <g class="eyes" stroke="none" fill="${ink}">
          <path d="M163 105L228 134C214 171 159 163 163 105ZM244 134L288 104C297 155 255 166 244 134Z"/>
          <g fill="${paper}" class="pupils"><ellipse cx="209" cy="139" rx="9" ry="14"/><ellipse cx="274" cy="134" rx="7.7" ry="13"/></g>
        </g>
        <path stroke-width="4" d="M159 97L228 128M246 127L288 96M156 165l-4 7m13-5-4 7m128-15-3 7m11-8-3 7"/>
        ${devil ? `<path fill="${ink}" stroke-width="3" d="M177 164Q222 186 282 165Q229 251 177 164Z"/>
        <path fill="${paper}" stroke="none" d="M190 173L206 177L202 188ZM257 175L274 170L260 184ZM213 179L231 180L221 190ZM233 180L251 177L243 189Z"/>` :
        `<path fill="${ink}" stroke-width="3" d="M177 164Q227 186 282 165Q230 243 177 164Z"/>
        <path stroke="${paper}" stroke-width="3" d="M188 177Q231 201 271 177M212 173l-3 14m24-11v16m20-19 2 13"/>`}
      </g>
    </g></g>
   </svg>`;
}
