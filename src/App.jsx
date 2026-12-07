import { useEffect, useState } from 'react'
import Lojista from './pages/Lojista.jsx'
import Analista from './pages/Analista.jsx'

const TELAS = { lojista: 'Lojista', analista: 'Analista' }

const VALORES = ['Colaboração', 'Todos pelo cliente', 'Protagonismo', 'Confiabilidade', 'Simplicidade']

export default function App() {
  const [tela, setTela] = useState('lojista')
  const [lojaId, setLojaId] = useState(null)

  useEffect(() => {
    document.title = `${TELAS[tela]} · Elas Antecipam`
  }, [tela])

  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      <header className="topo">
        <div className="miolo">
          <p className="marca">Elas <span>Antecipam</span></p>
          <nav aria-label="Perfil de acesso">
            {Object.entries(TELAS).map(([chave, nome]) => (
              <button
                key={chave}
                type="button"
                aria-current={tela === chave ? 'page' : undefined}
                onClick={() => setTela(chave)}
              >
                {nome}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main id="conteudo" className="miolo" tabIndex={-1}>
        {tela === 'lojista' ? <Lojista lojaId={lojaId} setLojaId={setLojaId} /> : <Analista />}
      </main>

      <footer className="rodape-pagina">
        <div className="miolo">
          <ul aria-label="Nossos valores">
            {VALORES.map((valor) => <li key={valor}>{valor}</li>)}
          </ul>
          <p>Projeto acadêmico #ElasTech, com dados simulados.</p>
        </div>
      </footer>
    </>
  )
}
