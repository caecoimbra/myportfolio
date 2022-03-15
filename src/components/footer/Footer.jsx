import React from 'react'
import './footer.css'
import {BsFacebook} from 'react-icons/bs'
import {BsTwitter} from 'react-icons/bs'
import {BsInstagram} from 'react-icons/bs'
const Footer = () => {
  return (
    <footer>
      <ul className='pagelinks'>
      <li><a href='#start'>Início</a></li>
      <li><a href='#about'>Sobre mim</a></li>
      <li><a href='#experiences'>Meus conhecimentos</a></li>
      <li><a href='#portfolio'>Portfólio</a></li>
      <li><a href='#contact'>Contato</a></li>
      </ul>

      <div className='footer_socials'>
        <a href='https://facebook.com'><BsFacebook/></a>
        <a href='https://instagram.com'><BsInstagram/></a>
        <a href='https://twitter.com'><BsTwitter/></a>
      </div>

      <div className='footer_copyright'>
        <small>&copy; Caetano Coimbra. Todos os direitos reservados.</small>
      </div>
    </footer>
  )
}

export default Footer