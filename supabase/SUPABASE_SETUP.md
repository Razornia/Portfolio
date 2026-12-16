# Conectar el portfolio con Supabase

Se hace una sola vez y lleva unos 15 minutos. Al terminar, los proyectos se cargan desde
**https://razornia.github.io/Portfolio/admin.html** (con la P en mayúscula).

Los nombres de los menús de Supabase cambian cada tanto. Si alguno no coincide, buscá el más parecido.

## 1. Crear el proyecto

Conviene que la cuenta sea **de Nacho**: es el dueño de los datos y, además, en el plan gratis
los mails para recuperar la contraseña solo les llegan a los miembros de la cuenta de Supabase.

1. Entrá a https://supabase.com y tocá **Start your project**. Se puede ingresar con GitHub.
2. Tocá **New project**.
   - **Name:** `portfolio`
   - **Database Password:** generá una y guardala. No es la contraseña del panel.
   - **Region:** São Paulo (South America).
3. Esperá un par de minutos a que termine de crearse.

## 2. Crear la base y cargar los 10 proyectos

1. En el menú, entrá a **SQL Editor** y abrí una consulta nueva.
2. Pegá todo el contenido de `schema.sql` y tocá **Run**. Tiene que decir *Success*.
   Si aparece un aviso porque el archivo elimina políticas, es normal: las vuelve a crear enseguida.
3. Abrí otra consulta, pegá todo `seed.sql` y tocá **Run**.
4. Abrí otra más, pegá todo `actualizacion-1.sql` y tocá **Run**. Suma las categorías, el perfil y el CV.
5. Para comprobarlo: en **Table Editor**, `projects` tiene que tener 10 filas, `categories` 4 y `site_profile` 1.

## 3. Cerrar el registro y crear el usuario

1. En **Authentication → Sign In / Providers**, desactivá **Allow new users to sign up** y guardá.
   Así nadie más puede crearse una cuenta.
2. En **Authentication → Users → Add user → Create new user**:
   - el email de Nacho;
   - una contraseña larga, que elija y escriba él;
   - **Auto Confirm User** activado.

## 4. Darle permiso de administrador

En **SQL Editor**, ejecutá esto cambiando el email por el del paso anterior:

```sql
insert into public.admins (user_id)
select id from auth.users where email = lower('EMAIL_DE_NACHO')
on conflict do nothing
returning user_id;
```

Tiene que devolver una fila. Si no devuelve ninguna, el email no coincide con el del usuario creado
(o ya tenía permiso).

## 5. Conectar la web

1. Copiá estos dos datos:
   - **Project URL** (`https://….supabase.co`): está en el botón **Connect**, arriba, o en **Settings → Data API**.
   - **Publishable key** (empieza con `sb_publishable_`): está en **Settings → API Keys**.
     Si el proyecto solo muestra las claves anteriores, usá la **anon public**.
2. Pegalos en `supabase-config.js`, que está en la carpeta principal:

```js
const SUPABASE_URL = "https://abcdefgh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_...";
```

La clave publishable se puede ver en la web sin problema: lo que protege los datos son los permisos
de `schema.sql`. **Nunca** pegues la clave `secret` ni la `service_role`: dan acceso total.

3. En `index.html` y `admin.html`, cambiá `supabase-config.js?v=1` por `?v=2` para que los navegadores
   no usen la versión guardada.
4. Subí los cambios a GitHub.

## 6. Direcciones permitidas

En **Authentication → URL Configuration**:

- **Site URL:** `https://razornia.github.io/Portfolio/admin.html`
- **Redirect URLs → Add URL:** `https://razornia.github.io/Portfolio/**`

Hace falta para que funcione el enlace de "Olvidé mi contraseña".

## 7. Probar

1. Entrá al panel, editá un proyecto y guardá. El cambio tiene que verse al recargar la web.
2. Creá uno de prueba como **Borrador oculto**: no tiene que aparecer en la web. Después eliminalo.

## Si la base ya estaba funcionando

Para sumar las categorías, el perfil y el CV a una base creada antes, alcanza con ejecutar `actualizacion-1.sql`
en **SQL Editor**. No toca los proyectos cargados. Hasta que se ejecute, la web y el listado de proyectos funcionan
igual que antes, y las secciones **Perfil y CV** y **Categorías** avisan que falta este paso.

---

## Para tener en cuenta

**El plan gratis se pausa por falta de uso.** Si el proyecto tiene poca actividad durante una semana, Supabase
lo puede pausar; avisa antes por mail. Mientras está en pausa, la web muestra los **10 proyectos originales**
(la copia de respaldo de `script.js`) y el panel no anda. Se reactiva desde supabase.com con **Restore project**.
Hay 90 días para hacerlo: después ya no se puede recuperar desde ahí. El plan pago no se pausa.

**Espacio.** El plan gratis incluye alrededor de 1 GB de archivos. El panel achica las fotos antes de subirlas,
así que alcanza para cientos de imágenes. Los límites vigentes están en https://supabase.com/pricing.

**Copia de seguridad.** El plan gratis no la incluye. En el panel, la sección **Copia** descarga un ZIP con todos los
textos, las imágenes, las categorías, el perfil y el CV. Conviene bajar una cada vez que se cargan proyectos nuevos.
El ZIP sirve para guardar y consultar: el panel no tiene un botón para volver a cargarlo.

**Si la web no muestra un cambio:** recargá la página. Si sigue igual, abrí la consola del navegador: si dice
*"Supabase no respondió"*, revisá que el proyecto no esté en pausa y que los datos del paso 5 estén bien.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `supabase/schema.sql` | Crea la tabla, los permisos y la carpeta de imágenes. Se puede volver a ejecutar. |
| `supabase/seed.sql` | Carga los 10 proyectos originales. |
| `supabase/actualizacion-1.sql` | Suma categorías, perfil y CV editables. Se puede volver a ejecutar. |
| `supabase-config.js` | Dirección y clave pública del proyecto. |
| `admin.html`, `admin.css`, `admin.js` | El panel. |
