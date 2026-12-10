import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { dataHora, dinheiro } from '../formato.js'
import CadastroLoja from '../components/CadastroLoja.jsx'
import Status from '../components/Status.jsx'
import Simulador from '../components/Simulador.jsx'
import ValorAnimado from '../components/ValorAnimado.jsx'
import Chatbot from '../components/Chatbot.jsx'

const TAXA = 0.03 // só para a prévia; o valor oficial é calculado pela API

const PASSOS = [
  ['Você escolhe', 'Marque as vendas parceladas que quer receber antes.'],
  ['Nós analisamos', 'Cada venda passa por uma análise de risco. Algumas são conferidas por uma pessoa.'],
  ['Você recebe', 'O valor das vendas aprovadas entra no saldo, já com a taxa de 3% descontada.'],
]

const FILTROS = [
  ['TODAS', 'Todas'],
  ['DISPONIVEL', 'Disponíveis'],
  ['EM_ANALISE', 'Em análise'],
  ['ANTECIPADA', 'Antecipadas'],
  ['RECUSADA', 'Recusadas'],
]

export default function Lojista({ lojaId, setLojaId }) {
  const [lojas, setLojas] = useState([])
  const [painel, setPainel] = useState(null)
  const [selecionadas, setSelecionadas] = useState([])
  const [cadastrando, setCadastrando] = useState(false)
  const [resultado, setResultado] = useState(null)
  const [filtro, setFiltro] = useState('TODAS')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const carregarLojas = useCallback(
    () => api.listarLojas().then(setLojas).catch((e) => setErro(e.message)),
    [],
  )

  const carregarPainel = useCallback(async (id) => {
    try {
      const [loja, vendas, antecipacoes] = await Promise.all([
        api.buscarLoja(id),
        api.listarVendas(id),
        api.listarAntecipacoes(id),
      ])
      setPainel({ loja, vendas, antecipacoes })
    } catch (e) {
      setErro(e.message)
    }
  }, [])

  useEffect(() => { carregarLojas() }, [carregarLojas])
  useEffect(() => { if (lojaId) carregarPainel(lojaId) }, [lojaId, carregarPainel])

  function escolher(id) {
    setLojaId(id)
    setPainel(null)
    setSelecionadas([])
    setResultado(null)
    setFiltro('TODAS')
    setErro('')
  }

  const marcar = (id) =>
    setSelecionadas((atual) => (atual.includes(id) ? atual.filter((v) => v !== id) : [...atual, id]))

  async function antecipar() {
    setErro('')
    setResultado(null)
    setEnviando(true)
    try {
      setResultado(await api.solicitarAntecipacao(lojaId, selecionadas))
      setSelecionadas([])
      setFiltro('TODAS')
      await carregarPainel(lojaId)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  // ignora o painel de uma loja que não é mais a escolhida
  const atual = painel?.loja.id === lojaId ? painel : null
  const disponiveis = atual?.vendas.filter((v) => v.status === 'DISPONIVEL') ?? []
  const total = disponiveis
    .filter((v) => selecionadas.includes(v.id))
    .reduce((soma, v) => soma + v.valor, 0)
  const todasMarcadas = disponiveis.length > 0 && selecionadas.length === disponiveis.length
  const contar = (status) =>
    atual?.vendas.filter((v) => status === 'TODAS' || v.status === status).length ?? 0
  const visiveis = atual?.vendas.filter((v) => filtro === 'TODAS' || v.status === filtro) ?? []

  return (
    <>
      <div className="destaque">
        <h1>Suas vendas parceladas, no seu tempo.</h1>
        <p>Escolha o que antecipar e acompanhe cada passo, sem burocracia.</p>
      </div>

      <section className="cartao barra" aria-label="Escolha da loja">
        <div className="campo">
          <label htmlFor="loja">Sua loja</label>
          <select id="loja" value={lojaId ?? ''} onChange={(e) => escolher(Number(e.target.value) || null)}>
            <option value="">Escolha uma loja</option>
            {lojas.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
          </select>
        </div>
        <button
          type="button"
          aria-expanded={cadastrando}
          aria-controls="cadastro"
          onClick={() => setCadastrando((v) => !v)}
        >
          {cadastrando ? 'Fechar cadastro' : 'Cadastrar nova loja'}
        </button>
      </section>

      {cadastrando && (
        <CadastroLoja
          aoCadastrar={(loja) => {
            setCadastrando(false)
            carregarLojas()
            escolher(loja.id)
          }}
        />
      )}

      {erro && <p className="aviso erro" role="alert">{erro}</p>}

      {/* a região fica sempre na página para o leitor de tela anunciar o resultado */}
      <div role="status">
        {resultado && (
          <section className="cartao resultado entrada">
            <div className="cabecalho">
              <h2>Pedido analisado</h2>
              <button type="button" onClick={() => setResultado(null)}>Fechar</button>
            </div>
            <ul className="quadros">
              <li className="ANTECIPADA"><strong>{resultado.vendasAntecipadas.length}</strong> antecipada(s)</li>
              <li className="EM_ANALISE"><strong>{resultado.vendasEmAnalise.length}</strong> em análise</li>
              <li className="RECUSADA"><strong>{resultado.vendasRecusadas.length}</strong> recusada(s)</li>
            </ul>
            <p>Valor creditado: <strong>{dinheiro(resultado.valorLiquido)}</strong></p>
          </section>
        )}
      </div>

      {!lojaId && <Simulador taxa={TAXA} />}

      {!lojaId && (
        <section aria-labelledby="como-funciona">
          <h2 id="como-funciona">Como funciona</h2>
          <ol className="passos">
            {PASSOS.map(([titulo, texto]) => (
              <li key={titulo} className="cartao">
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {lojaId && !atual && !erro && <p role="status">Carregando os dados da loja…</p>}

      {atual && (
        <>
          <section className="cartao saldo" aria-labelledby="titulo-saldo">
            <h2 id="titulo-saldo">Saldo de {atual.loja.nome}</h2>
            <p><ValorAnimado key={atual.loja.id} valor={atual.loja.saldo} /></p>
          </section>

          <section className="cartao" aria-labelledby="titulo-vendas">
            <div className="cabecalho">
              <h2 id="titulo-vendas">Suas vendas</h2>
              {disponiveis.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelecionadas(todasMarcadas ? [] : disponiveis.map((v) => v.id))}
                >
                  {todasMarcadas ? 'Limpar seleção' : 'Selecionar disponíveis'}
                </button>
              )}
            </div>

            {atual.vendas.length > 0 && (
              <div className="filtros" role="group" aria-label="Filtrar vendas por status">
                {FILTROS.map(([chave, nome]) => (
                  <button key={chave} type="button" aria-pressed={filtro === chave} onClick={() => setFiltro(chave)}>
                    {nome} <span>{contar(chave)}</span>
                  </button>
                ))}
              </div>
            )}

            {atual.vendas.length === 0 ? (
              <p>Esta loja ainda não tem vendas.</p>
            ) : visiveis.length === 0 ? (
              <p>Nenhuma venda nesse filtro.</p>
            ) : (
              <ul className="lista">
                {visiveis.map((v) => {
                  const disponivel = v.status === 'DISPONIVEL'
                  return (
                    <li key={v.id} className="entrada">
                      <label
                        className={`venda ${disponivel ? 'clicavel' : ''} ${selecionadas.includes(v.id) ? 'marcada' : ''}`}
                      >
                        <input
                          type="checkbox"
                          disabled={!disponivel}
                          checked={selecionadas.includes(v.id)}
                          onChange={() => marcar(v.id)}
                        />
                        <span className="descricao">
                          <strong>Venda #{v.id} · {dinheiro(v.valor)}</strong>
                          <span className="dica">{v.parcelas}x · {dataHora(v.dataVenda)}</span>
                        </span>
                        <Status valor={v.status} />
                      </label>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className={`resumo ${selecionadas.length ? 'fixo' : ''}`}>
              <p aria-live="polite">
                {selecionadas.length === 0 ? (
                  'Marque ao menos uma venda disponível para antecipar.'
                ) : (
                  <>
                    {selecionadas.length} selecionada(s): {dinheiro(total)}. Se tudo for aprovado, você recebe cerca de{' '}
                    <strong>{dinheiro(total * (1 - TAXA))}</strong> (taxa de 3%).
                  </>
                )}
              </p>
              <button type="button" className="principal" disabled={!selecionadas.length || enviando} onClick={antecipar}>
                {enviando && <span className="girando" aria-hidden="true" />}
                {enviando ? 'Analisando…' : 'Antecipar'}
              </button>
            </div>
          </section>

          <section className="cartao" aria-labelledby="titulo-historico">
            <h2 id="titulo-historico">Histórico de antecipações</h2>
            {atual.antecipacoes.length === 0 ? (
              <p>Nenhuma antecipação ainda.</p>
            ) : (
              <ul className="lista">
                {atual.antecipacoes.map((a) => (
                  <li key={a.id} className="historico">
                    <p>
                      <strong>{dinheiro(a.valorLiquido)} recebidos</strong>
                      <span className="dica">{dataHora(a.data)}</span>
                    </p>
                    <dl>
                      <div><dt>Vendas</dt><dd>{a.vendasAntecipadas.map((id) => `#${id}`).join(', ')}</dd></div>
                      <div><dt>Valor bruto</dt><dd>{dinheiro(a.valorBruto)}</dd></div>
                      <div><dt>Taxa</dt><dd>{dinheiro(a.taxa)}</dd></div>
                    </dl>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {/* a key reinicia a conversa quando a loja muda */}
      <Chatbot key={lojaId ?? 'sem-loja'} />
    </>
  )
}
