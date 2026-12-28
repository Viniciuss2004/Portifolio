// Desenha a ponte em duas proporções: larga para desktop e compacta para celular e tablet em pé.
{
  const TABULEIRO = 362;
  const TRELICA = 322;
  const TOPO = 130;
  const LARGA = { largura: 1440, torres: [460, 980], ancoras: [120, 1320], letra: 25 };
  const COMPACTA = { largura: 720, torres: [180, 540], ancoras: [12, 708], letra: 30 };

  const ponte = document.querySelector('.ponte');
  // Mesma condição usada no style.css.
  const telaEstreita = matchMedia('(max-width: 600px), (max-width: 1000px) and (orientation: portrait)');

  const desenhar = () => {
    const { largura, torres: [a, b], ancoras: [inicio, fim], letra } = telaEstreita.matches ? COMPACTA : LARGA;
    const meio = largura / 2;
    const vao = b - a;
    const alturaDoCabo = x => {
      const t = (x - a) / vao;
      return TOPO + 680 * t * (1 - t);
    };

    ponte.setAttribute('viewBox', `0 0 ${largura} 520`);
    ponte.querySelector('#morros').setAttribute('transform', `scale(${largura / 1440} 1)`);
    for (const g of ponte.querySelectorAll('.centro')) g.setAttribute('transform', `translate(${meio - 720} 0)`);

    let grade = `M0 ${TRELICA}H${largura}`;
    for (let x = 0; x < largura; x += 40) grade += `M${x} ${TABULEIRO}L${x + 20} ${TRELICA}L${x + 40} ${TABULEIRO}`;
    for (let x = a + 40; x < b; x += 40) grade += `M${x} ${alturaDoCabo(x).toFixed(1)}V${TRELICA}`;
    ponte.querySelector('#aco').innerHTML = `<path d="${grade}"/>`;

    ponte.querySelector('#cabos').innerHTML = `
      <path d="M${a} ${TOPO}Q${meio} 470 ${b} ${TOPO}M${a} ${TOPO}Q${a - (a - inicio) * 0.47} 262 ${inicio} 356M${b} ${TOPO}Q${b + (fim - b) * 0.47} 262 ${fim} 356"/>
      <path d="M0 ${TABULEIRO}H${largura}" stroke-width="11"/>`;

    ponte.querySelector('#torres').innerHTML = [[a, 'Front-end'], [b, 'Back-end']].map(([x, nome]) => {
      let travas = '';
      for (let y = 150; y < 400; y += 56) {
        travas += `M${x - 18} ${y}L${x + 18} ${y + 56}M${x + 18} ${y}L${x - 18} ${y + 56}M${x - 18} ${y}H${x + 18}`;
      }
      return `<path d="${travas}" fill="none" stroke="#0b2b36" stroke-width="4"/>
        <path d="M${x - 16} 118L${x - 24} 440M${x + 16} 118L${x + 24} 440" stroke="#0b2b36" stroke-width="11"/>
        <rect x="${x - 28}" y="108" width="56" height="16" rx="3" fill="#0b2b36"/>
        <rect x="${x - 46}" y="430" width="92" height="30" rx="4" fill="#0b2b36"/>
        <text x="${x}" y="92" font-size="${letra}">${nome}</text>`;
    }).join('');
  };

  desenhar();
  telaEstreita.addEventListener('change', desenhar);
}
