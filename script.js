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

  // Trânsito: cada veículo, cor, velocidade e intervalo é sorteado, em duas faixas de sentidos opostos.
  const MODELOS = {
    carro: { peso: 5, tamanho: 96, cores: ['#fff', '#ffc64a', '#1b8290', '#0d3b4a', '#cfdde1'] },
    caminhao: { peso: 6, tamanho: 212, cores: ['#1b8290', '#0d3b4a', '#ffc64a'] },
    furgao: { peso: 2, tamanho: 106, cores: ['#fff', '#cfdde1', '#ffc64a'] },
    onibus: { peso: 2, tamanho: 152, cores: ['#1b8290', '#0d3b4a'] },
    moto: { peso: 2, tamanho: 58, cores: ['#fff', '#ffc64a', '#a34a50'] },
  };
  const FAIXAS = [
    { grupo: ponte.querySelector('#ida'), sentido: 1, base: 357, escala: 1, bau: '#fff', letras: '#0b2b36', frete: ['POST /ideia', 'GET /projetos', 'PUT /melhoria'] },
    { grupo: ponte.querySelector('#volta'), sentido: -1, base: 355, escala: 0.9, bau: '#0d3b4a', letras: '#fff', frete: ['201 no ar', '200 OK', '204 feito'] },
  ];
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entre = (min, max) => min + Math.random() * (max - min);
  const umDe = lista => lista[Math.floor(Math.random() * lista.length)];

  const sortearModelo = anterior => {
    const nomes = Object.keys(MODELOS).filter(nome => nome !== anterior);
    return umDe(nomes.flatMap(nome => Array(MODELOS[nome].peso).fill(nome)));
  };

  const montar = (faixa, nome, cor) => {
    const s = faixa.sentido;
    const carga = nome !== 'caminhao' ? '' : `
      <rect x="${s > 0 ? -112 : -46}" y="-70" width="158" height="54" rx="5" fill="${faixa.bau}"/>
      <rect x="${s > 0 ? -112 : -46}" y="-23" width="158" height="7" fill="${s > 0 ? '#1b8290' : '#ffc64a'}"/>
      <text x="${-33 * s}" y="-39" fill="${faixa.letras}">${umDe(faixa.frete)}</text>`;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<g transform="translate(0 ${faixa.base}) scale(${faixa.escala})"><use href="#${nome}" transform="scale(${s} 1)" color="${cor}"/>${carga}</g>`;
    return g;
  };

  // Põe na faixa o próximo veículo e sorteia quando o seguinte entra.
  const entrar = (faixa, agora) => {
    const { largura } = telaEstreita.matches ? COMPACTA : LARGA;
    const nome = sortearModelo(faixa.anterior?.nome);
    const { tamanho, cores } = MODELOS[nome];
    const cor = umDe(cores.filter(c => c !== faixa.anterior?.cor));
    const percurso = largura + 260;
    const velocidade = largura === LARGA.largura ? entre(140, 215) : entre(95, 145);
    let inicio = faixa.proximo;
    if (faixa.anterior) {
      // Um veículo mais rápido espera o bastante para não alcançar o da frente antes do fim da ponte.
      const { velocidade: v, fim, tamanho: t } = faixa.anterior;
      const espaco = (t + tamanho) / 2 + 24;
      inicio = Math.max(inicio, faixa.anterior.inicio + espaco / v * 1000, fim + (espaco - percurso) / velocidade * 1000);
    }
    const duracao = percurso / velocidade * 1000;
    faixa.anterior = { nome, cor, tamanho, velocidade, inicio, fim: inicio + duracao };
    faixa.proximo = inicio + (Math.random() < 0.3 ? entre(200, 900) : entre(2200, 8000));
    if (inicio + duracao <= agora) return;

    const g = montar(faixa, nome, cor);
    faixa.grupo.append(g);
    const [de, ate] = faixa.sentido > 0 ? [-130, largura + 130] : [largura + 130, -130];
    const viagem = g.animate({ transform: [`translateX(${de}px)`, `translateX(${ate}px)`] }, { duration: duracao, fill: 'both' });
    viagem.currentTime = agora - inicio;
    if (semMovimento) viagem.pause();
    viagem.onfinish = () => g.remove();
  };

  const PASSADO = 20000;
  const movimentar = () => {
    const agora = performance.now();
    for (const faixa of FAIXAS) {
      // Na abertura, ou depois de muito tempo em outra aba, recomeça com a ponte já movimentada.
      if (!(faixa.proximo > agora - PASSADO)) {
        faixa.grupo.replaceChildren();
        faixa.anterior = null;
        faixa.proximo = agora - PASSADO + entre(0, 3000);
      }
      while (faixa.proximo <= agora) entrar(faixa, agora);
    }
  };

  desenhar();
  movimentar();
  if (!semMovimento) setInterval(movimentar, 250);
  telaEstreita.addEventListener('change', () => {
    desenhar();
    for (const faixa of FAIXAS) faixa.proximo = undefined;
    movimentar();
  });
}
