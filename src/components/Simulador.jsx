import { useState } from 'react'
import { dinheiro } from '../formato.js'

export default function Simulador({ taxa }) {
  const [valor, setValor] = useState(2000)

  return (
    <section className="cartao simulador" aria-labelledby="titulo-simulador">
      <h2 id="titulo-simulador">Simule sua antecipação</h2>
      <label htmlFor="simular">Quanto você quer antecipar?</label>
      <output className="grande" htmlFor="simular">{dinheiro(valor)}</output>
      <input
        id="simular"
        type="range"
        min="100"
        max="10000"
        step="100"
        value={valor}
        aria-valuetext={dinheiro(valor)}
        onChange={(e) => setValor(Number(e.target.value))}
      />
      <dl>
        <div><dt>Taxa de {taxa * 100}%</dt><dd>{dinheiro(valor * taxa)}</dd></div>
        <div className="recebe"><dt>Você recebe</dt><dd>{dinheiro(valor * (1 - taxa))}</dd></div>
      </dl>
      <p className="dica">Simulação. O valor final depende da análise de cada venda.</p>
    </section>
  )
}
