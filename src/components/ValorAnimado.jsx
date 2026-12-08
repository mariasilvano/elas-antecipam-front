import { useEffect, useRef, useState } from 'react'
import { dinheiro } from '../formato.js'

// o valor "conta" até o novo número; o leitor de tela recebe direto o valor final
export default function ValorAnimado({ valor }) {
  const [exibido, setExibido] = useState(valor)
  const atual = useRef(valor)

  useEffect(() => {
    const de = atual.current
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const inicio = performance.now()
    let quadro

    function passo(agora) {
      const t = semMovimento ? 1 : Math.min((agora - inicio) / 800, 1)
      atual.current = de + (valor - de) * (1 - (1 - t) ** 3)
      setExibido(atual.current)
      if (t < 1) quadro = requestAnimationFrame(passo)
    }

    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [valor])

  return (
    <>
      <span aria-hidden="true">{dinheiro(exibido)}</span>
      <span className="so-leitor">{dinheiro(valor)}</span>
    </>
  )
}
