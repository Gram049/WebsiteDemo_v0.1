/* ===========================================================
   ARG Web – Script (clean, completo)
   - Engine narrativa + persistência
   - Dropdown de arquivos + GIF + Spline/embed via iframe
   - Dica por chance progressiva (config por nível)
   - Dica adicionada ao banco default após aceitar
   - Corrupção (CRT + glitch do Folium) configurável por nível
   =========================================================== */

/* ---------- CONFIG: NÍVEIS ---------- */
const niveis = {
  1: {
    titulo: "Olá.",
    paragrafo: "Se estás a ler isto, o jogo começou.",
    imagem: "exemplo.png",
    password: "1",

    errosParaDica: 3,
    chanceDicaBase: 0.10,
    chanceDicaIncremento: 0.08,
    chanceDicaMax: 0.85,

    dica: "Observa melhor a imagem.",
    arquivos: [
      { nome: "exemplo.png", icone: "📷" },
      { nome: "animacao.gif", icone: "🖼️" },
      { tipo:"spline", url:"https://my.spline.design/untitled-AzjPnSubC63bkVqG3zSaBzHa/", nome:"memoria.spline", icone:"🧩" }
    ],

    corrupcao: {
      ativa: false,
      base: 6,
      max: 55,
      limiares: { glitchTexto: 22 },
      ganhos: {
        erroSenha: 2,
        cliqueFolium: 1,
        recusarDica: 6,
        aceitarDica: -2,
        palavraNota: 8,
        passeEspecialNovo: 3,
        passeEspecialRepetido: 2,
        abrirSpline: 10,
        abrirEmbed: 6,
        abrirArquivo: 1
      },
      glitch: {
        base: 0.03,
        escala: 0.12,
        alfabeto: ["█", "░", "▒", "▓", "#", "?", "×", "∆", "◻"]
      }
    },

    palavrasPassesEspeciais: {},
    palavrasNotas: {}
  },

  2: {
    titulo: "Segundo nível",
    paragrafo: "Nem tudo o que flutua é vivo. Continua atento!",
    imagem: "exemplo2.png",
    password: "2",

    errosParaDica: 2,
    chanceDicaBase: 0.07,
    chanceDicaIncremento: 0.06,
    chanceDicaMax: 0.75,

    dica: "Nem tudo o que flutua é vivo.",
    arquivos: [{ nome: "exemplo2.png", icone: "📷" }],

    corrupcao: {
      ativa: true,
      base: 12,
      max: 75,
      limiares: { glitchTexto: 20 },
      ganhos: {
        erroSenha: 2,
        cliqueFolium: 1,
        recusarDica: 7,
        aceitarDica: -2,
        palavraNota: 10,
        passeEspecialNovo: 4,
        passeEspecialRepetido: 2,
        abrirSpline: 12,
        abrirEmbed: 8,
        abrirArquivo: 1
      },
      glitch: {
        base: 0.04,
        escala: 0.14,
        alfabeto: ["█", "░", "▒", "▓", "?", "×", "∆", "◻", "⟡"]
      }
    },

    palavrasPassesEspeciais: {},
    palavrasNotas: {}
  },

  3: {
    titulo: "Terceiro nível",
    paragrafo: "Tenta observar os padrões das notas.",
    imagem: "dica3.png",
    password: "MAGIA",

    errosParaDica: 2,
    chanceDicaBase: 0.06,
    chanceDicaIncremento: 0.08,
    chanceDicaMax: 0.85,

    dica: "Tenta observar os padrões das notas.",
    arquivos: [
      { nome: "dica3.png", icone: "📷" },
      { nome: "mapa3.txt", icone: "🗺️" },
      { nome: "som3.mp3", icone: "🎵" },
      { nome: "video3.mp4", icone: "🎬" }
    ],

    corrupcao: {
      ativa: true,
      base: 18,
      max: 90,
      limiares: { glitchTexto: 18 },
      ganhos: {
        erroSenha: 3,
        cliqueFolium: 2,
        recusarDica: 10,
        aceitarDica: -1,
        palavraNota: 12,
        passeEspecialNovo: 5,
        passeEspecialRepetido: 3,
        abrirSpline: 15,
        abrirEmbed: 10,
        abrirArquivo: 2
      },
      glitch: {
        base: 0.05,
        escala: 0.18,
        alfabeto: ["█", "░", "▒", "▓", "?", "×", "∆", "◻", "⟡", "⧫"]
      }
    },

    palavrasPassesEspeciais: {
      "FOLIUM": "Hmm… Isso está relacionado à flor!",
      "ARG": "Isso parece parte do nome do ARG!"
    },
    palavrasNotas: {
      "segredo": "A palavra 'segredo' chamou minha atenção!",
      "flores": "As flores parecem importantes neste nível."
    }
  }
};

/* ---------- CONFIG: FRASES ---------- */
const frasesFolium = {
  default: {
    1: {
      frio: ["Estou a observar.", "Não te apresses.", "Menos ruído. Mais atenção."],
      neutro: ["Estou a observar.", "Hmm… parece interessante.", "Não tenho pressa, observo primeiro."],
      quente: ["Estou a observar.", "Gosto quando tentas.", "Continua."]
    },
    2: { frio: ["Estou a observar."], neutro: ["Estou a observar."], quente: ["Estou a observar."] },
    3: { frio: ["Estou a observar."], neutro: ["Estou a observar."], quente: ["Estou a observar."] }
  },

  dica: { 1: ["Pareces preso. Queres uma dica?"], 2: ["Pareces preso. Queres uma dica?"], 3: ["Pareces preso. Queres uma dica?"] },
  aceitarDica: { 1: ["Observa melhor a imagem."], 2: ["Nem tudo o que flutua é vivo."], 3: ["Tenta observar os padrões das notas."] },
  recusarDica: { 1: ["Como quiseres."], 2: ["Como quiseres."], 3: ["Como quiseres."] },
  fraseEspecial: { 1: ["Hmm… devias prestar mais atenção."], 2: ["Hmm… devias prestar mais atenção."], 3: ["Hmm… devias prestar mais atenção."] },
  avancouNivel: { 1: ["Avançaste!"], 2: ["Avançaste!"], 3: ["Avançaste!"] },
  cancelar: { 1: ["Cancelado."], 2: ["Cancelado."], 3: ["Cancelado."] },
  repetiuPasseEspecial: { 1: ["Já falei sobre isso…"], 2: ["Já falei sobre isso…"], 3: ["Já falei sobre isso…"] },

  aposCliques: {
    1: [
      { minClicks: 5, frase: "Cuidado! Estás a clicar demasiado no Folium." },
      { minClicks: 10, frase: "Ok, já percebi que gostas de clicar!" }
    ],
    2: [{ minClicks: 3, frase: "Folium sente-se observador." }],
    3: [{ minClicks: 7, frase: "Wow… muitos cliques no Folium!" }]
  }
};

/* ---------- STORAGE ---------- */
const STORAGE_KEYS = {
  nivelAtual: "nivelAtual",
  estadoFolium: "estadoFolium",
  notas: "notasDoJogador"
};

let nivelAtual = Number.parseInt(localStorage.getItem(STORAGE_KEYS.nivelAtual) || "1", 10);
if (!Number.isFinite(nivelAtual) || nivelAtual < 1) nivelAtual = 1;

/* volátil */
let erros = 0;
let recusasSeguidas = 0;
let clicksFolium = 0;

let timeoutBalao = null;
let typingInterval = null;
let timeoutClicks = null;

const estadoFoliumDefault = {
  temDica: false,
  fraseEspecialUsada: false,
  tom: 0,
  historicoFrases: {},
  notasTriggersDisparadas: {},
  passesEspeciaisDisparados: {},
  dicaDesbloqueada: {},
  corrupcaoPorNivel: {}
};

let estadoFolium = (() => {
  try {
    return { ...estadoFoliumDefault, ...(JSON.parse(localStorage.getItem(STORAGE_KEYS.estadoFolium)) || {}) };
  } catch {
    return { ...estadoFoliumDefault };
  }
})();

function guardarEstadoFolium() {
  localStorage.setItem(STORAGE_KEYS.estadoFolium, JSON.stringify(estadoFolium));
}

/* ---------- ELEMENTOS ---------- */
const dropdown = document.getElementById("dropdown");
const dropdownToggle = document.getElementById("dropdown-toggle");
const dropdownDocs = document.getElementById("dropdown-docs");

const balao = document.getElementById("balao");
const textoFoliumEl = document.getElementById("texto-folium");
const btnFoliumSim = document.getElementById("btn-folium-sim");
const btnFoliumNao = document.getElementById("btn-folium-nao");

const olho = document.getElementById("olho");
const folium = document.getElementById("folium");

const notas = document.getElementById("notas");

const senhaForm = document.getElementById("senha-container");
const senhaInput = document.getElementById("senha");

const imagemDica = document.getElementById("imagem-dica");
const arquivoTxt = document.getElementById("arquivo-txt");
const audioPlayer = document.getElementById("audio-player");
const videoPlayer = document.getElementById("video-player");
const embedFrame = document.getElementById("embed-frame");

const resetNivelBtn = document.getElementById("reset-nivel");

const btnBold = document.getElementById("btn-bold");
const btnItalic = document.getElementById("btn-italic");
const btnUnderline = document.getElementById("btn-underline");
const colorPicker = document.getElementById("color-picker");

/* ---------- UTILS ---------- */
const resetClicksSegundos = 30;
const MAX_HIST = 3;

function normUpper(s){ return String(s ?? "").trim().toUpperCase(); }
function normLower(s){ return String(s ?? "").trim().toLowerCase(); }

function clamp(n, min, max){
  n = Number(n);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampInt(n, min, max){
  n = Math.trunc(Number(n));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function tomParaGrupo(tom){
  if (tom <= -1) return "frio";
  if (tom >= 1) return "quente";
  return "neutro";
}

/* ---------- ANTI-REPETIÇÃO ---------- */
function chaveHistorico(nivel, categoria, grupoTom){
  return `${nivel}|${categoria}|${grupoTom}`;
}

function historicoGet(key){
  const arr = estadoFolium.historicoFrases?.[key];
  return Array.isArray(arr) ? arr : [];
}

function historicoPush(key, valor){
  const arr = historicoGet(key);
  arr.push(valor);
  while(arr.length > MAX_HIST) arr.shift();
  estadoFolium.historicoFrases[key] = arr;
  guardarEstadoFolium();
}

function escolherFraseSemRepetir(frases, key){
  if (!Array.isArray(frases) || frases.length === 0) return "";
  if (frases.length === 1){
    historicoPush(key, frases[0]);
    return frases[0];
  }
  const hist = new Set(historicoGet(key));
  const candidatas = frases.filter(f => !hist.has(f));
  const pool = candidatas.length ? candidatas : frases;
  const escolhida = pool[Math.floor(Math.random() * pool.length)];
  historicoPush(key, escolhida);
  return escolhida;
}

function escolherFrase(nivel, categoria){
  const cat = frasesFolium[categoria];
  if (!cat) return "";

  if (categoria === "aposCliques") return cat[nivel] || [];

  const grupoTom = tomParaGrupo(estadoFolium.tom);
  const entrada = cat[nivel];

  let frases = [];
  if (Array.isArray(entrada)) frases = entrada;
  else if (entrada && typeof entrada === "object") frases = entrada[grupoTom] || entrada.neutro || entrada.frio || entrada.quente || [];

  if (categoria === "default" && estadoFolium.dicaDesbloqueada?.[nivel]){
    const dica = niveis[nivel]?.dica;
    if (typeof dica === "string" && dica.trim() && !frases.includes(dica)){
      frases = [...frases, dica];
    }
  }

  const key = chaveHistorico(nivel, categoria, grupoTom);
  return escolherFraseSemRepetir(frases, key);
}

/* ---------- TOM ---------- */
function ajustarTom(delta){
  estadoFolium.tom = clampInt((estadoFolium.tom ?? 0) + delta, -2, 2);
  guardarEstadoFolium();
}

function resetTomSuave(){
  const t = clampInt(estadoFolium.tom ?? 0, -2, 2);
  if (t === 0) return;
  estadoFolium.tom = t > 0 ? t - 1 : t + 1;
  guardarEstadoFolium();
}

/* ---------- CORRUPÇÃO ---------- */
function cfgCorrupcao(nivel){
  return niveis[nivel]?.corrupcao || null;
}

function getCorrupcaoAtual(nivel){
  const cfg = cfgCorrupcao(nivel);
  if (!cfg || !cfg.ativa) return 0;

  const guardado = estadoFolium.corrupcaoPorNivel?.[nivel];
  if (typeof guardado === "number" && Number.isFinite(guardado)) return clamp(guardado, 0, 100);

  return clamp(cfg.base ?? 0, 0, 100);
}

function setCorrupcaoAtual(nivel, valor){
  if (!estadoFolium.corrupcaoPorNivel) estadoFolium.corrupcaoPorNivel = {};
  estadoFolium.corrupcaoPorNivel[nivel] = clamp(valor, 0, 100);
  guardarEstadoFolium();
  aplicarCorrupcaoVisual();
}

function addCorrupcao(evento, multiplicador = 1){
  const cfg = cfgCorrupcao(nivelAtual);
  if (!cfg || !cfg.ativa) return;

  const ganhos = cfg.ganhos || {};
  const deltaBase = Number(ganhos[evento] ?? 0);
  const delta = deltaBase * Number(multiplicador ?? 1);

  if (!Number.isFinite(delta) || delta === 0){
    aplicarCorrupcaoVisual();
    return;
  }

  const atual = getCorrupcaoAtual(nivelAtual);
  const max = clamp(cfg.max ?? 100, 0, 100);
  const novo = clamp(atual + delta, 0, max);
  setCorrupcaoAtual(nivelAtual, novo);
}

function aplicarCorrupcaoVisual(){
  const cfg = cfgCorrupcao(nivelAtual);
  const cor = getCorrupcaoAtual(nivelAtual); // 0..100
  const cor01 = cor / 100;

  document.documentElement.style.setProperty("--cor", String(cor01));

  const glitchLimiar = clamp(cfg?.limiares?.glitchTexto ?? 25, 0, 100);
  document.body.classList.toggle("cor-glitch", cor >= glitchLimiar);

  document.body.classList.remove("cor-v1", "cor-v2", "cor-v3");
  if (cor >= 70) document.body.classList.add("cor-v3");
  else if (cor >= 35) document.body.classList.add("cor-v2");
  else if (cor > 0) document.body.classList.add("cor-v1");
}

function corromperTextoSeAtivo(texto){
  const cfg = cfgCorrupcao(nivelAtual);
  if (!cfg || !cfg.ativa) return texto;

  const cor = getCorrupcaoAtual(nivelAtual);
  const limiar = clamp(cfg.limiares?.glitchTexto ?? 25, 0, 100);
  if (cor < limiar) return texto;

  const glitch = cfg.glitch || {};
  const base = clamp(glitch.base ?? 0.03, 0, 1);
  const escala = clamp(glitch.escala ?? 0.10, 0, 2);
  const alfabeto = Array.isArray(glitch.alfabeto) && glitch.alfabeto.length ? glitch.alfabeto : ["#", "█", "░", "?"];

  const p = clamp(base + (cor / 100) * escala, 0, 0.55);

  let out = "";
  for (const ch of String(texto)){
    if (ch === " " || ch === "\n" || ch === "\t"){
      out += ch;
      continue;
    }
    out += (Math.random() < p)
      ? alfabeto[Math.floor(Math.random() * alfabeto.length)]
      : ch;
  }
  return out;
}

/* ---------- CENTRO (media + embed) ---------- */
function limparEmbed(){
  if (!embedFrame) return;
  embedFrame.hidden = true;
  embedFrame.innerHTML = "";
}

function esconderCentro(){
  imagemDica.hidden = true;
  imagemDica.src = "";

  arquivoTxt.hidden = true;
  arquivoTxt.textContent = "";

  audioPlayer.pause();
  audioPlayer.hidden = true;
  audioPlayer.removeAttribute("src");
  audioPlayer.load();

  videoPlayer.pause();
  videoPlayer.hidden = true;
  videoPlayer.removeAttribute("src");
  videoPlayer.load();

  limparEmbed();
}

function mostrarImagem(src){ esconderCentro(); if (!src) return; imagemDica.src = src; imagemDica.hidden = false; }
function mostrarTxt(txt){ esconderCentro(); arquivoTxt.textContent = txt; arquivoTxt.hidden = false; }
function mostrarAudio(src){ esconderCentro(); if (!src) return; audioPlayer.src = src; audioPlayer.hidden = false; audioPlayer.play().catch(()=>{}); }
function mostrarVideo(src){ esconderCentro(); if (!src) return; videoPlayer.src = src; videoPlayer.hidden = false; videoPlayer.play().catch(()=>{}); }

function mostrarIframe(url, allow="fullscreen; autoplay"){
  esconderCentro();
  if (!embedFrame){
    foliumFala("Falta o container do iframe no HTML.");
    return;
  }
  embedFrame.innerHTML = `<iframe src="${url}" allow="${allow}" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
  embedFrame.hidden = false;
}

/* ---------- BALÃO ---------- */
function balaoAbrir(comBotoes){
  balao.classList.add("ativo");
  balao.classList.toggle("com-botoes", !!comBotoes);
  balao.setAttribute("aria-hidden","false");
}

function balaoFechar(){
  balao.classList.remove("ativo");
  balao.classList.remove("com-botoes");
  balao.setAttribute("aria-hidden","true");
}

function foliumFala(texto, mostrarBotoes=false){
  if (typeof texto !== "string") texto = String(texto ?? "");
  if (!texto) return;

  const final = corromperTextoSeAtivo(texto);

  clearInterval(typingInterval);
  clearTimeout(timeoutBalao);

  textoFoliumEl.textContent = "";
  balaoAbrir(mostrarBotoes);

  let i = 0;
  typingInterval = setInterval(()=>{
    textoFoliumEl.textContent += final.charAt(i);
    i++;
    if (i >= final.length) clearInterval(typingInterval);
  }, 35);

  timeoutBalao = setTimeout(()=>balaoFechar(), 6000);
}

/* ---------- Piscar ---------- */
function piscarOlho(){
  olho.src = "folium-olho-fechado.png";
  setTimeout(()=>{
    olho.src = "folium-olho-aberto.png";
    setTimeout(piscarOlho, 2000 + Math.random()*3000);
  }, 150);
}
piscarOlho();

/* ---------- NOTAS ---------- */
function atualizarPlaceholder(){
  if (!notas.textContent.trim()) notas.classList.add("placeholder");
  else notas.classList.remove("placeholder");
}

notas.innerHTML = localStorage.getItem(STORAGE_KEYS.notas) || "";
atualizarPlaceholder();

notas.addEventListener("input", ()=>{
  localStorage.setItem(STORAGE_KEYS.notas, notas.innerHTML);
  atualizarPlaceholder();

  const n = niveis[nivelAtual];
  if (!n || !n.palavrasNotas) return;

  const texto = normLower(notas.textContent);
  const porNivel = estadoFolium.notasTriggersDisparadas[nivelAtual] || {};

  for (const palavra of Object.keys(n.palavrasNotas)){
    if (porNivel[palavra]) continue;
    if (texto.includes(normLower(palavra))){
      foliumFala(n.palavrasNotas[palavra]);
      porNivel[palavra] = true;
      estadoFolium.notasTriggersDisparadas[nivelAtual] = porNivel;
      guardarEstadoFolium();

      ajustarTom(+1);
      addCorrupcao("palavraNota", 1);
    }
  }
});

/* ---------- FORMATAÇÃO ---------- */
function formatar(comando){
  notas.focus();
  document.execCommand(comando, false, null);
  localStorage.setItem(STORAGE_KEYS.notas, notas.innerHTML);
}

function mudarCor(cor){
  notas.focus();
  document.execCommand("foreColor", false, cor);
  localStorage.setItem(STORAGE_KEYS.notas, notas.innerHTML);
}

btnBold?.addEventListener("click", ()=>formatar("bold"));
btnItalic?.addEventListener("click", ()=>formatar("italic"));
btnUnderline?.addEventListener("click", ()=>formatar("underline"));
colorPicker?.addEventListener("input", (e)=>mudarCor(e.target.value));

/* ---------- DROPDOWN ---------- */
function carregarDropdown(){
  dropdownDocs.innerHTML = "";
  const n = niveis[nivelAtual];
  if (!n || !Array.isArray(n.arquivos)) return;

  n.arquivos.forEach((arq)=>{
    const item = document.createElement("div");
    item.className = "dropdown-item";
    item.setAttribute("role","menuitem");

    const label = document.createElement("span");
    const nomeLabel = arq.tipo ? (arq.nome || arq.url || "embed") : arq.nome;
    label.textContent = `${arq.icone || "📄"} ${nomeLabel}`;
    label.style.flex = "1";
    label.addEventListener("click", ()=>mostrarArquivo(arq));

    const down = document.createElement("span");
    down.textContent = "⬇";
    down.className = "download-btn";
    down.addEventListener("click", (e)=>{
      e.stopPropagation();
      if (!arq.nome) return foliumFala("Isto não é um ficheiro para download.");
      const a = document.createElement("a");
      a.href = arq.nome;
      a.download = arq.nome;
      a.click();
    });

    item.appendChild(label);
    item.appendChild(down);
    dropdownDocs.appendChild(item);
  });
}

function mostrarArquivo(arq){
  if (arq?.tipo === "spline"){
    if (!arq.url) return foliumFala("Falta o URL do Spline.");
    addCorrupcao("abrirSpline", 1);
    return mostrarIframe(arq.url, "fullscreen; autoplay; xr-spatial-tracking; clipboard-write");
  }

  if (arq?.tipo === "embed"){
    if (!arq.url) return foliumFala("Falta o URL do embed.");
    addCorrupcao("abrirEmbed", 1);
    return mostrarIframe(arq.url, "fullscreen; autoplay");
  }

  const nome = String(arq?.nome || "");
  if (!nome) return;

  const lower = nome.toLowerCase();

  if (lower.endsWith(".txt")){
    addCorrupcao("abrirArquivo", 1);
    fetch(nome).then(r=>r.text()).then(txt=>mostrarTxt(txt)).catch(()=>foliumFala("Não consegui abrir esse ficheiro."));
    return;
  }

  if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".ogg")){
    addCorrupcao("abrirArquivo", 1);
    return mostrarAudio(nome);
  }

  if (lower.endsWith(".mp4") || lower.endsWith(".webm") || lower.endsWith(".mov")){
    addCorrupcao("abrirArquivo", 1);
    return mostrarVideo(nome);
  }

  if (lower.endsWith(".png") || lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".webp") || lower.endsWith(".gif") || lower.endsWith(".bmp")){
    addCorrupcao("abrirArquivo", 1);
    return mostrarImagem(nome);
  }

  if (lower.endsWith(".stl") || lower.endsWith(".obj") || lower.endsWith(".fbx") || lower.endsWith(".gltf") || lower.endsWith(".glb")){
    addCorrupcao("abrirArquivo", 1);
    foliumFala("Isto parece 3D. Para ver aqui dentro, usa um embed (Spline) ou um viewer.");
    return;
  }

  addCorrupcao("abrirArquivo", 1);
  return mostrarImagem(nome);
}

dropdown?.addEventListener("click", (e)=>{
  e.stopPropagation();
  carregarDropdown();
  dropdownDocs.classList.toggle("show");
  dropdownToggle?.setAttribute("aria-expanded", dropdownDocs.classList.contains("show") ? "true" : "false");
});

document.body.addEventListener("click", ()=>{
  dropdownDocs.classList.remove("show");
  dropdownToggle?.setAttribute("aria-expanded","false");
});

/* ---------- Clique no Folium ---------- */
function handleFoliumClick(){
  clicksFolium++;

  clearTimeout(timeoutClicks);
  timeoutClicks = setTimeout(()=>{ clicksFolium = 0; }, resetClicksSegundos * 1000);

  addCorrupcao("cliqueFolium", 1);

  const regras = escolherFrase(nivelAtual, "aposCliques");
  if (Array.isArray(regras)){
    for (const obj of regras){
      if (clicksFolium === obj.minClicks){
        foliumFala(obj.frase);
        return;
      }
    }
  }

  if (!estadoFolium.fraseEspecialUsada && recusasSeguidas > 0){
    foliumFala(escolherFrase(nivelAtual, "fraseEspecial"));
    estadoFolium.fraseEspecialUsada = true;
    guardarEstadoFolium();
    return;
  }

  foliumFala(escolherFrase(nivelAtual, "default"));
}

folium?.addEventListener("click", (e)=>{
  e.stopPropagation();
  handleFoliumClick();
});

folium?.addEventListener("keydown", (e)=>{
  if (e.key === "Enter" || e.key === " "){
    e.preventDefault();
    handleFoliumClick();
  }
});

/* ---------- DICA POR CHANCE PROGRESSIVA ---------- */
function chanceAtualDica(nivel, errosAtuais){
  const n = niveis[nivel];
  if (!n) return 0;

  const base = clamp(n.chanceDicaBase ?? 0.05, 0, 1);
  const inc = clamp(n.chanceDicaIncremento ?? 0.05, 0, 1);
  const max = clamp(n.chanceDicaMax ?? 0.85, 0, 1);

  if (errosAtuais < n.errosParaDica) return 0;

  const extras = Math.max(0, errosAtuais - n.errosParaDica);
  return clamp(base + extras * inc, 0, max);
}

function deveOferecerDicaAgora(){
  if (estadoFolium.dicaDesbloqueada?.[nivelAtual]) return false;
  const chance = chanceAtualDica(nivelAtual, erros);
  if (chance <= 0) return false;
  return Math.random() < chance;
}

/* ---------- BALÃO: MODOS ---------- */
let modoBalao = "dica"; // "dica" | "reset"

function setModoBalao(novoModo){
  modoBalao = novoModo;
  btnFoliumSim.textContent = "Sim";
  btnFoliumNao.textContent = "Não";
}

function pedirDica(){
  setModoBalao("dica");
  foliumFala(escolherFrase(nivelAtual, "dica"), true);
}

/* ---------- PASSWORD ---------- */
senhaForm?.addEventListener("submit", (e)=>{
  e.preventDefault();
  verificarSenha();
});

function verificarSenha(){
  const valor = normUpper(senhaInput.value);
  const n = niveis[nivelAtual];

  if (!n){
    foliumFala("Já não há mais níveis.");
    senhaInput.value = "";
    return;
  }

  // passes especiais 1x por nível
  if (n.palavrasPassesEspeciais && n.palavrasPassesEspeciais[valor]){
    const porNivel = estadoFolium.passesEspeciaisDisparados[nivelAtual] || {};

    if (porNivel[valor]){
      foliumFala(escolherFrase(nivelAtual, "repetiuPasseEspecial") || "Já falei sobre isso…");
      ajustarTom(-1);
      addCorrupcao("passeEspecialRepetido", 1);
    } else {
      foliumFala(n.palavrasPassesEspeciais[valor]);
      porNivel[valor] = true;
      estadoFolium.passesEspeciaisDisparados[nivelAtual] = porNivel;
      guardarEstadoFolium();
      ajustarTom(+1);
      addCorrupcao("passeEspecialNovo", 1);
    }

    senhaInput.value = "";
    return;
  }

  // password correcta
  if (valor === normUpper(n.password)){
    const nivelResolvido = nivelAtual;

    nivelAtual++;
    localStorage.setItem(STORAGE_KEYS.nivelAtual, String(nivelAtual));

    erros = 0;
    recusasSeguidas = 0;
    clicksFolium = 0;

    estadoFolium.temDica = false;
    estadoFolium.fraseEspecialUsada = false;
    resetTomSuave();
    guardarEstadoFolium();

    carregarNivel();
    foliumFala(escolherFrase(nivelResolvido, "avancouNivel"));
  } else {
    erros++;
    foliumFala("Não acho que seja isso.");

    addCorrupcao("erroSenha", 1);

    if (deveOferecerDicaAgora()){
      pedirDica();
    }
  }

  senhaInput.value = "";
}

/* ---------- DICAS / RESET ---------- */
function aceitarDica(){
  const n = niveis[nivelAtual];

  estadoFolium.dicaDesbloqueada[nivelAtual] = true;
  estadoFolium.temDica = false;
  guardarEstadoFolium();

  recusasSeguidas = 0;
  ajustarTom(+1);
  addCorrupcao("aceitarDica", 1);

  foliumFala(escolherFrase(nivelAtual, "aceitarDica") || n?.dica || "…");
}

function recusarDica(){
  erros = 0;
  recusasSeguidas++;
  ajustarTom(-1);
  addCorrupcao("recusarDica", 1);

  estadoFolium.temDica = false;
  guardarEstadoFolium();

  foliumFala(escolherFrase(nivelAtual, "recusarDica") || "Como quiseres.");
}

function confirmarReset(){
  nivelAtual = 1;
  localStorage.setItem(STORAGE_KEYS.nivelAtual, "1");

  erros = 0;
  recusasSeguidas = 0;
  clicksFolium = 0;

  estadoFolium = { ...estadoFoliumDefault };
  guardarEstadoFolium();

  esconderCentro();
  setModoBalao("dica");
  carregarNivel();
  foliumFala("Recomeçámos.");
}

function cancelarReset(){
  foliumFala(escolherFrase(nivelAtual, "cancelar") || "Cancelado.");
  setModoBalao("dica");
}

btnFoliumSim?.addEventListener("click", (e)=>{
  e.stopPropagation();
  if (modoBalao === "reset") confirmarReset();
  else aceitarDica();
});

btnFoliumNao?.addEventListener("click", (e)=>{
  e.stopPropagation();
  if (modoBalao === "reset") cancelarReset();
  else recusarDica();
});

resetNivelBtn?.addEventListener("click", ()=>{
  setModoBalao("reset");
  foliumFala("Tens a certeza que queres voltar ao início?", true);
});

/* ---------- CARREGAR NÍVEL ---------- */
function carregarDropdown(){
  dropdownDocs.innerHTML = "";
  const n = niveis[nivelAtual];
  if (!n || !Array.isArray(n.arquivos)) return;

  n.arquivos.forEach((arq)=>{
    const item = document.createElement("div");
    item.className = "dropdown-item";
    item.setAttribute("role","menuitem");

    const label = document.createElement("span");
    const nomeLabel = arq.tipo ? (arq.nome || arq.url || "embed") : arq.nome;
    label.textContent = `${arq.icone || "📄"} ${nomeLabel}`;
    label.style.flex = "1";
    label.addEventListener("click", ()=>mostrarArquivo(arq));

    const down = document.createElement("span");
    down.textContent = "⬇";
    down.className = "download-btn";
    down.addEventListener("click", (e)=>{
      e.stopPropagation();
      if (!arq.nome) return foliumFala("Isto não é um ficheiro para download.");
      const a = document.createElement("a");
      a.href = arq.nome;
      a.download = arq.nome;
      a.click();
    });

    item.appendChild(label);
    item.appendChild(down);
    dropdownDocs.appendChild(item);
  });
}

function carregarNivel(){
  const n = niveis[nivelAtual];

  document.getElementById("nivel-texto").innerText = n ? `LVL ${nivelAtual}` : "FIM";

  const textoNivel = document.getElementById("texto-nivel");
  if (!n){
    textoNivel.innerHTML = `<h1>Fim.</h1><p>Não há mais níveis disponíveis.</p>`;
    dropdownDocs.innerHTML = "";
    esconderCentro();
    setModoBalao("dica");
    aplicarCorrupcaoVisual();
    return;
  }

  textoNivel.innerHTML = `<h1>${n.titulo}</h1><p>${n.paragrafo}</p>`;

  if (n.imagem) mostrarImagem(n.imagem);
  else esconderCentro();

  carregarDropdown();

  erros = 0;
  recusasSeguidas = 0;
  clicksFolium = 0;

  estadoFolium.temDica = false;
  estadoFolium.fraseEspecialUsada = false;
  guardarEstadoFolium();

  setModoBalao("dica");
  aplicarCorrupcaoVisual();
}

/* ---------- INIT ---------- */
carregarNivel();