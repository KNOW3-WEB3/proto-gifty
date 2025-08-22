
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title CartaoPresenteNFT
 * @dev Contrato ERC721 avançado para cartões presente NFT com metadados atualizáveis
 * Inspirado em thirdweb-example/erc721 e upgradable-metadata
 */
contract CartaoPresenteNFT is 
    ERC721, 
    ERC721URIStorage, 
    ERC721Enumerable, 
    ERC721Pausable,
    Ownable, 
    ReentrancyGuard 
{
    using Counters for Counters.Counter;
    using Strings for uint256;

    // Estruturas de dados
    struct CartaoPresente {
        uint256 valorInicial;
        uint256 valorUsado;
        uint256 dataCriacao;
        uint256 dataExpiracao;
        string categoria;
        bool ativo;
        address criador;
    }

    struct MetadadosConfig {
        string baseURI;
        string baseExtension;
        bool revelar;
        string uriOculto;
    }

    // Storage
    mapping(uint256 => CartaoPresente) public cartoesPresente;
    mapping(address => bool) public operadoresAutorizados;
    mapping(string => bool) public categorias;
    
    Counters.Counter private _tokenIdCounter;
    MetadadosConfig public metadadosConfig;
    
    uint256 public constant MAX_SUPPLY = 10000;
    uint256 public taxaTransferencia = 250; // 2.5% em basis points
    address public enderecoTesouraria;

    // Eventos
    event CartaoCriado(
        uint256 indexed tokenId, 
        address indexed destinatario, 
        uint256 valor, 
        string categoria,
        uint256 dataExpiracao
    );
    event SaldoGastado(uint256 indexed tokenId, uint256 valor, uint256 saldoRestante);
    event CartaoTransferido(uint256 indexed tokenId, address indexed de, address indexed para, uint256 taxa);
    event MetadadosRevelados(bool revelar);
    event BaseURIAtualizada(string novaBaseURI);
    event OperadorAutorizado(address indexed operador, bool autorizado);
    event CategoriaAdicionada(string categoria);

    constructor(
        string memory _nome,
        string memory _simbolo,
        string memory _baseURI,
        address _tesouraria
    ) ERC721(_nome, _simbolo) Ownable(msg.sender) {
        metadadosConfig = MetadadosConfig({
            baseURI: _baseURI,
            baseExtension: ".json",
            revelar: false,
            uriOculto: string(abi.encodePacked(_baseURI, "hidden.json"))
        });
        
        enderecoTesouraria = _tesouraria;
        _tokenIdCounter.increment(); // Começar com ID 1
        
        // Adicionar categorias padrão
        categorias["alimentacao"] = true;
        categorias["entretenimento"] = true;
        categorias["compras"] = true;
        categorias["servicos"] = true;
    }

    // Modificadores
    modifier apenasOperadorOuDono() {
        require(
            owner() == msg.sender || operadoresAutorizados[msg.sender],
            "Nao autorizado"
        );
        _;
    }

    modifier cartaoValido(uint256 tokenId) {
        require(_exists(tokenId), "Cartao nao existe");
        require(cartoesPresente[tokenId].ativo, "Cartao inativo");
        require(
            cartoesPresente[tokenId].dataExpiracao == 0 || 
            block.timestamp <= cartoesPresente[tokenId].dataExpiracao,
            "Cartao expirado"
        );
        _;
    }

    // Funções principais
    function criarCartaoPresente(
        address destinatario,
        uint256 valor,
        string memory categoria,
        uint256 diasValidade,
        string memory tokenURI
    ) public apenasOperadorOuDono returns (uint256) {
        require(destinatario != address(0), "Endereco invalido");
        require(valor > 0, "Valor deve ser maior que zero");
        require(categorias[categoria], "Categoria nao existe");
        require(totalSupply() < MAX_SUPPLY, "Limite maximo atingido");

        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();

        uint256 dataExpiracao = diasValidade > 0 ? 
            block.timestamp + (diasValidade * 1 days) : 0;

        // Criar cartão presente
        cartoesPresente[tokenId] = CartaoPresente({
            valorInicial: valor,
            valorUsado: 0,
            dataCriacao: block.timestamp,
            dataExpiracao: dataExpiracao,
            categoria: categoria,
            ativo: true,
            criador: msg.sender
        });

        // Mint NFT
        _safeMint(destinatario, tokenId);
        
        if (bytes(tokenURI).length > 0) {
            _setTokenURI(tokenId, tokenURI);
        }

        emit CartaoCriado(tokenId, destinatario, valor, categoria, dataExpiracao);
        return tokenId;
    }

    function gastarSaldo(uint256 tokenId, uint256 valor) 
        public 
        nonReentrant 
        cartaoValido(tokenId) 
    {
        require(
            ownerOf(tokenId) == msg.sender || 
            operadoresAutorizados[msg.sender],
            "Nao autorizado"
        );
        require(valor <= saldoDisponivel(tokenId), "Saldo insuficiente");

        cartoesPresente[tokenId].valorUsado += valor;
        
        emit SaldoGastado(tokenId, valor, saldoDisponivel(tokenId));
    }

    function transferirComTaxa(address de, address para, uint256 tokenId) 
        public 
        payable 
        nonReentrant 
    {
        require(_isApprovedOrOwner(msg.sender, tokenId), "Nao autorizado para transferencia");
        
        uint256 taxa = (saldoDisponivel(tokenId) * taxaTransferencia) / 10000;
        require(msg.value >= taxa, "Taxa insuficiente");

        // Transferir taxa para tesouraria
        if (taxa > 0 && enderecoTesouraria != address(0)) {
            payable(enderecoTesouraria).transfer(taxa);
        }

        // Devolver excesso
        if (msg.value > taxa) {
            payable(msg.sender).transfer(msg.value - taxa);
        }

        _transfer(de, para, tokenId);
        
        emit CartaoTransferido(tokenId, de, para, taxa);
    }

    // Funções de visualização
    function saldoDisponivel(uint256 tokenId) public view returns (uint256) {
        require(_exists(tokenId), "Token nao existe");
        return cartoesPresente[tokenId].valorInicial - cartoesPresente[tokenId].valorUsado;
    }

    function detalhesCartao(uint256 tokenId) 
        public 
        view 
        returns (
            uint256 valorInicial,
            uint256 valorUsado,
            uint256 saldoAtual,
            uint256 dataCriacao,
            uint256 dataExpiracao,
            string memory categoria,
            bool ativo,
            address criador
        ) 
    {
        require(_exists(tokenId), "Token nao existe");
        CartaoPresente storage cartao = cartoesPresente[tokenId];
        
        return (
            cartao.valorInicial,
            cartao.valorUsado,
            saldoDisponivel(tokenId),
            cartao.dataCriacao,
            cartao.dataExpiracao,
            cartao.categoria,
            cartao.ativo,
            cartao.criador
        );
    }

    function tokensPorProprietario(address proprietario) 
        public 
        view 
        returns (uint256[] memory) 
    {
        uint256 saldo = balanceOf(proprietario);
        uint256[] memory tokens = new uint256[](saldo);
        
        for (uint256 i = 0; i < saldo; i++) {
            tokens[i] = tokenOfOwnerByIndex(proprietario, i);
        }
        
        return tokens;
    }

    // Funções de metadados
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override(ERC721, ERC721URIStorage) 
        returns (string memory) 
    {
        require(_exists(tokenId), "Token nao existe");

        if (!metadadosConfig.revelar) {
            return metadadosConfig.uriOculto;
        }

        string memory _tokenURI = super.tokenURI(tokenId);
        
        if (bytes(_tokenURI).length > 0) {
            return _tokenURI;
        }

        return bytes(metadadosConfig.baseURI).length > 0
            ? string(abi.encodePacked(
                metadadosConfig.baseURI,
                tokenId.toString(),
                metadadosConfig.baseExtension
            ))
            : "";
    }

    // Funções administrativas
    function revelarMetadados() public onlyOwner {
        metadadosConfig.revelar = true;
        emit MetadadosRevelados(true);
    }

    function atualizarBaseURI(string memory _novaBaseURI) public onlyOwner {
        metadadosConfig.baseURI = _novaBaseURI;
        emit BaseURIAtualizada(_novaBaseURI);
    }

    function adicionarCategoria(string memory _categoria) public onlyOwner {
        categorias[_categoria] = true;
        emit CategoriaAdicionada(_categoria);
    }

    function autorizarOperador(address operador, bool autorizado) public onlyOwner {
        operadoresAutorizados[operador] = autorizado;
        emit OperadorAutorizado(operador, autorizado);
    }

    function atualizarTaxaTransferencia(uint256 _novaTaxa) public onlyOwner {
        require(_novaTaxa <= 1000, "Taxa muito alta"); // Máximo 10%
        taxaTransferencia = _novaTaxa;
    }

    function pausar() public onlyOwner {
        _pause();
    }

    function despausar() public onlyOwner {
        _unpause();
    }

    function ativarDesativarCartao(uint256 tokenId, bool _ativo) public onlyOwner {
        require(_exists(tokenId), "Token nao existe");
        cartoesPresente[tokenId].ativo = _ativo;
    }

    // Função de emergência para retirar fundos
    function retirarFundos() public onlyOwner {
        uint256 saldo = address(this).balance;
        require(saldo > 0, "Sem fundos para retirar");
        payable(owner()).transfer(saldo);
    }

    // Overrides necessários
    function _beforeTokenTransfer(
        address de,
        address para,
        uint256 tokenId,
        uint256 batchSize
    ) internal override(ERC721, ERC721Enumerable, ERC721Pausable) {
        super._beforeTokenTransfer(de, para, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) 
        internal 
        override(ERC721, ERC721URIStorage) 
    {
        super._burn(tokenId);
        delete cartoesPresente[tokenId];
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    // Função para receber ETH
    receive() external payable {}
}
