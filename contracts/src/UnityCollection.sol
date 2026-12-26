// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";

interface IUnityStatsNFT {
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

    function balanceOf(address owner) external view returns (uint256);
    function getStatsByOwner(address owner) external view returns (uint256 tokenId, MemberStats memory stats);
    function tierOf(uint32 unityPowerScore) external pure returns (string memory);
}

/// @title UnityCollection
/// @notice 1,111-supply Ink community NFT collection gated by UnityStatsNFT.
contract UnityCollection is ERC721, Ownable, ReentrancyGuard {
    using Strings for uint256;

    uint256 public constant MAX_SUPPLY = 1111;

    IUnityStatsNFT public immutable statsNft;

    bool public mintOpen = true;
    uint256 public mintPrice = 0;
    uint256 public totalMinted;
    string public baseURI;

    mapping(address => bool) public hasMinted;
    mapping(uint256 => string) public tokenTier;
    mapping(uint256 => string) public tokenHandle;

    event UnityMinted(address indexed minter, uint256 indexed tokenId, string tier);
    event MintOpenUpdated(bool open);
    event MintPriceUpdated(uint256 price);
    event BaseURIUpdated(string newBaseURI);

    error MintClosed();
    error StatsNFTRequired();
    error AlreadyMinted();
    error MaxSupplyReached();
    error InsufficientPayment();
    error WithdrawFailed();
    error TokenDoesNotExist();

    constructor(address statsNftAddress) ERC721("Unity", "UNITY") Ownable(msg.sender) {
        statsNft = IUnityStatsNFT(statsNftAddress);
    }

    function mint() external payable nonReentrant returns (uint256 tokenId) {
        if (!mintOpen) revert MintClosed();
        if (statsNft.balanceOf(msg.sender) == 0) revert StatsNFTRequired();
        if (hasMinted[msg.sender]) revert AlreadyMinted();
        if (totalMinted >= MAX_SUPPLY) revert MaxSupplyReached();
        if (msg.value < mintPrice) revert InsufficientPayment();

        hasMinted[msg.sender] = true;
        tokenId = ++totalMinted;

        (uint256 statsId, IUnityStatsNFT.MemberStats memory stats) = statsNft.getStatsByOwner(msg.sender);
        string memory tier = statsId != 0 ? statsNft.tierOf(stats.unityPowerScore) : "Community";
        string memory handle = statsId != 0 ? stats.xHandle : "inkmember";

        tokenTier[tokenId] = tier;
        tokenHandle[tokenId] = handle;

        _safeMint(msg.sender, tokenId);
        emit UnityMinted(msg.sender, tokenId, tier);
    }

    function setMintOpen(bool open) external onlyOwner {
        mintOpen = open;
        emit MintOpenUpdated(open);
    }

    function setMintPrice(uint256 price) external onlyOwner {
        mintPrice = price;
        emit MintPriceUpdated(price);
    }

    function setBaseURI(string calldata newBaseURI) external onlyOwner {
        baseURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }

    function withdraw() external onlyOwner nonReentrant {
        uint256 bal = address(this).balance;
        (bool ok, ) = owner().call{value: bal}("");
        if (!ok) revert WithdrawFailed();
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        if (_ownerOf(tokenId) == address(0)) revert TokenDoesNotExist();

        if (bytes(baseURI).length > 0) {
            return string.concat(baseURI, tokenId.toString(), ".json");
        }

        string memory tier = bytes(tokenTier[tokenId]).length > 0 ? tokenTier[tokenId] : "Community";
        string memory handle = bytes(tokenHandle[tokenId]).length > 0 ? tokenHandle[tokenId] : "inkmember";
        uint256 seed = uint256(keccak256(abi.encodePacked("UNITY-INK", tokenId)));
        uint256 rings = 3 + (seed % 4);
        uint256 angle = seed % 360;
        string memory accent = _accentColor(seed);
        string memory svg = _buildSvg(tokenId, tier, handle, rings, angle, accent);

        string memory json = string.concat(
            '{"name":"Unity #',
            tokenId.toString(),
            '","description":"Unity is a 1,111-supply collection on Ink Mainnet proving the strength and cohesion of the Ink community. Minted exclusively by verified Ink Unity Stats NFT holders.","image":"data:image/svg+xml;base64,',
            Base64.encode(bytes(svg)),
            '","attributes":[',
            '{"trait_type":"Collection","value":"Unity"},',
            '{"trait_type":"Edition","value":"', tokenId.toString(), ' / 1111"},',
            '{"trait_type":"Origin Tier","value":"', tier, '"},',
            '{"trait_type":"Minted By","value":"@', handle, '"},',
            '{"trait_type":"Harmonic Rings","display_type":"number","value":', rings.toString(), '}',
            ']}'
        );

        return string.concat("data:application/json;base64,", Base64.encode(bytes(json)));
    }

    function _accentColor(uint256 seed) internal pure returns (string memory) {
        uint256 pick = (seed >> 8) % 4;
        if (pick == 0) return "#9B6BFF";
        if (pick == 1) return "#C084FC";
        if (pick == 2) return "#818CF8";
        return "#A855F7";
    }

    function _buildSvg(
        uint256 tokenId,
        string memory tier,
        string memory handle,
        uint256 rings,
        uint256 angle,
        string memory accent
    ) internal pure returns (string memory) {
        string memory ringEls = "";
        for (uint256 i = 0; i < rings; i++) {
            uint256 r = 72 + i * 32;
            uint256 dash = 18 + ((angle + i * 17) % 40);
            ringEls = string.concat(
                ringEls,
                '<circle cx="300" cy="290" r="', r.toString(),
                '" fill="none" stroke="', (i % 2 == 0 ? "#7132F5" : accent),
                '" stroke-width="', (i == 0 ? "2.5" : "1.5"),
                '" stroke-opacity="0.72" stroke-dasharray="', dash.toString(), ' 12"/>'
            );
        }

        return string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">',
            '<defs>',
            '<radialGradient id="glow" cx="50%" cy="48%" r="55%">',
            '<stop offset="0%" stop-color="#7132F5" stop-opacity="0.45"/>',
            '<stop offset="60%" stop-color="#170E33" stop-opacity="0.65"/>',
            '<stop offset="100%" stop-color="#07060D" stop-opacity="1"/>',
            '</radialGradient>',
            '</defs>',
            '<rect width="600" height="600" rx="28" fill="#07060D"/>',
            '<rect width="600" height="600" rx="28" fill="url(#glow)"/>',
            '<rect x="18" y="18" width="564" height="564" rx="22" fill="none" stroke="', accent, '" stroke-opacity="0.45" stroke-width="1.5"/>',
            '<text x="40" y="58" fill="', accent, '" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" letter-spacing="3">INK COMMUNITY // UNITY</text>',
            '<text x="560" y="58" text-anchor="end" fill="#E4E4E7" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">#', tokenId.toString(), ' / 1111</text>',
            '<g transform="rotate(', angle.toString(), ' 300 290)">',
            ringEls,
            '<polygon points="300,235 348,290 300,345 252,290" fill="#7132F5" fill-opacity="0.28" stroke="', accent, '" stroke-width="2"/>',
            '<circle cx="300" cy="290" r="18" fill="', accent, '"/>',
            '</g>',
            '<text x="300" y="504" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,-apple-system,sans-serif" font-size="30" font-weight="800" letter-spacing="6">UNITY</text>',
            '<text x="300" y="538" text-anchor="middle" fill="#A1A1AA" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13">', tier, ' // @', handle, '</text>',
            '</svg>'
        );
    }
}
