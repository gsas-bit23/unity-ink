// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console} from "forge-std/Script.sol";
import {UnityStatsNFT} from "../src/UnityStatsNFT.sol";
import {UnityCollection} from "../src/UnityCollection.sol";

/// @notice Deploy UnityStatsNFT and UnityCollection to Ink Mainnet (57073) or Ink Sepolia (763373).
/// Usage:
///   forge script script/Deploy.s.sol:DeployUnity --rpc-url ink --broadcast --verify
contract DeployUnity is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address attestationSigner = vm.envOr("ATTESTATION_SIGNER_ADDRESS", address(0));

        vm.startBroadcast(deployerKey);

        UnityStatsNFT statsNft = new UnityStatsNFT(attestationSigner);
        UnityCollection unity = new UnityCollection(address(statsNft));

        vm.stopBroadcast();

        console.log("UnityStatsNFT deployed at:", address(statsNft));
        console.log("UnityCollection deployed at:", address(unity));
        console.log("Attestation signer:", attestationSigner);
    }
}
