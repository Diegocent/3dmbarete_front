# Configuar Servidor Dominio

### Paso 1: Obtener la IP de tu Droplet (servidor)

1. Iniciá sesión en tu cuenta de **DigitalOcean**.
2. Andá al panel de control y seleccioná tu **Droplet**.
3. Copiá la **IP pública** de tu servidor (por ejemplo: `138.68.123.45`).

---

### ✅ Paso 2: Configurar los registros DNS en GoDaddy

1. Iniciá sesión en tu cuenta de **GoDaddy**.
2. Andá a **"Mis Productos"** y buscá el dominio que querés usar.
3. Hacé clic en **"DNS"** al lado del dominio para acceder al **Administrador de DNS**.
4. En la sección **Registros (Records)** hacé lo siguiente:

### a) Cambiar o crear el registro A principal:

- Tipo: `A`
- Nombre: `@`
- Valor: `138.68.123.45` (la IP de tu servidor)
- TTL: `1 hora` (o dejá el valor por defecto)

### b) Agregar un registro A para www (opcional):

- Tipo: `A`
- Nombre: `www`
- Valor: `138.68.123.45`
- TTL: `1 hora`

---

### ✅ Paso 3: Esperar propagación DNS

- La propagación puede demorar **entre unos minutos hasta 24 horas**, aunque normalmente es rápida.
- Podés verificar si ya se propagó usando:
    
    👉 [https://dnschecker.org/](https://dnschecker.org/)
    

---

### ✅ Paso 4: Configurar tu servidor para responder al dominio

Si estás usando un servidor web como **Nginx** o **Apache**, tenés que asegurarte de que esté configurado para aceptar tu dominio.

### Ejemplo con Nginx:

1. Entrá por SSH a tu servidor:

```bash
bash
CopiarEditar
ssh root@138.68.123.45

```

1. Abrí la configuración del sitio, por ejemplo:

```bash
bash
CopiarEditar
sudo nano /etc/nginx/sites-available/default

```

1. Asegurate que la línea del `server_name` tenga tu dominio:

```
nginx
CopiarEditar
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    location / {
        proxy_pass http://localhost:3000; # o la app que uses
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

```

1. Guardá y salí (`Ctrl+O`, `Enter`, `Ctrl+X`).
2. Reiniciá Nginx:

```bash
bash
CopiarEditar
sudo systemctl restart nginx

```

---

### ✅ Paso 5: (Opcional pero recomendado) Habilitar HTTPS con Let's Encrypt

Podés usar **Certbot** para obtener un certificado SSL gratuito:

```bash
bash
CopiarEditar
sudo apt update
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d tudominio.com -d www.tudominio.com

```

Limpiar Cache:
`docker builder prune -a`
docker system prune -a --volumes -f