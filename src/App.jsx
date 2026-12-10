import { useEffect, useState } from 'react'
import Lojista from './pages/Lojista.jsx'
import Analista from './pages/Analista.jsx'
import logo from './assets/logo.png'
import AcessoLojista from './components/AcessoLojista.jsx'
import { getSessao, limparSessao } from './api.js'

const TELAS = { lojista: 'Lojista', analista: 'Analista' }

const VALORES = ['Confiança', 'Agilidade', 'Transparência', 'Inovação', 'Simplicidade']


export default function App() {
  const [sessao, setSessao] = useState(() => getSessao())
  const [lojaId, setLojaId] = useState(() => getSessao()?.lojaId ?? null)
  const [avisoSessao, setAvisoSessao] = useState('')

  const autenticado = Boolean(sessao?.token)
  // a tela vem do perfil de quem entrou: ninguém escolhe, nem troca, o próprio perfil
  const podeAnalisar = sessao?.perfil === 'ANALISTA' || sessao?.perfil === 'ADMIN'
  const tela = podeAnalisar ? 'analista' : 'lojista'

  useEffect(() => {
    document.title = autenticado
      ? `${TELAS[tela]} · Elas Antecipam`
      : 'Entrar · Elas Antecipam'
  }, [tela, autenticado])

  useEffect(() => {
    function aoExpirar() {
      setSessao(null)
      setLojaId(null)
      setAvisoSessao('Sua sessão expirou. Faça login novamente.')
    }
    window.addEventListener('sessao-expirada', aoExpirar)
    return () => window.removeEventListener('sessao-expirada', aoExpirar)
  }, [])

  function aoEntrar(novaSessao) {
    setAvisoSessao('')
    setSessao(novaSessao)
    setLojaId(novaSessao.lojaId ?? null)
  }

  function sair() {
    limparSessao()
    setSessao(null)
    setLojaId(null)
    setAvisoSessao('')
  }

  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="topo">
        <div className="miolo">
          <img className="marca" src={logo} alt="Elas Antecipam" width="680" height="155" />
          {autenticado && (
            <nav aria-label="Sessão">
              {sessao.nome && <span className="usuario">Olá, {sessao.nome.split(' ')[0]}</span>}
              <button type="button" onClick={sair}>Sair</button>
            </nav>
          )}
        </div>
      </header>

      <main id="conteudo" className="miolo" tabIndex={-1}>
        {!autenticado ? (
          <AcessoLojista aoEntrar={aoEntrar} avisoSessao={avisoSessao} />
        ) : podeAnalisar ? (
          <Analista analistaIdPadrao={sessao.usuarioId} />
        ) : (
          <Lojista lojaId={lojaId} setLojaId={setLojaId} />
        )}
      </main>

      {autenticado && <footer className="rodape-pagina">
        <div className="miolo">
          <ul aria-label="Nossos valores">
            {VALORES.map((valor) => <li key={valor}>{valor}</li>)}
          </ul>
          <p>Projeto acadêmico #ElasTech, com dados simulados.</p>
        </div>
      </footer>}
    </>
  )
}
