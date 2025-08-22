
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MockVerifier
 * @dev Contrato simulado para verificação ZK (para demonstração)
 * Em produção, este seria substituído por um verificador real gerado por ferramentas como Circom ou SnarkJS
 */
contract MockVerifier {
    /**
     * @dev Simula a verificação de uma prova ZK
     * Em produção, essa função faria os cálculos reais de verificação
     */
    function verifyProof(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[] calldata pubSignals
    ) external pure returns (bool) {
        // Esta é apenas uma simulação - em produção, seria implementada a verificação real
        // Para fins de demonstração, vamos considerar válida se o primeiro elemento de a for diferente de zero
        return a[0] != 0;
    }
}
