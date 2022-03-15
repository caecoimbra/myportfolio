import React from 'react'
import './header.css'
import CTA from './CTA';
import ME from '../../assets/me.png'
import HeaderSocials from './HeaderSocials';


const Header = () => {
  return (
    <header id='start'>
    <div className='container header_container'>
      <h5>Olá, eu sou</h5>
      <h1>Caetano Coimbra</h1>
      <h5>Pessoa Desenvolvedora Front-end</h5>
      <CTA/>
      <HeaderSocials/>

      <div className='me'>
        <img src={ME} alt='Uma foto de Caetano fazendo jóinha.' />
      </div>
      <a href='#contact' className='scroll_down'>Rolar para baixo</a>
    </div>
    </header>
  )
}

export default Header