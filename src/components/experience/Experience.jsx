import React from 'react';
import './experience.css';
import {BsPatchCheckFill} from 'react-icons/bs'

const Experience = () => {
  return (
    <section id='experience'>
      <h5>As minhas habilidades</h5>
      <h2>Confira meus conhecimentos!</h2>

      <div className='container experience_container'>
        <div className='experience_frontend'>
          <h3>Desenvolvimento Front-end</h3>
          <div className='experience_content'>
            <article className='experience_details'>
              <BsPatchCheckFill/>
              <div>
              <h4>HTML</h4>
              <small className='light-text'>Habilidoso</small>
              </div>
              <BsPatchCheckFill/>
              <div>
              <h4>CSS</h4>
              <small className='light-text'>Excepcional</small>
              </div>
              <BsPatchCheckFill/>
              <div>
              <h4>JavaScript</h4>
              <small className='light-text'>Habilidoso</small>
              </div>
              <BsPatchCheckFill/>
              <div>
              <h4>React</h4>
              <small className='light-text'>Habilidoso</small>
              </div>
              <BsPatchCheckFill/>
              <div>
              <h4>Bootstrap</h4>
              <small className='light-text'>Intermediário</small>
              </div>
            </article>

          </div>
        </div>
      </div>
    </section>
  )
};

export default Experience;