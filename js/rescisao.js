const inputSalario = document.getElementById("salario");

if (inputSalario) {
  inputSalario.addEventListener("input", function (e) {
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

function lerMoeda(texto) {
  if (!texto) return 0;
  return parseFloat(texto.replace(/\./g, "").replace(",", ".")) || 0;
}

const formRescisao = document.getElementById("form-rescisao");
if (formRescisao) {
  formRescisao.addEventListener("submit", function (e) {
    e.preventDefault();

    const salarioBruto = lerMoeda(document.getElementById("salario").value);
    const motivo = document.getElementById("motivo").value;
    const mesesTrabAno =
      parseInt(document.getElementById("meses-trab").value, 10) || 0;
    const diasSaldo =
      parseInt(document.getElementById("dias-saldo").value, 10) || 0;
    const anosEmpresa =
      parseInt(document.getElementById("anos-empresa").value, 10) || 1;

    if (salarioBruto <= 0) {
      alert("Por favor, informe um salário bruto válido.");
      return;
    }

    // 1. Saldo de Salário
    const saldoSalario = (salarioBruto / 30) * diasSaldo;

    // 2. Aviso Prévio (30 dias + 3 dias por ano trabalhado, máx 90 dias)
    const avisoBase = Math.min(90, 30 + anosEmpresa * 3);
    let diasAviso = 0;
    if (motivo === "sem-justa-causa") {
      diasAviso = avisoBase;
    } else if (motivo === "acordo") {
      diasAviso = avisoBase / 2;
    }
    const valorAviso = (salarioBruto / 30) * diasAviso;

    // 3. 13º Salário Proporcional
    let decimoProporcional = (salarioBruto / 12) * mesesTrabAno;
    if (motivo === "justa-causa") decimoProporcional = 0;

    // 4. Férias Proporcionais + 1/3
    let feriasProp = (salarioBruto / 12) * mesesTrabAno;
    feriasProp += feriasProp / 3;
    if (motivo === "justa-causa") feriasProp = 0;

    // 5. Multa do FGTS (estimativa pedagógica: 8% ao mês + 40% ou 20%)
    let percentualMulta = 0;
    if (motivo === "sem-justa-causa") percentualMulta = 0.4;
    if (motivo === "acordo") percentualMulta = 0.2;

    const mesesTotaisEstimados = anosEmpresa * 12 + mesesTrabAno;
    const fgtsAcumulado =
      salarioBruto * 0.08 * Math.max(1, mesesTotaisEstimados);
    const multaFgts = fgtsAcumulado * percentualMulta;

    const totalRescisao =
      saldoSalario + valorAviso + decimoProporcional + feriasProp + multaFgts;

    const formatarMoeda = (valor) =>
      valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    document.getElementById("res-saldo").textContent =
      formatarMoeda(saldoSalario);
    document.getElementById("res-aviso").textContent =
      formatarMoeda(valorAviso);
    document.getElementById("res-decimo").textContent =
      formatarMoeda(decimoProporcional);
    document.getElementById("res-ferias").textContent =
      formatarMoeda(feriasProp);
    document.getElementById("res-multa").textContent = formatarMoeda(multaFgts);
    document.getElementById("res-total").textContent =
      formatarMoeda(totalRescisao);

    const cardResultado = document.getElementById("card-resultado");
    cardResultado.classList.remove("hidden");
    cardResultado.scrollIntoView({ behavior: "smooth", block: "nearest" });

    // Salva no Histórico Local
    if (typeof salvarNoHistorico === "function") {
      salvarNoHistorico(
        "Rescisão CLT",
        `Total: ${formatarMoeda(totalRescisao)}`,
      );
    }
  });
}

function copiarResumo() {
  const totalEl = document.getElementById("res-total");
  const btn = document.getElementById("btn-copiar");
  if (!totalEl || !btn) return;

  const total = totalEl.textContent;
  const texto = `📋 *Simulação de Rescisão CLT (ContaCerta - FM WebDev)*\n✅ *Total Estimado: ${total}*`;
  const original = btn.textContent;

  const feedbackCopiado = () => {
    btn.textContent = "Copiado! ✓";
    setTimeout(() => {
      btn.textContent = original;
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
  const form = document.getElementById("form-rescisao");
  const cardResultado = document.getElementById("card-resultado");
  if (form) form.reset();
  if (cardResultado) cardResultado.classList.add("hidden");
}
