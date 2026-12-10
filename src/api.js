const CHAVE_SESSAO = 'elas_antecipam_sessao'

export function getSessao() {
  try {
    const bruto = localStorage.getItem(CHAVE_SESSAO)
    return bruto ? JSON.parse(bruto) : null
  } catch {
    return null
  }
}

export function setSessao(sessao) {
  if (sessao) {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao))
  } else {
    localStorage.removeItem(CHAVE_SESSAO)
  }
}

export function limparSessao() {
  localStorage.removeItem(CHAVE_SESSAO)
}

async function chamar(caminho, { method = 'GET', body, autenticado = true } = {}) {
  const headers = {}
  if (body) {
    headers['Content-Type'] = 'application/json'
  }
  if (autenticado) {
    const sessao = getSessao()
    if (sessao?.token) {
      headers['Authorization'] = `Bearer ${sessao.token}`
    }
  }

  let resposta
  try {
    resposta = await fetch(`/api${caminho}`, {
      method,
      headers: Object.keys(headers).length ? headers : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Não foi possível acessar o servidor.')
  }

  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    if (resposta.status === 401 && autenticado) {
      limparSessao()
      window.dispatchEvent(new CustomEvent('sessao-expirada'))
      throw new Error(dados?.detail ?? dados?.mensagem ?? 'Sua sessão expirou. Faça login novamente.')
    }
    if (resposta.status === 403) {
      throw new Error(dados?.detail ?? dados?.mensagem ?? 'Você não tem permissão para realizar esta ação.')
    }
    // a API devolve a mensagem no campo "detail" (ProblemDetail) ou "mensagem"
    throw new Error(dados?.detail ?? dados?.mensagem ?? `Erro ${resposta.status}. A API está rodando?`)
  }
  return dados
}

export const api = {
  login: (email, senha) =>
    chamar('/auth/login', { method: 'POST', body: { email, senha }, autenticado: false }),
  listarLojas: () => chamar('/lojas'),
  buscarLoja: (id) => chamar(`/lojas/${id}`),
  cadastrarLoja: (loja) => chamar('/lojas', { method: 'POST', body: loja, autenticado: false }),
  listarVendas: (lojaId) => chamar(`/vendas/loja/${lojaId}`),
  listarAntecipacoes: (lojaId) => chamar(`/antecipacoes/loja/${lojaId}`),
  solicitarAntecipacao: (lojaId, vendasIds) =>
    chamar('/antecipacoes', { method: 'POST', body: { lojaId, vendasIds } }),
  enviarMensagem: (conversationId, mensagem) =>
    chamar('/chat', { method: 'POST', body: { conversationId, mensagem }, autenticado: false }),
  // a Ella abre a conversa se apresentando
  iniciarConversa: (conversationId) =>
    chamar(`/chat/iniciar?conversationId=${encodeURIComponent(conversationId)}`, {
      method: 'POST',
      autenticado: false,
    }),
  listarFila: () => chamar('/analista/fila'),
  revisarVenda: (vendaId, decisao) =>
    chamar(`/analista/vendas/${vendaId}/revisar`, { method: 'PUT', body: decisao }),
}
