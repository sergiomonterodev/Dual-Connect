import { useEffect, useState } from 'react'
import slideEmpresa from '../assets/slides/slide-empresa.svg'
import slideAlumno from '../assets/slides/slide-alumno.svg'
import slideCentro from '../assets/slides/slide-centro.svg'

const SLIDES = [
  { img: slideEmpresa, titulo: 'Panel de Empresa', descripcion: 'Publica vacantes, gestiona candidatos y evalúa a tus alumnos en prácticas.' },
  { img: slideAlumno,  titulo: 'Panel de Alumno',  descripcion: 'Encuentra prácticas, aplica a ofertas y lleva tu diario de prácticas.' },
  { img: slideCentro,  titulo: 'Panel de Centro',  descripcion: 'Gestiona convenios, haz seguimiento de tus alumnos y consulta estadísticas.' },
]

function LandingCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
  const goNext = () => setActiveIndex((prev) => (prev + 1) % SLIDES.length)

  const slide = SLIDES[activeIndex]

  return (
    <div className="landing-carousel">
      <button type="button" className="landing-carousel__btn landing-carousel__btn--prev" onClick={goPrev}>&#8249;</button>
      <div className="landing-carousel__slide">
        <img src={slide.img} alt={slide.titulo} className="landing-carousel__img" />
        <div className="landing-carousel__caption">
          <h3>{slide.titulo}</h3>
          <p>{slide.descripcion}</p>
        </div>
      </div>
      <button type="button" className="landing-carousel__btn landing-carousel__btn--next" onClick={goNext}>&#8250;</button>
      <div className="landing-carousel__dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`landing-carousel__dot${i === activeIndex ? ' is-active' : ''}`}
            onClick={() => setActiveIndex(i)}
          />
        ))}
      </div>
    </div>
  )
}

export default LandingCarousel
