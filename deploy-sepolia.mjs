import fs from "fs";
import path from "path";
import solc from "solc";
import { ethers } from "ethers";
import "dotenv/config";

const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";
const privateKey = process.env.PRIVATE_KEY || process.env.SEPOLIA_PRIVATE_KEY;

if (!privateKey) {
  throw new Error("Coloque PRIVATE_KEY (ou SEPOLIA_PRIVATE_KEY) no arquivo .env");
}

const contractPath = path.resolve("contracts/SaberCoin.sol");
const source = fs.readFileSync(contractPath, "utf8");

const input = {
  language: "Solidity",
  sources: {
    "SaberCoin.sol": { content: source },
  },
  settings: {
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode.object"],
      },
    },
  },
};

console.log("Compilando SaberCoin.sol...");
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
  const hasError = output.errors.some((e) => e.severity === "error");
  for (const err of output.errors) {
    console.log(err.formattedMessage);
  }
  if (hasError) {
    throw new Error("Erro de compilação no contrato.");
  }
}

const compiled = output.contracts["SaberCoin.sol"]["SaberCoin"];
const abi = compiled.abi;
const bytecode = "0x" + compiled.evm.bytecode.object;

const provider = new ethers.JsonRpcProvider(rpcUrl);
const wallet = new ethers.Wallet(privateKey, provider);

console.log("Enviando deploy com a conta:", wallet.address);
const factory = new ethers.ContractFactory(abi, bytecode, wallet);
const contract = await factory.deploy();
const deployTx = contract.deploymentTransaction();

console.log("Hash da transação de deploy:", deployTx.hash);
console.log("Aguardando confirmação na Sepolia...");
await contract.waitForDeployment();

const contractAddress = await contract.getAddress();
console.log("Contrato SaberCoin implantado em:", contractAddress);
console.log("Link Etherscan:", `https://sepolia.etherscan.io/address/${contractAddress}`);