import { useState } from 'react'
import logo from '../assets/logo.png'
import { api, setSessao } from '../api.js'

// campo de senha com botão para mostrar/ocultar o que foi digitado
function CampoSenha(props) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="campo-senha">
      <input {...props} type={visivel ? 'text' : 'password'} />
      <button
        type="button"
        className="ver-senha"
        aria-pressed={visivel}
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        onClick={() => setVisivel(v => !v)}
      >
        {visivel ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}

export default function AcessoLojista({ aoEntrar, avisoSessao = '' }) {
  const [modo, setModo] = useState('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(avisoSessao)
  const [enviando, setEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const sessao = await api.login(email.trim(), senha)
      setSessao(sessao)
      aoEntrar(sessao)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  async function cadastrar(evento) {
    evento.preventDefault()
    setErro('')
    setEnviando(true)
    const form = new FormData(evento.currentTarget)
    const dados = Object.fromEntries(form.entries())
    try {
      await api.cadastrarLoja({
        nomeUsuario: dados.nomeUsuario,
        email: dados.email,
        dataNascimento: dados.dataNascimento,
        senha: dados.senha,
        nomeLoja: dados.nomeLoja,
        cnpj: dados.cnpj.replace(/\D/g, ''),
        conta: dados.conta,
      })
      const sessao = await api.login(dados.email.trim(), dados.senha)
      setSessao(sessao)
      aoEntrar(sessao)
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="acesso-layout" aria-labelledby="acesso-titulo">
      <div className="acesso-mensagem">
        <span className="acesso-selo"><span aria-hidden="true">✦</span> ELAS ANTECIPAM</span>
        <h1 id="acesso-titulo">Escolha e antecipe a sua venda com  <em>segurança.</em></h1>
        <p>Antecipe suas vendas parceladas com praticidade, transparência e segurança.</p>
        <div className="acesso-beneficios">
          <div><span aria-hidden="true">↗</span><p><strong>Mais fôlego para crescer</strong><small>Transforme vendas futuras em capital para hoje.</small></p></div>
          <div><span aria-hidden="true">✓</span><p><strong>Você no controle</strong><small>Acompanhe suas solicitações em um só lugar.</small></p></div>
          <div><span aria-hidden="true">♡</span><p><strong>Feito para lojistas</strong><small>Uma experiência simples, do seu jeito.</small></p></div>
        </div>
        <div className="acesso-ornamento" aria-hidden="true"><span>+</span><span>+</span><span>+</span></div>
      </div>

      <div className="acesso-painel">
        <div className="acesso-card">
          <img src={logo} alt="Elas Antecipam" className="acesso-logo" />
          <div className="acesso-tabs" role="tablist" aria-label="Acesso de lojista">
            <button type="button" role="tab" aria-selected={modo === 'entrar'} className={modo === 'entrar' ? 'ativo' : ''} onClick={() => { setModo('entrar'); setErro('') }}>Entrar</button>
            <button type="button" role="tab" aria-selected={modo === 'cadastro'} className={modo === 'cadastro' ? 'ativo' : ''} onClick={() => { setModo('cadastro'); setErro('') }}>Criar conta</button>
          </div>

          {modo === 'entrar' ? (
            <form className="acesso-form" onSubmit={entrar}>
              <div className="acesso-intro"><h2>Que bom ter você de volta</h2><p>Acesse sua conta de lojista para continuar.</p></div>
              <label htmlFor="login-email">E-mail</label>
              <input id="login-email" type="email" autoComplete="username" placeholder="voce@sualoja.com.br" required value={email} onChange={e => setEmail(e.target.value)} />
              <label htmlFor="login-senha">Senha</label>
              <CampoSenha id="login-senha" autoComplete="current-password" placeholder="Digite sua senha" required value={senha} onChange={e => setSenha(e.target.value)} />
              <div className="acesso-ajuda"><span>Acesso seguro para lojistas</span></div>
              {erro && <p className="aviso erro" role="alert">{erro}</p>}
              <button className="acesso-submit" type="submit" disabled={enviando}>{enviando ? 'Aguarde…' : 'Entrar na minha conta'} <span aria-hidden="true">→</span></button>
              <p className="acesso-termos">Ainda não tem cadastro? <button type="button" className="acesso-link" onClick={() => { setModo('cadastro'); setErro('') }}>Crie sua conta</button></p>
            </form>
          ) : (
            <form className="acesso-form acesso-cadastro" onSubmit={cadastrar}>
              <div className="acesso-intro"><h2>Vamos começar?</h2><p>Cadastre você e sua loja para acessar a plataforma.</p></div>
              <div className="acesso-campos">
                <label>Seu nome<input name="nomeUsuario" autoComplete="name" placeholder="Nome completo" required /></label>
                <label>E-mail<input name="email" type="email" autoComplete="email" placeholder="voce@email.com" required /></label>
                <label>Data de nascimento<input name="dataNascimento" type="date" autoComplete="bday" required /></label>
                <label>Senha<CampoSenha name="senha" autoComplete="new-password" minLength="8" maxLength="72" placeholder="Mínimo de 8 caracteres" required /></label>
                <label>Nome da loja<input name="nomeLoja" autoComplete="organization" placeholder="Como sua loja se chama?" required /></label>
                <label>CNPJ<input name="cnpj" inputMode="numeric" maxLength="18" placeholder="14 números" pattern="[0-9./-]{14,18}" required /></label>
                <label className="campo-largo">Conta para receber<input name="conta" placeholder="Dados da conta bancária" required /></label>
              </div>
              {erro && <p className="aviso erro" role="alert">{erro}</p>}
              <label className="acesso-aceite">
                <input type="checkbox" name="aceitePrivacidade" required />
                <span>Li e concordo com a <a className="acesso-politica" href="#">Política de Privacidade</a>.</span>
              </label>
              <button className="acesso-submit" type="submit" disabled={enviando}>{enviando ? 'Criando cadastro…' : 'Criar minha conta'} <span aria-hidden="true">→</span></button>
            </form>
          )}
          <div className="acesso-rodape"><span aria-hidden="true">●</span> <p>Seus dados são tratados com responsabilidade. <a className="acesso-politica" href="#">Política de Privacidade</a></p></div>
        </div>
      </div>
    </section>
  )
}
