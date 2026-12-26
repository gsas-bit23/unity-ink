// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {MessageHashUtils} from "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/// @title UnityStatsNFT
/// @notice Onchain Inkchain + X Ink community stats card NFT. Holding this NFT gates access to the 1,111-supply Unity collection.
contract UnityStatsNFT is ERC721, Ownable {
    using Strings for uint256;
    using Strings for uint64;
    using Strings for uint32;

    struct MemberStats {
        string xHandle;
        uint32 xGlobalRank;
        uint32 xInkRank;
        uint64 xInkScore;
        uint64 onchainTxCount;
        uint32 onchainScore;
        uint32 unityPowerScore;
        uint64 updatedAt;
    }

    uint256 public totalMinted;
    address public attestationSigner;

    mapping(address => uint256) public tokenOfOwner;
    mapping(address => bool) public hasMinted;
    mapping(address => uint256) public nonces;
    mapping(uint256 => MemberStats) private _statsByToken;

    event StatsMinted(address indexed member, uint256 indexed tokenId, string xHandle, uint32 unityPowerScore);
    event StatsUpdated(address indexed member, uint256 indexed tokenId, string xHandle, uint32 unityPowerScore);
    event AttestationSignerUpdated(address indexed newSigner);

    error AlreadyMinted();
    error NoStatsTokenOwned();
    error InvalidHandle();
    error SignatureExpired();
    error InvalidSignature();
    error TokenDoesNotExist();

    constructor(address initialSigner) ERC721("Ink Unity Stats", "INKSTATS") Ownable(msg.sender) {
        attestationSigner = initialSigner;
    }

    function setAttestationSigner(address newSigner) external onlyOwner {
        attestationSigner = newSigner;
        emit AttestationSignerUpdated(newSigner);
    }

    function mintStats(
        string calldata xHandle,
        uint32 xGlobalRank,
        uint32 xInkRank,
        uint64 xInkScore,
        uint64 onchainTxCount,
        uint32 onchainScore,
        uint32 unityPowerScore,
        uint256 deadline,
        bytes calldata signature
    ) external returns (uint256 tokenId) {
        if (hasMinted[msg.sender]) revert AlreadyMinted();
        _validateHandle(xHandle);
        _verifyAttestation(
            msg.sender,
            xHandle,
            xGlobalRank,
            xInkRank,
            xInkScore,
            onchainTxCount,
            onchainScore,
            unityPowerScore,
            deadline,
            signature
        );

        tokenId = ++totalMinted;
        hasMinted[msg.sender] = true;
        tokenOfOwner[msg.sender] = tokenId;

        _statsByToken[tokenId] = MemberStats({
            xHandle: xHandle,
            xGlobalRank: xGlobalRank,
            xInkRank: xInkRank,
            xInkScore: xInkScore,
            onchainTxCount: onchainTxCount,
            onchainScore: onchainScore,
            unityPowerScore: unityPowerScore,
            updatedAt: uint64(block.timestamp)
        });

        _safeMint(msg.sender, tokenId);
        emit StatsMinted(msg.sender, tokenId, xHandle, unityPowerScore);
    }

    function updateStats(
        string calldata xHandle,
        uint32 xGlobalRank,
        uint32 xInkRank,
        uint64 xInkScore,
        uint64 onchainTxCount,
        uint32 onchainScore,
        uint32 unityPowerScore,
        uint256 deadline,
        bytes calldata signature
    ) external {
        uint256 tokenId = tokenOfOwner[msg.sender];
        if (tokenId == 0 || _ownerOf(tokenId) != msg.sender) revert NoStatsTokenOwned();
        _validateHandle(xHandle);
        _verifyAttestation(
            msg.sender,
            xHandle,
            xGlobalRank,
            xInkRank,
            xInkScore,
            onchainTxCount,
            onchainScore,
            unityPowerScore,
            deadline,
            signature
        );

        _statsByToken[tokenId] = MemberStats({
            xHandle: xHandle,
            xGlobalRank: xGlobalRank,
            xInkRank: xInkRank,
            xInkScore: xInkScore,
            onchainTxCount: onchainTxCount,
            onchainScore: onchainScore,
            unityPowerScore: unityPowerScore,
            updatedAt: uint64(block.timestamp)
        });

        emit StatsUpdated(msg.sender, tokenId, xHandle, unityPowerScore);
    }

    function getStats(uint256 tokenId) external view returns (MemberStats memory) {
        if (_ownerOf(tokenId) == address(0)) revert TokenDoesNotExist();
        return _statsByToken[tokenId];
    }

    function getStatsByOwner(address owner) external view returns (uint256 tokenId, MemberStats memory stats) {
        tokenId = tokenOfOwner[owner];
        if (tokenId != 0 && _ownerOf(tokenId) == owner) {
            stats = _statsByToken[tokenId];
        }
    }

    function tierOf(uint32 unityPowerScore) public pure returns (string memory) {
        if (unityPowerScore >= 850) return "Genesis";
        if (unityPowerScore >= 650) return "Architect";
        if (unityPowerScore >= 400) return "Builder";
        if (unityPowerScore >= 180) return "Voyager";
        return "Explorer";
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (_ownerOf(tokenId) == address(0)) revert TokenDoesNotExist();
        MemberStats memory s = _statsByToken[tokenId];
        string memory tier = tierOf(s.unityPowerScore);
        string memory svg = _buildSvg(tokenId, s, tier);

        string memory rankGlobalStr = s.xGlobalRank > 0 ? string.concat("#", uint256(s.xGlobalRank).toString()) : "Unranked";
        string memory rankInkStr = s.xInkRank > 0 ? string.concat("#", uint256(s.xInkRank).toString()) : "Unranked";

        string memory json = string.concat(
            '{"name":"Ink Unity Stats #',
            tokenId.toString(),
            ' (@',
            s.xHandle,
            ')","description":"Onchain Inkchain + X Ink community stats card. Grants mint access to the 1,111-supply Unity collection on Ink Mainnet.","image":"data:image/svg+xml;base64,',
            Base64.encode(bytes(svg)),
            '","attributes":[',
            '{"trait_type":"X Handle","value":"@', s.xHandle, '"},',
            '{"trait_type":"Unity Tier","value":"', tier, '"},',
            '{"trait_type":"Unity Power Score","display_type":"number","value":', uint256(s.unityPowerScore).toString(), '},',
            '{"trait_type":"X Global Rank","value":"', rankGlobalStr, '"},',
            '{"trait_type":"X Ink Rank","value":"', rankInkStr, '"},',
            '{"trait_type":"X Ink Score","display_type":"number","value":', uint256(s.xInkScore).toString(), '},',
            '{"trait_type":"Onchain Transactions","display_type":"number","value":', uint256(s.onchainTxCount).toString(), '},',
            '{"trait_type":"Onchain Score","display_type":"number","value":', uint256(s.onchainScore).toString(), '}',
            ']}'
        );

        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function _buildSvg(uint256 tokenId, MemberStats memory s, string memory tier) internal pure returns (string memory) {
        string memory rankGlobal = s.xGlobalRank > 0 ? string.concat("#", uint256(s.xGlobalRank).toString()) : "UNRANKED";
        string memory rankInk = s.xInkRank > 0 ? string.concat("#", uint256(s.xInkRank).toString()) : "UNRANKED";

        string memory header = string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760" style="color-scheme:only dark;background-color:#0B0914"><style>:root,svg{color-scheme:only dark}</style>',
            '<defs>',
            '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">',
            '<stop offset="0%" stop-color="#0B0914"/><stop offset="55%" stop-color="#140D29"/><stop offset="100%" stop-color="#08070E"/>',
            '</linearGradient>',
            '<linearGradient id="boxBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#191134"/><stop offset="100%" stop-color="#130D28"/></linearGradient>',
            '<linearGradient id="ink" x1="0%" y1="0%" x2="100%" y2="0%">',
            '<stop offset="0%" stop-color="#7132F5"/><stop offset="100%" stop-color="#9B6BFF"/>',
            '</linearGradient>',
            '</defs>',
            '<rect width="600" height="760" rx="28" fill="#0E0A1C"/><rect width="600" height="760" rx="28" fill="url(#bg)"/>',
            '<rect x="16" y="16" width="568" height="728" rx="22" fill="none" stroke="#7132F5" stroke-opacity="0.45" stroke-width="1.5"/>',
            '<circle cx="510" cy="110" r="140" fill="#7132F5" fill-opacity="0.14"/>',
            '<circle cx="90" cy="650" r="120" fill="#9B6BFF" fill-opacity="0.09"/>'
        );

        string memory identity = string.concat(
            '<text x="44" y="68" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="14" letter-spacing="3">INK MAINNET // UNITY PASS</text>',
            '<text x="556" y="68" text-anchor="end" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="14">#', tokenId.toString(), '</text>',
            '<text x="44" y="128" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="36" font-weight="800">@', s.xHandle, '</text>',
            '<rect x="44" y="148" width="150" height="32" rx="16" fill="url(#ink)"/>',
            '<text x="119" y="169" text-anchor="middle" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="14" font-weight="700" letter-spacing="1">', tier, '</text>',
            '<rect x="44" y="210" width="512" height="128" rx="18" fill="url(#boxBg)" stroke="#2F2357"/>',
            '<text x="68" y="246" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" letter-spacing="2">UNITY POWER SCORE</text>',
            '<text x="68" y="308" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="56" font-weight="800">', uint256(s.unityPowerScore).toString(), '</text>',
            '<text x="532" y="304" text-anchor="end" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="15">/ 1000</text>'
        );

        string memory statsGrid = string.concat(
            '<rect x="44" y="362" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
            '<text x="64" y="394" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X GLOBAL RANK</text>',
            '<text x="64" y="446" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="32" font-weight="700">', rankGlobal, '</text>',
            '<rect x="310" y="362" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
            '<text x="330" y="394" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X INK-ONLY RANK</text>',
            '<text x="330" y="446" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="32" font-weight="700">', rankInk, '</text>',
            '<rect x="44" y="496" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
            '<text x="64" y="528" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">X INK SCORE</text>',
            '<text x="64" y="580" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="700">', uint256(s.xInkScore).toString(), '</text>',
            '<rect x="310" y="496" width="246" height="114" rx="16" fill="url(#boxBg)" stroke="#2F2357"/>',
            '<text x="330" y="528" fill="#B7A6E8" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" letter-spacing="1.5">ONCHAIN TXS / SCORE</text>',
            '<text x="330" y="580" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="700">', uint256(s.onchainTxCount).toString(), ' / ', uint256(s.onchainScore).toString(), '</text>'
        );

        string memory footer = string.concat(
            '<line x1="44" y1="654" x2="556" y2="654" stroke="#7132F5" stroke-opacity="0.3"/>',
            '<text x="44" y="694" fill="#F8F7FF" font-family="system-ui,-apple-system,sans-serif" font-size="15" font-weight="600">PHASE 2 FCFS PASS</text>',
            '<text x="556" y="694" text-anchor="end" fill="#9B6BFF" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">1 WL / WALLET</text>',
            '</svg>'
        );

        return string.concat(header, identity, statsGrid, footer);
    }

    function _verifyAttestation(
        address minter,
        string calldata xHandle,
        uint32 xGlobalRank,
        uint32 xInkRank,
        uint64 xInkScore,
        uint64 onchainTxCount,
        uint32 onchainScore,
        uint32 unityPowerScore,
        uint256 deadline,
        bytes calldata signature
    ) internal {
        if (attestationSigner == address(0)) return;
        if (block.timestamp > deadline) revert SignatureExpired();

        uint256 currentNonce = nonces[minter]++;
        bytes32 digest = keccak256(
            abi.encode(
                block.chainid,
                address(this),
                minter,
                xHandle,
                xGlobalRank,
                xInkRank,
                xInkScore,
                onchainTxCount,
                onchainScore,
                unityPowerScore,
                currentNonce,
                deadline
            )
        );
        address recovered = ECDSA.recover(MessageHashUtils.toEthSignedMessageHash(digest), signature);
        if (recovered != attestationSigner) revert InvalidSignature();
    }

    function _validateHandle(string calldata h) internal pure {
        bytes memory b = bytes(h);
        if (b.length == 0 || b.length > 32) revert InvalidHandle();
        for (uint256 i = 0; i < b.length; i++) {
            bytes1 c = b[i];
            bool ok = (c >= 0x30 && c <= 0x39) || // 0-9
                (c >= 0x41 && c <= 0x5A) || // A-Z
                (c >= 0x61 && c <= 0x7A) || // a-z
                (c == 0x5F); // _
            if (!ok) revert InvalidHandle();
        }
    }

    function _update(address to, uint256 tokenId, address auth) internal override returns (address from) {
        from = super._update(to, tokenId, auth);
        if (from != address(0) && tokenOfOwner[from] == tokenId) {
            tokenOfOwner[from] = 0;
        }
        if (to != address(0) && tokenOfOwner[to] == 0) {
            tokenOfOwner[to] = tokenId;
        }
    }
}
