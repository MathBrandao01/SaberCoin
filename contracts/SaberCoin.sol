// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// SaberCoin (SBR): token ERC-20 de pontos para alunos.
// Alunos ganham SBR por participação nas aulas e trocam por prêmios.
//
// Funcionalidades extras: Mint (criar tokens) e Burn (queimar tokens).

contract SaberCoin {
    // Dados do token
    string public constant name = "SaberCoin";
    string public constant symbol = "SBR";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;

    // Dono do contrato (quem fez o deploy). Só ele pode criar tokens novos.
    address public dono;

    // Saldo de cada endereço
    mapping(address => uint256) public balanceOf;

    // Quanto um endereço autorizou outro a gastar em seu nome (padrão ERC-20)
    mapping(address => mapping(address => uint256)) public allowance;

    // Eventos do padrão ERC-20 (aparecem no Etherscan e na MetaMask)
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    // Só o dono pode chamar funções com este modificador
    modifier apenasDono() {
        require(msg.sender == dono, "Apenas o dono pode fazer isso");
        _;
    }

    // Roda uma vez, no deploy: define o dono e cria 100.000 SBR para ele
    constructor() {
        dono = msg.sender;
        uint256 supplyInicial = 100_000 * 10 ** decimals;
        totalSupply = supplyInicial;
        balanceOf[msg.sender] = supplyInicial;
        emit Transfer(address(0), msg.sender, supplyInicial);
    }

    // Transfere tokens de quem chama para outro endereço
    function transfer(address para, uint256 valor) public returns (bool) {
        _transferir(msg.sender, para, valor);
        return true;
    }

    // Autoriza outro endereço a gastar tokens em seu nome
    function approve(address gastador, uint256 valor) public returns (bool) {
        require(gastador != address(0), "Endereco invalido");
        allowance[msg.sender][gastador] = valor;
        emit Approval(msg.sender, gastador, valor);
        return true;
    }

    // Transfere tokens de outra pessoa, se ela tiver autorizado antes (approve)
    function transferFrom(address de, address para, uint256 valor) public returns (bool) {
        require(allowance[de][msg.sender] >= valor, "Autorizacao insuficiente");
        allowance[de][msg.sender] -= valor;
        _transferir(de, para, valor);
        return true;
    }

    // EXTRA 1 - MINT: o dono cria tokens novos (ex.: dar pontos a um aluno)
    function mint(address para, uint256 valor) public apenasDono {
        require(para != address(0), "Endereco invalido");
        require(valor > 0, "Valor deve ser maior que zero");
        totalSupply += valor;
        balanceOf[para] += valor;
        emit Transfer(address(0), para, valor);
    }

    // EXTRA 2 - BURN: qualquer um queima os próprios tokens (ex.: ao trocar por um prêmio)
    function burn(uint256 valor) public {
        require(valor > 0, "Valor deve ser maior que zero");
        require(balanceOf[msg.sender] >= valor, "Saldo insuficiente");
        balanceOf[msg.sender] -= valor;
        totalSupply -= valor;
        emit Transfer(msg.sender, address(0), valor);
    }

    // Lógica comum de transferência
    function _transferir(address de, address para, uint256 valor) internal {
        require(para != address(0), "Endereco invalido");
        require(balanceOf[de] >= valor, "Saldo insuficiente");
        balanceOf[de] -= valor;
        balanceOf[para] += valor;
        emit Transfer(de, para, valor);
    }
}
