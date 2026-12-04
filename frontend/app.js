// Frontend da SaberCoin usando ethers.js v6
// 1. A MetaMask injeta o objeto window.ethereum na página.
// 2. O ethers usa esse objeto para ler dados e pedir assinatura de transações.

let contrato;
let conta;

function mostrar(texto, tipo) {
  const el = document.getElementById("mensagem");
  el.className = tipo;
  el.innerHTML = texto;
}

function formatar(valor) {
  return Number(ethers.formatUnits(valor, 18)).toLocaleString("pt-BR") + " SBR";
}

// Conecta a MetaMask e cria o objeto do contrato
async function conectar() {
  if (!window.ethereum) {
    mostrar("MetaMask não encontrada. Instale a extensão e abra a página pelo Live Server.", "erro");
    return;
  }
  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });

    // Troca para a rede Sepolia, se estiver em outra
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID }],
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    conta = await signer.getAddress();
    contrato = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

    document.getElementById("btnConectar").textContent = "Conectado";
    mostrar("Carteira conectada.", "ok");
    await atualizar();
  } catch (e) {
    mostrar("Erro ao conectar: " + (e.shortMessage || e.message), "erro");
  }
}

// Lê saldo e supply do contrato e mostra na tela
async function atualizar() {
  const saldo = await contrato.balanceOf(conta);
  const supply = await contrato.totalSupply();
  const dono = await contrato.dono();

  document.getElementById("conta").textContent = conta;
  document.getElementById("saldo").textContent = formatar(saldo);
  document.getElementById("supply").textContent = formatar(supply);

  // Mostra o cartão de mint só para o dono
  const ehDono = dono.toLowerCase() === conta.toLowerCase();
  document.getElementById("cardMint").classList.toggle("oculto", !ehDono);
}

// Envia uma transação e espera a confirmação
async function enviar(botao, funcaoTx) {
  if (!contrato) return mostrar("Conecte a MetaMask primeiro.", "erro");
  botao.disabled = true;
  try {
    mostrar("Confirme na MetaMask...", "espera");
    const tx = await funcaoTx();
    mostrar("Aguardando confirmação da rede...", "espera");
    const recibo = await tx.wait();
    const link = "https://sepolia.etherscan.io/tx/" + tx.hash;
    mostrar(`Transação confirmada! Gas usado: ${recibo.gasUsed}. <a href="${link}" target="_blank">Ver no Etherscan</a>`, "ok");
    await atualizar();
  } catch (e) {
    mostrar("Erro: " + (e.reason || e.shortMessage || e.message), "erro");
  } finally {
    botao.disabled = false;
  }
}

document.getElementById("btnConectar").onclick = conectar;

document.getElementById("btnTransferir").onclick = () => {
  const destino = document.getElementById("destino").value.trim();
  const qtd = document.getElementById("qtdTransfer").value;
  if (!ethers.isAddress(destino)) return mostrar("Endereço inválido.", "erro");
  if (!(Number(qtd) > 0)) return mostrar("Informe uma quantidade maior que zero.", "erro");
  enviar(document.getElementById("btnTransferir"), () => contrato.transfer(destino, ethers.parseUnits(qtd, 18)));
};

document.getElementById("btnBurn").onclick = () => {
  const qtd = document.getElementById("qtdBurn").value;
  if (!(Number(qtd) > 0)) return mostrar("Informe uma quantidade maior que zero.", "erro");
  enviar(document.getElementById("btnBurn"), () => contrato.burn(ethers.parseUnits(qtd, 18)));
};

document.getElementById("btnMint").onclick = () => {
  const destino = document.getElementById("destinoMint").value.trim();
  const qtd = document.getElementById("qtdMint").value;
  if (!ethers.isAddress(destino)) return mostrar("Endereço inválido.", "erro");
  if (!(Number(qtd) > 0)) return mostrar("Informe uma quantidade maior que zero.", "erro");
  enviar(document.getElementById("btnMint"), () => contrato.mint(destino, ethers.parseUnits(qtd, 18)));
};

// Recarrega a página se trocar de conta ou de rede na MetaMask
if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => location.reload());
  window.ethereum.on("chainChanged", () => location.reload());
}
