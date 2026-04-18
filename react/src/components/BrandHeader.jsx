import dualConnectLogo from '../assets/logo-texto.jfif'

function BrandHeader({
  tagline = 'Conectando Centros, Empresas y Alumnos',
  className = 'login-topbar',
}) {
  return (
    <header className={className}>
      <div className="brand-wrap">
        <img className="brand-logo" src={dualConnectLogo} alt="DualConnect" />
      </div>
      <p className="brand-tagline">{tagline}</p>
    </header>
  )
}

export default BrandHeader
