// Máscaras de moeda brasileira para Salário Bruto e Outros Descontos
function aplicarMascaraMoeda(idInput) {
  const input = document.getElementById(idInput);
  if (!input) return;

  input.addEventListener("input", function (e) {
    let valor = e.target.value.replace(/\D/g, "");
    if (valor === "") {
      e.target.value = "";
      return;
    }
    valor = (parseInt(valor, 10) / 100).toFixed(2);
    valor = valor.replace(".", ",");
    valor = valor.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    e.target.value = valor;
  });
}

aplicarMascaraMoeda("salario");
aplicarMascaraMoeda("outros-descontos");

function lerMoeda(texto) {
  if (!texto) return 0;
  return parseFloat(texto.replace(/\./g, "").replace(",", ".")) || 0;
}

// Cálculo progressivo estimado do INSS
function calcularINSS(salario) {
  if (salario <= 0) return 0;
  let inss = 0;
  const faixas = [
    { limite: 1518.0, aliquota: 0.075 },
    { limite: 2793.88, aliquota: 0.09 },
    { limite: 4190.83, aliquota: 0.12 },
    { limite: 8157.41, aliquota: 0.14 },
  ];

  let faixaAnterior = 0;
  for (let i = 0; i < faixas.length; i++) {
    if (salario > faixaAnterior) {
      const baseFaixa = Math.min(salario, faixas[i].limite) - faixaAnterior;
      inss += baseFaixa * faixas[i].aliquota;
      faixaAnterior = faixas[i].limite;
    } else {
      break;
    }
  }
  return inss;
}

// Cálculo estimado do IRRF
function calcularIRRF(salarioBruto, inss, dependentes) {
  if (salarioBruto <= 0) return 0;
  const deducaoPorDependente = 189.59;
  const deducoesLegais = inss + dependentes * deducaoPorDependente;
  const descontoSimplificado = 607.2;

  const deducaoAplicada = Math.max(deducoesLegais, descontoSimplificado);
  const baseCalculo = salarioBruto - deducaoAplicada;

  if (baseCalculo <= 2428.8) return 0;
  if (baseCalculo <= 2826.65) return baseCalculo * 0.075 - 182.16;
  if (baseCalculo <= 3751.05) return baseCalculo * 0.15 - 394.16;
  if (baseCalculo <= 4664.68) return baseCalculo * 0.225 - 675.49;
  return baseCalculo * 0.275 - 908.73;
}

const formSalario = document.getElementById("form-salario-liquido");
if (formSalario) {
  formSalario.addEventListener("submit", function (e) {
    e.preventDefault();

    const salarioBruto = lerMoeda(document.getElementById("salario").value);
    const dependentes =
      parseInt(document.getElementById("dependentes").value, 10) || 0;
    const outrosDescontos = lerMoeda(
      document.getElementById("outros-descontos").value,
    );

    if (salarioBruto <= 0) {
      alert("Por favor, informe um salário bruto válido.");
      return;
    }

    const descontoINSS = calcularINSS(salarioBruto);
    const descontoIRRF = Math.max(
      0,
      calcularIRRF(salarioBruto, descontoINSS, dependentes),
    );
    const totalDescontos = descontoINSS + descontoIRRF + outrosDescontos;
    const salarioLiquido = Math.max(0, salarioBruto - totalDescontos);

    const formatarMoeda = (valor) => {
      return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
    };

    document.getElementById("res-bruto").textContent =
      formatarMoeda(salarioBruto);
    document.getElementById("res-inss").textContent =
      `- ${formatarMoeda(descontoINSS)}`;
    document.getElementById("res-irrf").textContent =
      `- ${formatarMoeda(descontoIRRF)}`;
    document.getElementById("res-outros").textContent =
      `- ${formatarMoeda(outrosDescontos)}`;
    document.getElementById("res-liquido").textContent =
      formatarMoeda(salarioLiquido);

    const cardResultado = document.getElementById("card-resultado");
    cardResultado.classList.remove("hidden");
    cardResultado.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // Salva no histórico local
    if (typeof salvarNoHistorico === "function") {
      salvarNoHistorico(
        "Salário Líquido",
        `Líquido: ${formatarMoeda(salarioLiquido)}`,
      );
    }
  });
}

function copiarResumo() {
  const brutoEl = document.getElementById("res-bruto");
  const liquidoEl = document.getElementById("res-liquido");
  const btn = document.getElementById("btn-copiar");
  if (!brutoEl || !liquidoEl || !btn) return;

  const bruto = brutoEl.textContent;
  const liquido = liquidoEl.textContent;
  const texto = `💰 *Salário Líquido (ContaCerta - FM WebDev)*\n• Bruto: ${bruto}\n✅ *Líquido: ${liquido}*`;
  const textoOriginal = btn.textContent;

  const feedbackCopiado = () => {
    btn.textContent = "Copiado! ✓";
    setTimeout(() => {
      btn.textContent = textoOriginal;
    }, 2000);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(texto)
      .then(feedbackCopiado)
      .catch(() => {
        alert("Não foi possível copiar automaticamente.");
      });
  } else {
    alert("Cópia automática não suportada neste navegador.");
  }
}

function limparFormulario() {
  const form = document.getElementById("form-salario-liquido");
  const cardResultado = document.getElementById("card-resultado");
  if (form) form.reset();
  if (cardResultado) cardResultado.classList.add("hidden");
}
