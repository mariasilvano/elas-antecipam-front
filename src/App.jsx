import { useEffect, useState } from 'react'
import Lojista from './pages/Lojista.jsx'
import Analista from './pages/Analista.jsx'
import logo from './assets/logo.png'
import AcessoLojista from './components/AcessoLojista.jsx'
import { getSessao, limparSessao } from './api.js'

const TELAS = { lojista: 'Lojista', analista: 'Analista' }

const VALORES = ['Confiança', 'Agilidade', 'Transparência', 'Inovação', 'Simplicidade']

function telaInicialPara(sessao) {
  if (!sessao) return 'lojista'
  return sessao.perfil === 'ANALISTA' || sessao.perfil === 'ADMIN' ? 'analista' : 'lojista'
}

export default function App() {
  const [sessao, setSessao] = useState(() => getSessao())
  const [tela, setTela] = useState(() => telaInicialPara(getSessao()))
  const [lojaId, setLojaId] = useState(() => getSessao()?.lojaId ?? null)
  const [avisoSessao, setAvisoSessao] = useState('')

  const autenticado = Boolean(sessao?.token)
  const podeAnalisar = sessao?.perfil === 'ANALISTA' || sessao?.perfil === 'ADMIN'

  useEffect(() => {
    document.title = autenticado
      ? `${TELAS[tela]} · Elas Antecipam`
      : 'Entrar · Elas Antecipam'
  }, [tela, autenticado])

  useEffect(() => {
    function aoExpirar() {
      setSessao(null)
      setLojaId(null)
      setTela('lojista')
      setAvisoSessao('Sua sessão expirou. Faça login novamente.')
    }
    window.addEventListener('sessao-expirada', aoExpirar)
    return () => window.removeEventListener('sessao-expirada', aoExpirar)
  }, [])

  function aoEntrar(novaSessao) {
    setAvisoSessao('')
    setSessao(novaSessao)
    setLojaId(novaSessao.lojaId ?? null)
    setTela(telaInicialPara(novaSessao))
  }

  function sair() {
    limparSessao()
    setSessao(null)
    setLojaId(null)
    setTela('lojista')
    setAvisoSessao('')
  }

  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="topo">
        <div className="miolo">
          <img className="marca" src={logo} alt="Elas Antecipam" width="680" height="155" />
          {autenticado && (
            <nav aria-label="Perfil de acesso">
              {Object.entries(TELAS)
                .filter(([chave]) => chave !== 'analista' || podeAnalisar)
                .map(([chave, nome]) => (
                  <button
                    key={chave}
                    type="button"
                    aria-current={tela === chave ? 'page' : undefined}
                    onClick={() => setTela(chave)}
                  >
                    {nome}
                  </button>
                ))}
              <button type="button" onClick={sair}>Sair</button>
            </nav>
          )}
        </div>
      </header>

      <main id="conteudo" className="miolo" tabIndex={-1}>
        {!autenticado ? (
          <AcessoLojista aoEntrar={aoEntrar} avisoSessao={avisoSessao} />
        ) : tela === 'analista' && podeAnalisar ? (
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
