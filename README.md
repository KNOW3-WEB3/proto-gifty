
# 📇 NFT Cartão Pré‑Pago

> **Aplicação criada por** Tiago Ferreira Cavazin (06/2023)
> **Projeto:** NFT como Cartão Pré‑Pago
> **Versão:** 1.0

---

## 💡 Visão Geral

"**NFT Cartão Pré‑Pago**" transforma Tokens Não Fungíveis em cartões pré‑pagos digitais:

* Cada NFT carrega um valor monetário ou serviço embutido.
* Usuários compram, armazenam e resgatam "vouchers" – música, arte, descontos, assinaturas, meals e muito mais.
* Ponte de acesso para a Web3: simples, seguro e sem dor de cabeça de chave privada avançada.

---

## 🎯 Objetivos

1. Democratizar o acesso à economia descentralizada.
2. Oferecer aos criadores (artistas, restaurantes, cursos) uma ferramenta direta de monetização.
3. Criar um ecossistema fluido em que o NFT navega entre plataformas e experiências.
4. Facilitar orçamentos limitados: "com R\$50 já resgato um pacote de aulas" ou "compre um NFT-card de café".

---

## 🚀 Funcionalidades

* **Emissão de NFT‑Cards:** gera tokens ERC‑721 com metadados (valor, validade, uso).
* **Carteira integrada:** interface Web para visualizar e resgatar créditos.
* **Resgate on‑chain e off‑chain:** calls para smart contracts e APIs de parceiros.
* **Mercado secundário:** swapping e revenda de NFT‑cards.
* **Dashboard do Emissor:** criar pacotes (ex: "3 coffees por R\$30"), definir validade, visualizar usos.

---

## 📦 Tecnologias

* **Smart Contracts:** Solidity + OpenZeppelin (ERC‑721).
* **Backend:** Node.js + Express + Web3.js / Ethers.js.
* **Frontend:** React + Tailwind CSS.
* **Banco de Dados:** MongoDB (usuários, histórico de resgates).
* **Hospedagem:** Vercel (Front), Heroku/DigitalOcean (API).
* **Wallet Connect:** MetaMask / WalletConnect para autenticação.

---

## 📁 Estrutura do Repositório

```
nft-cartao-prepago/
├── contracts/            # Smart contracts ERC‑721
│   └── NFTCard.sol
├── backend/
│   ├── src/
│   │   ├── controllers/  
│   │   ├── models/       # Mongoose schemas
│   │   └── routes/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── utils/
├── migrations/           # Hardhat / Truffle
├── scripts/              # Deploy, verify
├── tests/                # Unit & integration
├── README.md
└── package.json
```

---

## ⚙️ Instalação & Uso

1. **Clone o repositório**

   ```bash
   git clone https://github.com/cavazinf/nft-cartao-prepago.git
   cd nft-cartao-prepago
   ```

2. **Instale dependências**

   * Backend/API

     ```bash
     cd backend
     npm install
     ```
   * Frontend

     ```bash
     cd ../frontend
     npm install
     ```

3. **Configure variáveis de ambiente**
   Crie um arquivo `.env` em `backend/` e `frontend/` com keys como `MONGO_URI`, `RPC_URL`, `CONTRACT_ADDRESS`, `NEXT_PUBLIC_API_URL`, etc.

4. **Compile & Faça deploy dos contratos**

   ```bash
   cd contracts
   npx hardhat compile
   npx hardhat run scripts/deploy.js --network rinkeby
   ```

5. **Execute localmente**

   * API:

     ```bash
     cd backend
     npm run dev
     ```
   * Frontend:

     ```bash
     cd frontend
     npm run dev
     ```

6. **Acesse**

   * Frontend: `http://localhost:3000`
   * API: `http://localhost:4000/api`

---

## 🧪 Testes

* **Smart Contracts** com Hardhat/Chai:

  ```bash
  npx hardhat test
  ```
* **Backend** (Jest/Supertest):

  ```bash
  cd backend
  npm test
  ```
* **Frontend** (React Testing Library):

  ```bash
  cd frontend
  npm test
  ```

---

## 📜 Exemplos de Uso

1. **Criar NFT-Card**

   ```js
   // chamar rota da API
   POST /api/cards
   {
     "name": "Card Café Premium",
     "value": 30,
     "validityDays": 30
   }
   ```
2. **Resgatar NFT-Card**

   ```js
   // no frontend: connect wallet + web3.js
   await contract.methods.redeem(cardId).send({ from: userAddress });
   ```

---

## 🤝 Contribuindo

1. Fork & clone o repo.
2. Crie uma branch: `git checkout -b feature/nova-funcionalidade`.
3. Commit das alterações: `git commit -m 'Descrição clara'`.
4. Push & abra um PR.

---

## 📄 Licença

MIT License. Veja [LICENSE](LICENSE).

---

## 💬 Contato

* **Autor:** Tiago Ferreira Cavazin
* **E‑mail:** [tiago.cavazin@example.com](mailto:tiago.cavazin@example.com)
* **GitHub:** [@cavazinf](https://github.com/cavazinf)
* **LinkedIn:** linkedin.com/in/tiagocavazin
