import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { dataHora, dinheiro } from '../formato.js'

const MOTIVOS_PRONTOS = {
  aprovar: ['Compra confirmada com a lojista', 'Valor compatível com a loja'],
  recusar: ['Compra não reconhecida', 'Indícios de fraude'],
}

export default function Analista({ analistaIdPadrao = 1 }) {
  const [fila, setFila] = useState(null)
  const [analistaId, setAnalistaId] = useState(String(analistaIdPadrao))
  const [motivos, setMotivos] = useState({})
  const [semMotivo, setSemMotivo] = useState(null)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)

  const carregar = useCallback(
    () => api.listarFila().then(setFila).catch((e) => setErro(e.message)),
    [],
  )

  useEffect(() => { carregar() }, [carregar])

  async function decidir(vendaId, aprovada) {
    setErro('')
    setAviso('')
    const motivo = motivos[vendaId]?.trim()
    if (!motivo) {
      setSemMotivo(vendaId)
      document.getElementById(`motivo-${vendaId}`)?.focus()
      return
    }
    setSemMotivo(null)
    setEnviando(true)
    try {
      await api.revisarVenda(vendaId, { analistaId: Number(analistaId), aprovada, motivo })
      setAviso(`Venda #${vendaId} ${aprovada ? 'aprovada' : 'recusada'}.`)
      await carregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <div className="destaque">
        <h1>Análise de vendas</h1>
        <p>O sistema sinaliza, você decide. Explique o motivo de cada decisão.</p>
      </div>

      <section className="cartao barra" aria-label="Identificação e fila">
        <div className="campo">
          <label htmlFor="analista">Seu ID de analista</label>
          <input
            id="analista"
            type="number"
            min="1"
            inputMode="numeric"
            value={analistaId}
            onChange={(e) => setAnalistaId(e.target.value)}
          />
        </div>
        <button type="button" onClick={carregar}>Atualizar fila</button>
      </section>

      {erro && <p className="aviso erro" role="alert">{erro}</p>}
      <div role="status">{aviso && <p className="aviso sucesso">{aviso}</p>}</div>

      <section className="cartao" aria-labelledby="titulo-fila">
        <h2 id="titulo-fila">Vendas em análise{fila ? ` (${fila.length})` : ''}</h2>
        {fila?.length === 0 && <p>Nenhuma venda aguardando análise.</p>}
        <ul className="lista">
          {fila?.map((v) => (
            <li key={v.id} className="analise entrada">
              <h3>Venda #{v.id} · {dinheiro(v.valor)} em {v.parcelas}x</h3>
              <p className="dica">Loja {v.lojaId} · {dataHora(v.dataVenda)}</p>
              <div className="risco">
                <span>Risco estimado: <strong>{Math.round(v.probabilidadeFraude * 100)}%</strong></span>
                <span className="barra-risco" aria-hidden="true">
                  <span style={{ width: `${v.probabilidadeFraude * 100}%` }} />
                </span>
              </div>
              <p>{v.motivo}</p>
              <div className="sugestoes" role="group" aria-label={`Motivos prontos para a venda ${v.id}`}>
                {[...MOTIVOS_PRONTOS.aprovar, ...MOTIVOS_PRONTOS.recusar].map((texto) => (
                  <button
                    key={texto}
                    type="button"
                    aria-pressed={motivos[v.id] === texto}
                    onClick={() => setMotivos({ ...motivos, [v.id]: texto })}
                  >
                    {texto}
                  </button>
                ))}
              </div>
              <div className="campo">
                <label htmlFor={`motivo-${v.id}`}>Motivo da sua decisão</label>
                <textarea
                  id={`motivo-${v.id}`}
                  rows={2}
                  maxLength={500}
                  aria-invalid={semMotivo === v.id}
                  aria-describedby={semMotivo === v.id ? `erro-${v.id}` : undefined}
                  value={motivos[v.id] ?? ''}
                  onChange={(e) => setMotivos({ ...motivos, [v.id]: e.target.value })}
                />
                {semMotivo === v.id && (
                  <span id={`erro-${v.id}`} className="erro-campo" role="alert">
                    Escreva o motivo antes de decidir.
                  </span>
                )}
              </div>
              <div className="acoes">
                <button type="button" className="principal" disabled={enviando} onClick={() => decidir(v.id, true)}>
                  Aprovar<span className="so-leitor"> venda {v.id}</span>
                </button>
                <button type="button" className="recusar" disabled={enviando} onClick={() => decidir(v.id, false)}>
                  Recusar<span className="so-leitor"> venda {v.id}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
