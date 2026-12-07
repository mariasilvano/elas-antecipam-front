import { STATUS } from '../formato.js'

// o status é mostrado com texto e símbolo, para não depender só da cor
const SIMBOLOS = { DISPONIVEL: '○', EM_ANALISE: '…', ANTECIPADA: '✓', RECUSADA: '✕' }

export default function Status({ valor }) {
  return (
    <span className={`status ${valor}`}>
      <span aria-hidden="true">{SIMBOLOS[valor]}</span> {STATUS[valor]}
    </span>
  )
}
