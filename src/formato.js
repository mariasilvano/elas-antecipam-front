export const dinheiro = (valor) =>
  Number(valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const dataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

export const STATUS = {
  DISPONIVEL: 'Disponível',
  EM_ANALISE: 'Em análise',
  ANTECIPADA: 'Antecipada',
  RECUSADA: 'Recusada',
}
