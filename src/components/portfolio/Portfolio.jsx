import React from 'react'
import './portfolio.css'
import RECIPES from '../../assets/recipesApp.jpg'

const Portfolio = () => {
  return (
    <section id='portfolio'>
      <h5>Meus Projetos Recentes</h5>
      <h2>Portfólio</h2>

      <div className='container portfolio_container'>
        <article className='portfolio_item'>
          <div className='portfolio_item-image'>
            <img src={RECIPES} alt='Imagem-prévia do App de Receitas'/>
          </div>
          <h3>Projeto App de Receitas</h3>
          <div className="portfolio_item-cta">
            <a href='https//github.com' className='btn' target='blank'>GitHub</a>
            <a href='https//dribbble.com' className='btn btn-primary' target='blank'>Demonstração</a>
          </div>
        </article>
      </div>
    </section>
  )
}

export default Portfolio