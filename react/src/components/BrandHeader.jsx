import dualConnectLogo from '../assets/logo-texto.jfif'

function BrandHeader({ tagline = 'Conectando Centros, Empresas y Alumnos' }) {
  return (
    <header className="navbar bg-white border-bottom px-3 px-md-4 login-topbar">
      <div className="brand-wrap">
        <img className="brand-logo" src={dualConnectLogo} alt="DualConnect" />
      </div>
      <p className="brand-tagline mb-0">{tagline}</p>
    </header>
  )
}

export default BrandHeader
