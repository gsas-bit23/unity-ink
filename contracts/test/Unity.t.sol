// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {MessageHashUtils} from "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import {UnityStatsNFT} from "../src/UnityStatsNFT.sol";
import {UnityCollection} from "../src/UnityCollection.sol";

contract UnityTest is Test {
    UnityStatsNFT public statsNft;
    UnityCollection public unity;

    address public owner = address(this);
    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");

    uint256 internal signerPk = 0xA11CE;
    address internal signerAddr;

    function setUp() public {
        signerAddr = vm.addr(signerPk);
        statsNft = new UnityStatsNFT(address(0)); // open mint by default
        unity = new UnityCollection(address(statsNft));
    }

    function test_MintStatsOpenAndDecodeTokenURI() public {
        vm.prank(alice);
        uint256 tokenId = statsNft.mintStats("Ryven2o", 8, 7, 116603, 420, 740, 860, 0, "");

        assertEq(tokenId, 1);
        assertEq(statsNft.ownerOf(1), alice);
        assertEq(statsNft.balanceOf(alice), 1);
        assertEq(statsNft.tokenOfOwner(alice), 1);

        UnityStatsNFT.MemberStats memory s = statsNft.getStats(1);
        assertEq(s.xHandle, "Ryven2o");
        assertEq(s.xGlobalRank, 8);
        assertEq(s.xInkRank, 7);
        assertEq(s.xInkScore, 116603);
        assertEq(s.onchainTxCount, 420);
        assertEq(s.onchainScore, 740);
        assertEq(s.unityPowerScore, 860);

        string memory uri = statsNft.tokenURI(1);
        assertTrue(_startsWith(uri, "data:application/json;base64,"));
    }

    function test_MintStatsRevertsSecondMintSameWallet() public {
        vm.startPrank(alice);
        statsNft.mintStats("Ryven2o", 8, 7, 116603, 100, 500, 700, 0, "");
        vm.expectRevert(UnityStatsNFT.AlreadyMinted.selector);
        statsNft.mintStats("Ryven2o", 8, 7, 116603, 100, 500, 700, 0, "");
        vm.stopPrank();
    }

    function test_MintStatsRejectsInvalidHandle() public {
        vm.prank(alice);
        vm.expectRevert(UnityStatsNFT.InvalidHandle.selector);
        statsNft.mintStats("<script>", 1, 1, 100, 10, 10, 10, 0, "");
    }

    function test_UpdateStatsRefreshesOnchainData() public {
        vm.startPrank(alice);
        statsNft.mintStats("Ryven2o", 8, 7, 116603, 100, 500, 700, 0, "");
        statsNft.updateStats("Ryven2o", 5, 4, 150000, 250, 680, 880, 0, "");
        vm.stopPrank();

        UnityStatsNFT.MemberStats memory s = statsNft.getStats(1);
        assertEq(s.xGlobalRank, 5);
        assertEq(s.onchainTxCount, 250);
        assertEq(s.unityPowerScore, 880);
    }

    function test_AttestationSignatureVerification() public {
        statsNft.setAttestationSigner(signerAddr);

        uint256 deadline = 10_000;
        vm.warp(5_000);
        bytes memory sig = _signAttestation(alice, "OttoSuwen", 3, 3, 217508, 900, 820, 910, 0, deadline);

        vm.prank(alice);
        uint256 id = statsNft.mintStats("OttoSuwen", 3, 3, 217508, 900, 820, 910, deadline, sig);
        assertEq(id, 1);

        // Replay of nonce 0 signature on update reverts
        vm.prank(alice);
        vm.expectRevert(UnityStatsNFT.InvalidSignature.selector);
        statsNft.updateStats("OttoSuwen", 3, 3, 217508, 900, 820, 910, deadline, sig);

        // Tampered score with valid nonce 1 signature reverts
        bytes memory updateSig = _signAttestation(alice, "OttoSuwen", 1, 1, 999999, 900, 820, 999, 1, deadline);
        vm.prank(alice);
        vm.expectRevert(UnityStatsNFT.InvalidSignature.selector);
        statsNft.updateStats("OttoSuwen", 1, 1, 999999, 900, 820, 998, deadline, updateSig);

        // Expired deadline reverts
        vm.warp(10_001);
        vm.prank(alice);
        vm.expectRevert(UnityStatsNFT.SignatureExpired.selector);
        statsNft.updateStats("OttoSuwen", 1, 1, 999999, 900, 820, 999, deadline, updateSig);
    }

    function test_UnityMintRevertsWithoutStatsNFT() public {
        vm.prank(bob);
        vm.expectRevert(UnityCollection.StatsNFTRequired.selector);
        unity.mint();
    }

    function test_UnityMintSucceedsWithStatsNFTAndRevertsSecondMint() public {
        vm.startPrank(alice);
        statsNft.mintStats("ANITAONINKCTO", 2, 1, 227883, 500, 780, 920, 0, "");
        uint256 unityId = unity.mint();
        assertEq(unityId, 1);
        assertEq(unity.ownerOf(1), alice);
        assertEq(unity.totalMinted(), 1);
        assertEq(unity.tokenTier(1), "Genesis");

        string memory uri = unity.tokenURI(1);
        assertTrue(_startsWith(uri, "data:application/json;base64,"));

        vm.expectRevert(UnityCollection.AlreadyMinted.selector);
        unity.mint();
        vm.stopPrank();
    }

    function test_UnityMintPriceAndWithdraw() public {
        unity.setMintPrice(0.01 ether);

        vm.deal(alice, 1 ether);
        vm.startPrank(alice);
        statsNft.mintStats("RektInk", 4, 2, 206729, 300, 650, 840, 0, "");

        vm.expectRevert(UnityCollection.InsufficientPayment.selector);
        unity.mint{value: 0.005 ether}();

        unity.mint{value: 0.01 ether}();
        vm.stopPrank();

        assertEq(address(unity).balance, 0.01 ether);

        uint256 beforeBal = address(this).balance;
        unity.withdraw();
        assertEq(address(this).balance, beforeBal + 0.01 ether);
    }

    function test_UnityMintClosedAndBaseURIOverride() public {
        vm.prank(alice);
        statsNft.mintStats("InkDailyTK", 9, 9, 115754, 150, 500, 710, 0, "");

        unity.setMintOpen(false);
        vm.prank(alice);
        vm.expectRevert(UnityCollection.MintClosed.selector);
        unity.mint();

        unity.setMintOpen(true);
        vm.prank(alice);
        unity.mint();

        unity.setBaseURI("https://unity.ink/meta/");
        assertEq(unity.tokenURI(1), "https://unity.ink/meta/1.json");
    }

    function test_UnityEnforces1111MaxSupply() public {
        for (uint256 i = 1; i <= 1111; i++) {
            address member = address(uint160(0x10000 + i));
            vm.startPrank(member);
            statsNft.mintStats("member", uint32(i), uint32(i), 1000, 10, 100, 200, 0, "");
            uint256 tid = unity.mint();
            assertEq(tid, i);
            vm.stopPrank();
        }
        assertEq(unity.totalMinted(), 1111);

        address extra = address(uint160(0x99999));
        vm.startPrank(extra);
        statsNft.mintStats("extra", 1112, 1112, 500, 5, 50, 100, 0, "");
        vm.expectRevert(UnityCollection.MaxSupplyReached.selector);
        unity.mint();
        vm.stopPrank();
    }

    function _signAttestation(
        address minter,
        string memory xHandle,
        uint32 xGlobalRank,
        uint32 xInkRank,
        uint64 xInkScore,
        uint64 onchainTxCount,
        uint32 onchainScore,
        uint32 unityPowerScore,
        uint256 nonce,
        uint256 deadline
    ) internal view returns (bytes memory) {
        bytes32 digest = keccak256(
            abi.encode(
                block.chainid,
                address(statsNft),
                minter,
                xHandle,
                xGlobalRank,
                xInkRank,
                xInkScore,
                onchainTxCount,
                onchainScore,
                unityPowerScore,
                nonce,
                deadline
            )
        );
        bytes32 ethSigned = MessageHashUtils.toEthSignedMessageHash(digest);
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(signerPk, ethSigned);
        return abi.encodePacked(r, s, v);
    }

    function _startsWith(string memory full, string memory prefix) internal pure returns (bool) {
        bytes memory f = bytes(full);
        bytes memory p = bytes(prefix);
        if (f.length < p.length) return false;
        for (uint256 i = 0; i < p.length; i++) {
            if (f[i] != p[i]) return false;
        }
        return true;
    }

    receive() external payable {}
}
