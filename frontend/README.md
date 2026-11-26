# CPNC Online - Frontend

React + Vite. Consume la API del backend (`../backend`).

## Arrancar
```
npm install
npm run dev
```
Se abre en http://localhost:5173 (el backend tiene que estar corriendo en el puerto 3000).

## Páginas
- **Login / crear cuenta**: el primer usuario que se registra queda como admin.
- **Talleres**: lista con cupos libres, reservar (y crear/editar/eliminar si eres admin).
- **Reservas**: cambiar estado y registrar el pago el día del curso.
- **Recordatorios**: la lista del asesor para hoy (mensajes y llamadas de confirmación).
- **Usuarios**: solo admin.
