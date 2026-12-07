# Elas Antecipam - Front

Front em React (Vite) para testar e demonstrar a API.

## Como rodar

1. Inicie a API Spring (porta 8080).
2. Nesta pasta:

```
npm install
npm run dev
```

3. Abra http://localhost:5173

Requer Node 20.19 ou mais novo. As chamadas para `/api` são repassadas à API pelo Vite.

## Telas

- **Lojista:** cadastrar loja, ver vendas e saldo, pedir antecipação e ver o histórico.
- **Analista:** ver a fila de vendas em análise, aprovar ou recusar com motivo.

Ainda não há login: a loja e o ID da pessoa analista são escolhidos na tela.

## Visual e acessibilidade

- Cores: verde-água `#1BB99A` e amarelos `#F5DE3E` e `#EBF18A`, com texto escuro sobre elas.
- Valores que guiam as telas: colaboração, todos pelo cliente, protagonismo, confiabilidade e simplicidade.
- Layout responsivo para celular, tablet e computador.
- Acessibilidade: navegação por teclado com foco visível, link para pular ao conteúdo, rótulos nos
  campos, avisos anunciados por leitor de tela e status com texto e símbolo, não só cor.
