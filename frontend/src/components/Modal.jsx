// ventanita que sale encima de la pagina (para los formularios)
function Modal({ titulo, onCerrar, children }) {
  return (
    <div className="modal__fondo" onClick={onCerrar}>
      {/* stopPropagation: para que un clic adentro no cierre el modal */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__cabecera">
          <h2>{titulo}</h2>
          <button className="modal__cerrar" onClick={onCerrar}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
