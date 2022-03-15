import React, { useRef } from 'react';
import './contact.css'
import {BiMailSend} from 'react-icons/bi'
import {AiOutlineLinkedin} from 'react-icons/ai'
import {BsWhatsapp} from 'react-icons/bs'
import emailjs from 'emailjs-com';

const Contact = () => {
  const form = useRef();
  
  const sendEmail = (e) => {
    e.preventDefault();

    emailjs.sendForm('service_4y9dmc2', 'template_znlw3ny', form.current, 'mu8xUf8-s7SeP8Avo')

    e.target.reset();
  };

  return (
    <section id='contact'>
      <h5>Fala comigo bebê!</h5>
      <h2>Entre em contato</h2>

      <div className='container contact_container'>
        <div className='contact_options'>
          <article className='contact_option'>
            <BiMailSend className='contact_option-icon'/>
            <h4>E-mail</h4>
            <h5>caetanocoimbra@gmail.com</h5>
            <a href='mailto:caetanocoimbra@gmail.com' target='_blank' rel="noreferrer">Mande sua mensagem!</a>
          </article>
          <article className='contact_option'>
            <AiOutlineLinkedin className='contact_option-icon'/>
            <h4>Linkedin</h4>
            <h5>Caetano Coimbra</h5>
            <a href='https://linkedin.com/in/caetano-coimbra-826b34192/' target='_blank' rel="noreferrer">Vamos nos conectar!</a>
          </article>
          <article className='contact_option'>
            <BsWhatsapp className='contact_option-icon'/>
            <h4>WhatsApp</h4>
            <h5>Clique abaixo pra redirecionar</h5>
            <a href='https://api.whatsapp.com/send?phone=+5514997790699' target='_blank' rel="noreferrer">Chega mais!</a>
          </article>
        </div>
        <form ref={form} onSubmit={sendEmail}>
        <input type='text' name='name' placeholder='Nome' required/>
        <input type='text' name='subject' placeholder='Assunto' required/>
        <input type='email' name='email' placeholder='E-mail para contato' required/>
        <textarea rows='8' name='message' placeholder='Mensagem' required></textarea>
        <button type='submit' className='btn btn-primary'>Enviar mensagem</button>
        </form>
      </div>
    </section>
  )
}

export default Contact