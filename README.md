# BooKKSPayFun

Plataforma para vender libros digitales PDF de bajo costo. El frontend esta hecho con React + Vite, el backend con PHP puro y la base de datos con MySQL para XAMPP/phpMyAdmin.

## Estructura

```text
bookkspayfun/
  frontend/    React, rutas, panel cliente/admin y servicios Axios
  backend/     API REST PHP, sesiones, PDO, uploads y descargas protegidas
  database/    schema.sql para crear la base de datos bookkspayfun
```

## Instalacion con XAMPP

1. Copia la carpeta `bookkspayfun` dentro de `C:\xampp\htdocs\bookkspayfun`.
2. Abre XAMPP y activa Apache y MySQL.
3. Entra a phpMyAdmin e importa `database/schema.sql`.
4. Revisa `backend/config/config.php` si tu usuario, contrasena o host de MySQL son distintos.
5. Cambia el WhatsApp del administrador en la tabla `configuracion`, clave `whatsapp_admin`, usando formato internacional. El valor inicial es `525571215229`.
6. En VS Code abre `frontend`, crea `.env` a partir de `.env.example` y ejecuta:

```bash
npm install
npm run dev
```

7. Abre la URL que indique Vite, normalmente `http://localhost:5173`.

## Usuario administrador inicial

```text
Correo: admin@bookkspayfun.local
Contrasena: Admin12345
```

Cambia esta contrasena despues de instalar el sistema.

## Flujo cliente

1. El cliente se registra e inicia sesion.
2. Consulta el catalogo y abre el detalle de un libro.
3. Pulsa `Solicitar compra por WhatsApp`.
4. La API crea una compra en estado `pendiente` y devuelve un enlace `wa.me` con mensaje prellenado.
5. El cliente paga por fuera del sistema segun las instrucciones del administrador.
6. El administrador autoriza la compra.
7. El cliente descarga el PDF desde `Mis compras`.

## Solicitudes de libros

Los clientes pueden entrar a `Panel del cliente > Solicitar libro` para pedir libros que no existan en el catalogo. El administrador puede revisar y responder esas solicitudes desde `Panel administrativo > Solicitudes libros`. La respuesta queda visible en la cuenta del cliente.

## Seguridad aplicada

- Las contrasenas nuevas se guardan con `password_hash()` y se verifican con `password_verify()`.
- Las rutas privadas validan token por pestana, sesion PHP y rol (`cliente` o `admin`).
- El frontend guarda el acceso en `sessionStorage`, no en `localStorage`, para que cliente y admin puedan operar en pestanas distintas del mismo navegador sin pisarse.
- La API acepta `X-Auth-Token` para evitar que Apache/XAMPP dependa solo de la cookie compartida entre pestanas.
- El backend usa PDO con consultas preparadas.
- Los PDFs se guardan en `backend/storage/pdfs`, protegido con `.htaccess`.
- La descarga usa `api/descargas/descargar.php`, valida compra autorizada y registra cada descarga.
- Los uploads validan extension, MIME type, tamano maximo y firma PDF.
- Las portadas se renombran con nombres aleatorios y solo aceptan JPG, JPEG, PNG o WEBP.
- La API responde JSON en errores y acciones normales.
- CORS esta limitado a los origenes locales de Vite configurados en `backend/config/config.php`.

## Produccion

Para publicar el frontend:

```bash
cd frontend
npm run build
```

Sube el contenido de `frontend/dist` al hosting del sitio y conserva el backend PHP en una ruta accesible por HTTPS. En produccion activa HTTPS, ajusta `VITE_API_URL` al dominio real y evita mostrar errores internos de PHP.
