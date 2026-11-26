import { NavLink } from "react-router-dom";

function Navbar({ usuario, onSalir }) {
  const esEquipo = usuario.rol === "admin" || usuario.rol === "asesor";

  return (
    <header className="navbar">
      <div className="navbar__marca">
        <img src="/logo-cpnc.png" alt="Logo CPNC" />
        <div>
          <strong>CPNC Online</strong>
          <span>Carpintería Para No Carpinteros</span>
        </div>
      </div>

      <nav className="navbar__links">
        <NavLink to="/" end>Talleres</NavLink>
        <NavLink to="/reservas">{esEquipo ? "Reservas" : "Mis reservas"}</NavLink>
        {esEquipo && <NavLink to="/recordatorios">Recordatorios</NavLink>}
        {usuario.rol === "admin" && <NavLink to="/usuarios">Usuarios</NavLink>}
      </nav>

      <div className="navbar__usuario">
        <span>{usuario.nombre_completo} <small>({usuario.rol})</small></span>
        <button className="btn btn--borde" onClick={onSalir}>Salir</button>
      </div>
    </header>
  );
}

export default Navbar;
