async function chamar(caminho, { method = 'GET', body } = {}) {
  let resposta
  try {
    resposta = await fetch(`/api${caminho}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Não foi possível acessar o servidor.')
  }

  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    // a API devolve a mensagem no campo "detail"
    throw new Error(dados?.detail ?? `Erro ${resposta.status}. A API está rodando?`)
  }
  return dados
}

export const api = {
  listarLojas: () => chamar('/lojas'),
  buscarLoja: (id) => chamar(`/lojas/${id}`),
  cadastrarLoja: (loja) => chamar('/lojas', { method: 'POST', body: loja }),
  listarVendas: (lojaId) => chamar(`/vendas/loja/${lojaId}`),
  listarAntecipacoes: (lojaId) => chamar(`/antecipacoes/loja/${lojaId}`),
  solicitarAntecipacao: (lojaId, vendasIds) =>
    chamar('/antecipacoes', { method: 'POST', body: { lojaId, vendasIds } }),
  listarFila: () => chamar('/analista/fila'),
  revisarVenda: (vendaId, decisao) =>
    chamar(`/analista/vendas/${vendaId}/revisar`, { method: 'PUT', body: decisao }),
}
