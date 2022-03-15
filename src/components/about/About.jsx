import React from 'react'
import './about.css'
import ME from '../../assets/me-about.png'
import {BiBrain} from 'react-icons/bi'
import {AiOutlineHourglass} from 'react-icons/ai'
import {BiMessageRoundedCheck} from 'react-icons/bi'

const About = () => {
  return (
    <section id='about'>
      <h5>Conheça</h5>
      <h2>Sobre mim</h2>

      <div className='container about_container'>
        <div className='about_me'>
          <div className='about_me-image'>
            <img src={ME} alt='Uma foto de Caetano sorrindo.' />
          </div>
        </div>

        <div className='about_content'>
          <div className='about_cards'>
            <article className='about_card'>
            <AiOutlineHourglass className='about_icon'/>
            <h5>Experiência</h5>
            <h1>10 meses de estudo no curso de Desenvolvimento Web da Trybe, uma escola de desenvolvedores que vem se destacando brilhantemente: o que era uma startup promissora hoje é uma fábrica de oportunidades para seus alunos e já foi avaliada em mais de um bilhão de reais. </h1>
            </article>
            <article className='about_card'>
            <BiBrain className='about-icon'/>
            <h5>Empatia</h5>
            <h1>Antes de mudar de carreira, cursei três anos do bacharelado de Psicologia, mas não conclui. Os aprendizados ficam, e as chamadas soft skills são algo que trago na minha bagagem e com certeza são o meu diferencial, mas sigo me empenhando nelas para melhorar mais e mais como pessoa a cada dia.</h1>
            </article>
            <article className='about_card'>
            <BiMessageRoundedCheck className='about-icon' />
            <h5>Inglês</h5>
            <h1>Escrita avançada, diálogo intermediário. Tive muita facilidade no aprendizado do idioma ainda na infância, com experiências banais como traduzir jogos ou músicas no dicionário. Com a adolescência e o acesso a internet, comecei a praticar ainda mais em comunidades on-line e até fiz vários amigos estrangeiros. Hoje, pratico meu diálogo semanalmente.</h1>
            </article>
          </div>
          <p>
            Venho dedicando todo o meu tempo a esta transição de carreira para atuar como desenvolvedor, posso afirmar que tenho aprendido muito mais do que esperava e pretendo evoluir bastante nesse mercado de trabalho. Tenho sonhos os quais quero concretizar e sou uma pessoa determinada a enfrentar qualquer desafio. O caminho pode ser difícil, mas desistir não é uma opção.
          </p>

          <a href='#contact' className='btn btn-primary btn-contact'>Vamos conversar!</a>
      </div>
      </div>
    </section>
  )
}

export default About