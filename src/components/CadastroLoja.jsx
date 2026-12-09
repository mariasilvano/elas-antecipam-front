import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

const VAZIO = {
  nomeUsuario: '', email: '', dataNascimento: '', senha: '',
  nomeLoja: '', cnpj: '', conta: '',
}

// o navegador aceita anos com 5 ou 6 dígitos se o campo não tiver limite
const ONTEM = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)

const GRUPOS = [
  ['Sobre você', [
    ['nomeUsuario', 'Seu nome', { autoComplete: 'name' }],
    ['email', 'E-mail', { type: 'email', autoComplete: 'email' }],
    ['dataNascimento', 'Data de nascimento', { type: 'date', autoComplete: 'bday', min: '1900-01-01', max: ONTEM }],
    ['senha', 'Senha', { type: 'password', autoComplete: 'new-password', minLength: 8, maxLength: 72 }, 'De 8 a 72 caracteres.'],
  ]],
  ['Sobre a loja', [
    ['nomeLoja', 'Nome da loja', { autoComplete: 'organization' }],
    ['cnpj', 'CNPJ', { inputMode: 'numeric', pattern: '\\d{14}', maxLength: 18 }, '14 números, sem pontos nem traços.'],
    ['conta', 'Conta para receber', {}],
  ]],
]

export default function CadastroLoja({ aoCadastrar }) {
  const [dados, setDados] = useState(VAZIO)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const titulo = useRef(null)

  // leva o foco ao formulário quando ele é aberto
  useEffect(() => { titulo.current?.focus() }, [])

  const alterar = (campo, valor) =>
    setDados((atual) => ({
      ...atual,
      [campo]: campo === 'cnpj' ? valor.replace(/\D/g, '').slice(0, 14) : valor,
    }))

  async function enviar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const loja = await api.cadastrarLoja(dados)
      setDados(VAZIO)
      aoCadastrar(loja)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form id="cadastro" className="cartao" onSubmit={enviar} aria-labelledby="titulo-cadastro">
      <h2 id="titulo-cadastro" ref={titulo} tabIndex={-1}>Cadastrar loja</h2>
      <p className="dica">Todos os campos são obrigatórios.</p>

      {GRUPOS.map(([grupo, campos]) => (
        <fieldset key={grupo}>
          <legend>{grupo}</legend>
          <div className="campos">
            {campos.map(([campo, rotulo, extra, dica]) => (
              <div className="campo" key={campo}>
                <label htmlFor={campo}>{rotulo}</label>
                <input
                  id={campo}
                  required
                  aria-describedby={dica ? `dica-${campo}` : undefined}
                  value={dados[campo]}
                  onChange={(e) => alterar(campo, e.target.value)}
                  {...extra}
                />
                {dica && <span id={`dica-${campo}`} className="dica">{dica}</span>}
              </div>
            ))}
          </div>
        </fieldset>
      ))}

      {erro && <p className="aviso erro" role="alert">{erro}</p>}
      <button type="submit" className="principal" disabled={enviando}>
        {enviando ? 'Cadastrando…' : 'Cadastrar loja'}
      </button>
    </form>
  )
}
