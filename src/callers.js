// Who is on the phone, in 160 by 150: one little picture each. What's in .mask moves while they talk. No rules.
const pupil = (x, y, r = 5.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1745"/>`

export const FACES = {
  // Flat, orange, both eyes on the same side, and never not worried.
  'Mr. Floorunder': `<path d="M0 118q20-9 40 0t40 0 40 0 40 0v32H0z" fill="#3fa9cf"/>
    <path d="M80 134q-18 4-27 15h54q-9-11-27-15z" fill="#c9703a"/>
    <path d="M80 16c40 0 60 27 58 62s-26 60-58 60-56-25-58-60 18-62 58-62z" fill="#d97d42" stroke="#c9703a" stroke-width="6" stroke-dasharray="9 7"/>
    <ellipse cx="80" cy="77" rx="47" ry="51" fill="#f0995a"/>
    <g fill="#a5472c"><circle cx="46" cy="92" r="6"/><circle cx="112" cy="98" r="7"/><circle cx="104" cy="116" r="4.5"/><circle cx="58" cy="114" r="4.5"/></g>
    <g fill="#fff" stroke="#2b1745" stroke-width="3"><circle cx="62" cy="60" r="19"/><circle cx="99" cy="64" r="15"/></g>${pupil(66, 65, 7)}${pupil(96, 69, 6)}
    <g stroke="#4a1c3a" stroke-width="5" stroke-linecap="round"><path d="M46 39l22-9"/><path d="M92 38l20 8"/></g>
    <g class="mask"><path d="M66 100q15-13 30-1-14 12-30 1z" fill="#5a1238" stroke="#5a1238" stroke-width="4" stroke-linejoin="round"/></g>
    <g fill="none" stroke="#e4fbff" stroke-width="3"><circle cx="138" cy="34" r="7"/><circle cx="147" cy="16" r="4.5"/><circle cx="17" cy="42" r="5"/></g>`,
  // An amber bottle in a veil, with glasses, beads and a halo that's a bit loose.
  'Auntie Septic': `<path d="M80 26c26 0 36 14 42 48l14 76H24l14-76c6-34 16-48 42-48z" fill="#fdf1dc"/>
    <path d="M66 38h28v18q22 10 22 34v60H44V90q0-24 22-34z" fill="#c8681f"/><path d="M54 92q0-20 14-28" fill="none" stroke="#f0a050" stroke-width="6" stroke-linecap="round"/>
    <rect x="61" y="28" width="38" height="17" rx="5" fill="#fff8ea"/><rect x="60" y="44" width="40" height="9" rx="4.5" fill="#6a3bb5"/>
    <rect x="44" y="126" width="72" height="24" fill="#fff8ea"/><path d="M54 138h52" stroke="#6a3bb5" stroke-width="6" stroke-linecap="round"/>
    <g fill="#ffd21f"><circle cx="48" cy="122" r="4.5"/><circle cx="69" cy="126" r="4.5"/><circle cx="91" cy="126" r="4.5"/></g><g fill="#7fd6e0"><circle cx="58" cy="125" r="4.5"/><circle cx="80" cy="127" r="4.5"/><circle cx="102" cy="125" r="4.5"/><circle cx="112" cy="122" r="4.5"/></g>
    <g fill="#fff" stroke="#fff3b0" stroke-width="5"><circle cx="65" cy="82" r="14"/><circle cx="95" cy="82" r="14"/></g><path d="M50 72l-9-7M110 72l9-7" stroke="#fff3b0" stroke-width="5" stroke-linecap="round"/>${pupil(67, 84)}${pupil(93, 84)}<g fill="#c8681f"><path d="M52 78q13-14 26 0z"/><path d="M82 78q13-14 26 0z"/></g>
    <g class="mask"><path d="M69 105q11 9 22 0-11 13-22 0z" fill="#5a1238" stroke="#5a1238" stroke-width="5" stroke-linejoin="round"/></g>
    <ellipse cx="84" cy="14" rx="29" ry="8" fill="none" stroke="#ffd21f" stroke-width="6" transform="rotate(-7 84 14)"/>`,
  // An enormous mop with a sponge in front of his mouth. He's shy.
  'Mr. Slasher': `<rect width="160" height="150" fill="#7a68b8"/><path d="M26 150q4-34 54-34t54 34z" fill="#2f59b0"/>
    <rect x="73" y="0" width="14" height="26" rx="5" fill="#c9822f"/>
    <path d="M80 28c30 0 41 20 41 48s-14 48-41 48-41-20-41-48 11-48 41-48z" fill="#efc7a2"/>
    <g fill="#fff" stroke="#2b1745" stroke-width="3"><circle cx="66" cy="73" r="11"/><circle cx="96" cy="73" r="11"/></g>${pupil(68, 76, 5)}${pupil(94, 76, 5)}
    <g class="mask"><rect x="49" y="90" width="62" height="30" rx="8" fill="#3fa56a"/><rect x="49" y="88" width="62" height="25" rx="8" fill="#ffd84a"/><g fill="#d9a71e"><circle cx="61" cy="97" r="3.5"/><circle cx="76" cy="104" r="4"/><circle cx="91" cy="96" r="3"/><circle cx="101" cy="105" r="3.5"/></g><path d="M59 97q21 17 42 0M59 92v9M101 92v9M80 100v9M70 98v8M90 98v8" fill="none" stroke="#2b1745" stroke-width="3" stroke-linecap="round"/></g>
    <g fill="none" stroke-width="13" stroke-linecap="round"><path d="M78 24q-44 2-53 96" stroke="#f7e6cf"/><path d="M82 24q44 2 53 96" stroke="#f7e6cf"/><path d="M76 23q-30 5-36 88" stroke="#b06be0"/><path d="M84 23q30 5 36 88" stroke="#dccbe8"/><path d="M78 23q-17 6-22 34" stroke="#fff6e6"/><path d="M82 23q17 6 22 34" stroke="#b06be0"/><path d="M80 22v24" stroke="#f7e6cf"/></g>`,
}
