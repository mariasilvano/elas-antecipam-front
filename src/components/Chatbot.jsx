import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

const novoId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`

export default function Chatbot() {
  // identifica esta conversa para a API não misturar o histórico de pessoas diferentes
  const [conversaId, setConversaId] = useState(novoId)
  const [aberto, setAberto] = useState(false)
  const [mensagens, setMensagens] = useState([])
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [iniciando, setIniciando] = useState(false)
  const conversaAtual = useRef(conversaId) // ignora a saudação de uma conversa que já foi reiniciada
  const saudou = useRef(false)
  const campo = useRef(null)
  const botao = useRef(null)
  const fim = useRef(null)

  useEffect(() => { if (aberto) campo.current?.focus() }, [aberto])
  // a primeira mensagem vem da Ella (Groq) na primeira vez que o chat é aberto
  useEffect(() => {
    if (aberto && !saudou.current && mensagens.length === 0) {
      saudou.current = true
      saudar(conversaAtual.current)
    }
  }, [aberto])
  useEffect(() => { fim.current?.scrollIntoView({ block: 'nearest' }) }, [aberto, mensagens, enviando, iniciando])

  function fechar() {
    setAberto(false)
    botao.current?.focus()
  }

  async function saudar(id) {
    setIniciando(true)
    setErro('')
    try {
      const dados = await api.iniciarConversa(id)
      if (!dados?.resposta) throw new Error('Resposta vazia')
      if (conversaAtual.current === id) setMensagens([{ autor: 'bot', texto: dados.resposta }])
    } catch (e) {
      if (conversaAtual.current === id) {
        setErro(e.message)
        saudou.current = false // tenta de novo na próxima vez que o chat for aberto
      }
    } finally {
      if (conversaAtual.current === id) setIniciando(false)
    }
  }

  // um id novo faz a API começar sem o histórico anterior, e a Ella se apresenta de novo
  function reiniciar() {
    const id = novoId()
    conversaAtual.current = id
    saudou.current = true
    setConversaId(id)
    setMensagens([])
    setTexto('')
    setErro('')
    campo.current?.focus()
    saudar(id)
  }

  async function enviar(evento) {
    evento.preventDefault()
    const pergunta = texto.trim()
    if (!pergunta || enviando) return
    setMensagens((m) => [...m, { autor: 'voce', texto: pergunta }])
    setTexto('')
    setErro('')
    setEnviando(true)
    try {
      const dados = await api.enviarMensagem(conversaId, pergunta)
      if (!dados?.resposta) throw new Error('Resposta vazia')
      setMensagens((m) => [...m, { autor: 'bot', texto: dados.resposta }])
    } catch (e) {
      setErro(e.message)
      setTexto((atual) => atual || pergunta)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="chat" onKeyDown={(e) => e.key === 'Escape' && aberto && fechar()}>
      {aberto && (
        <section id="chat-painel" className="chat-painel entrada" role="dialog" aria-labelledby="chat-titulo">
          <div className="chat-topo">
            <h2 id="chat-titulo">Assistente virtual</h2>
            <button type="button" className="chat-reiniciar" onClick={reiniciar}
              disabled={enviando || iniciando} aria-label="Reiniciar conversa" title="Reiniciar conversa">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
          </div>
          <div className="chat-mensagens" role="log">
            {mensagens.map((m, i) => (
              <p key={i} className={`chat-balao ${m.autor}`}>
                <span className="so-leitor">{m.autor === 'bot' ? 'Assistente virtual: ' : 'Você: '}</span>
                {m.texto}
              </p>
            ))}
            {(enviando || iniciando) && (
              <p className="chat-balao bot">{iniciando ? 'Ella está digitando…' : 'Respondendo…'}</p>
            )}
            <div ref={fim} />
          </div>
          {erro && <p className="aviso erro" role="alert">{erro}</p>}
          <form onSubmit={enviar}>
            <label htmlFor="chat-campo" className="so-leitor">Sua mensagem</label>
            <input id="chat-campo" ref={campo} value={texto} maxLength={500} autoComplete="off"
              placeholder="Escreva sua dúvida" onChange={(e) => setTexto(e.target.value)} />
            <button type="submit" className="principal" disabled={enviando || iniciando || !texto.trim()}>Enviar</button>
          </form>
        </section>
      )}
      <button ref={botao} type="button" className="chat-botao" aria-expanded={aberto}
        aria-controls="chat-painel" aria-label={aberto ? 'Fechar assistente virtual' : 'Abrir assistente virtual'}
        onClick={() => setAberto((v) => !v)}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={aberto ? 'M6 6l12 12M18 6L6 18' : 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.8A8 8 0 1 1 21 12z'} />
        </svg>
      </button>
    </div>
  )
}
