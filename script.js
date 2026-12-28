// Desenha as peças repetidas da ponte: treliça, pendurais, pilares e torres.
{
  const TABULEIRO = 362;
  const TRELICA = 322;
  const alturaDoCabo = x => {
    const t = (x - 460) / 520;
    return 130 + 680 * t * (1 - t);
  };

  let d = `M120 ${TRELICA}H1320`;
  for (let x = 120; x < 1320; x += 40) d += `M${x} ${TABULEIRO}L${x + 20} ${TRELICA}L${x + 40} ${TABULEIRO}`;
  for (let x = 500; x < 980; x += 40) d += `M${x} ${alturaDoCabo(x).toFixed(1)}V${TRELICA}`;
  for (const x of [40, 120, 200, 280, 360, 1080, 1160, 1240, 1320, 1400]) {
    d += `M${x - 7} ${TABULEIRO}L${x - 12} 444M${x + 7} ${TABULEIRO}L${x + 12} 444`;
  }
  document.getElementById('aco').innerHTML = `<path d="${d}"/>`;

  document.getElementById('torres').innerHTML = [460, 980].map(x => {
    let travas = '';
    for (let y = 150; y < 400; y += 56) {
      travas += `M${x - 18} ${y}L${x + 18} ${y + 56}M${x + 18} ${y}L${x - 18} ${y + 56}M${x - 18} ${y}H${x + 18}`;
    }
    return `<path d="${travas}" fill="none" stroke="#0b2b36" stroke-width="4"/>
      <path d="M${x - 16} 118L${x - 24} 440M${x + 16} 118L${x + 24} 440" stroke="#0b2b36" stroke-width="11"/>
      <rect x="${x - 28}" y="108" width="56" height="16" rx="3" fill="#0b2b36"/>
      <rect x="${x - 46}" y="430" width="92" height="30" rx="4" fill="#0b2b36"/>`;
  }).join('');
}
