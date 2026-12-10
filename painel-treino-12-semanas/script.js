// Painel Treino 12 Semanas — dados salvos no navegador (localStorage).
// Começa vazio: nenhum treino ou teste é inventado.

const CHAVE_TREINOS = "painel-treino-12-semanas:treinos";
const CHAVE_TESTES = "painel-treino-12-semanas:testes";

const carregar = (chave) => {
  try { return JSON.parse(localStorage.getItem(chave)) || []; }
  catch { return []; }
};
const salvar = (chave, valor) => localStorage.setItem(chave, JSON.stringify(valor));

let treinos = carregar(CHAVE_TREINOS);
let testes = carregar(CHAVE_TESTES);

const $ = (id) => document.getElementById(id);
const formatarData = (iso) => {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
};

// ---------- Grade de 12 semanas ----------
function renderGrade() {
  const grade = $("grade");
  grade.innerHTML = "";
  const semanasComTreino = new Set(treinos.map((t) => Number(t.semana)));
  for (let s = 1; s <= 12; s++) {
    const bloco = s <= 4 ? "Bloco 1 · volume" : s <= 8 ? "Bloco 2 · carga" : "Bloco 3 · intensidade";
    const teste = [4, 8, 12].includes(s);
    const div = document.createElement("div");
    div.className = "semana" + (teste ? " teste" : "") + (semanasComTreino.has(s) ? " feita" : "");
    div.innerHTML = `<strong>Semana ${s}</strong><span class="bloco">${bloco}</span>${teste ? "<br>🧪 teste" : ""}${semanasComTreino.has(s) ? "<br>✅ treino feito" : ""}`;
    grade.appendChild(div);
  }
  $("stat-semanas").textContent = `${semanasComTreino.size}/12`;
}

// ---------- Resumo ----------
function renderResumo() {
  $("stat-sessoes").textContent = treinos.length;
  $("stat-rodadas").textContent = treinos.reduce((n, t) => n + Number(t.rodadas || 0), 0);
}

// ---------- Lista de treinos ----------
function renderTreinos() {
  const lista = $("lista-treinos");
  lista.innerHTML = "";
  if (!treinos.length) {
    lista.innerHTML = '<li class="vazio">Nenhum treino registrado ainda. Registra o primeiro acima.</li>';
    return;
  }
  [...treinos].sort((a, b) => b.data.localeCompare(a.data)).forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `<span><strong>${formatarData(t.data)}</strong> — Semana ${t.semana} · ${t.treino} · ${t.rodadas} rodadas${t.peso ? ` · mochila ${t.peso} kg` : ""}${t.obs ? ` · ${t.obs}` : ""}</span>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "excluir";
    btn.textContent = "Excluir";
    btn.onclick = () => {
      treinos = treinos.filter((x) => x.id !== t.id);
      salvar(CHAVE_TREINOS, treinos);
      renderTudo();
    };
    li.appendChild(btn);
    lista.appendChild(li);
  });
}

// ---------- Testes ----------
function renderTestes() {
  const lista = $("lista-testes");
  lista.innerHTML = "";
  if (!testes.length) {
    lista.innerHTML = '<li class="vazio">Nenhum teste salvo ainda. O primeiro é no fim da semana 4.</li>';
    desenharGrafico();
    return;
  }
  [...testes].sort((a, b) => a.semana - b.semana).forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `<span><strong>Semana ${t.semana}</strong> — flexões ${t.flexoes} · barra ${t.barra}${t.peso ? ` · ${t.peso} kg` : ""}${t.cintura ? ` · cintura ${t.cintura} cm` : ""}</span>`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "excluir";
    btn.textContent = "Excluir";
    btn.onclick = () => {
      testes = testes.filter((x) => x.id !== t.id);
      salvar(CHAVE_TESTES, testes);
      renderTudo();
    };
    li.appendChild(btn);
    lista.appendChild(li);
  });
  desenharGrafico();
}

// Gráfico simples em canvas: flexões e barra por semana de teste.
function desenharGrafico() {
  const cv = $("grafico");
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  const dados = [...testes].sort((a, b) => a.semana - b.semana);
  if (!dados.length) {
    ctx.fillStyle = "#8b949e";
    ctx.font = "16px system-ui";
    ctx.fillText("Sem testes ainda — o gráfico aparece aqui depois da semana 4.", 10, 40);
    return;
  }
  const max = Math.max(...dados.flatMap((t) => [t.flexoes, t.barra]), 10);
  const baseY = 220, topo = 20, largura = 640;
  const passoX = largura / 4;
  // grade
  ctx.strokeStyle = "#30363d";
  ctx.fillStyle = "#8b949e";
  ctx.font = "12px system-ui";
  for (let i = 0; i <= 4; i++) {
    const y = baseY - ((baseY - topo) * i) / 4;
    ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(largura - 10, y); ctx.stroke();
    ctx.fillText(String(Math.round((max * i) / 4)), 8, y + 4);
  }
  const ponto = (semana, valor, cor) => {
    const x = 40 + passoX * (semana / 4) * 3 + 30;
    const y = baseY - ((baseY - topo) * valor) / max;
    ctx.fillStyle = cor;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    return [x, y];
  };
  const linha = (campo, cor) => {
    ctx.strokeStyle = cor; ctx.lineWidth = 2; ctx.beginPath();
    dados.forEach((t, i) => {
      const [x, y] = ponto(t.semana, t[campo], cor);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  linha("flexoes", "#3fb950");
  linha("barra", "#d29922");
  dados.forEach((t) => ctx.fillText(`Semana ${t.semana}`, 40 + passoX * (t.semana / 4) * 3, baseY + 18));
  ctx.fillStyle = "#3fb950"; ctx.fillText("— flexões", 40, 250);
  ctx.fillStyle = "#d29922"; ctx.fillText("— barra", 140, 250);
}

// ---------- Formulários ----------
$("form-treino").addEventListener("submit", (e) => {
  e.preventDefault();
  treinos.push({
    id: Date.now(),
    data: $("data").value,
    semana: $("semana").value,
    treino: $("treino").value,
    rodadas: $("rodadas").value,
    peso: $("peso").value || "",
    obs: $("obs").value.trim(),
  });
  salvar(CHAVE_TREINOS, treinos);
  e.target.reset();
  $("rodadas").value = 4;
  $("data").value = new Date().toISOString().slice(0, 10);
  renderTudo();
});

$("form-teste").addEventListener("submit", (e) => {
  e.preventDefault();
  const semana = Number($("teste-semana").value);
  const existente = testes.find((t) => t.semana === semana);
  const novo = {
    id: existente ? existente.id : Date.now(),
    semana,
    flexoes: Number($("teste-flexoes").value),
    barra: Number($("teste-barra").value),
    peso: $("teste-peso").value || "",
    cintura: $("teste-cintura").value || "",
  };
  testes = existente
    ? testes.map((t) => (t.semana === semana ? novo : t))
    : [...testes, novo];
  salvar(CHAVE_TESTES, testes);
  e.target.reset();
  renderTudo();
});

function renderTudo() {
  renderGrade();
  renderResumo();
  renderTreinos();
  renderTestes();
}

$("data").value = new Date().toISOString().slice(0, 10);
renderTudo();
