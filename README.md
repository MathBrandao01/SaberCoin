# SaberCoin (SBR)

Token ERC-20 de pontos para alunos. O dono do contrato dá SBR aos alunos que participam das aulas, e os alunos queimam SBR ao trocar por prêmios.

Prova Prática 2: Blockchain, Smart Contracts e Web3
Autor: Matheus Brandão Rêgo e Juan Carlos Silva Marques

- Rede: Ethereum Sepolia
- Contrato: 0xb78CC36Ba2885CF78794E18fbC7B974f983A764F
- Etherscan: https://sepolia.etherscan.io/address/0xb78CC36Ba2885CF78794E18fbC7B974f983A764F
- Hash do deploy: 0xf34578766c60fdd0892dbf3d88c961ba41615b0ee0e8f208039b8c55b02e7ca2

## Estrutura

    projeto-token/
    ├── contracts/SaberCoin.sol   smart contract
    ├── frontend/                 página web (HTML + JS + ethers.js)
    ├── README.md
    └── relatorio.pdf

## Funcionalidades

- ERC-20: name, symbol, decimals, totalSupply, balanceOf, transfer, approve, transferFrom, allowance
- Extra 1, Mint: o dono cria tokens novos
- Extra 2, Burn: qualquer pessoa queima os próprios tokens

## Como fazer o deploy (Remix)

1. Abra https://remix.ethereum.org e cole contracts/SaberCoin.sol.
2. Compile com a versão 0.8.28.
3. Em Deploy & Run, escolha "Injected Provider - MetaMask" (com a MetaMask na Sepolia) e clique em Deploy.
4. Copie o endereço do contrato para frontend/config.js.

## Como abrir o frontend

Abra frontend/index.html com a extensão Live Server do VS Code. A MetaMask não funciona com o arquivo aberto direto (file://).

## Referências

- ERC-20: https://eips.ethereum.org/EIPS/eip-20
- Solidity: https://docs.soliditylang.org
- ethers.js v6: https://docs.ethers.org/v6/
- Remix: https://remix-ide.readthedocs.io/en/latest/run.html
