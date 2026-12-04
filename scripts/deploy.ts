import { network } from "hardhat";

async function main() {
  const connection = await network.connect("sepolia");
  const { viem } = connection;

  const [deployer] = await viem.getWalletClients();
  console.log("Deploying com a conta:", deployer.account.address);

  const contract = await viem.deployContract("SaberCoin");
  console.log("Contrato SaberCoin implantado em:", contract.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});