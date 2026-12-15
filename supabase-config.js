/* =========================================================
   Conexión con Supabase (la usan la web y el panel).
   Dónde están estos dos datos: ver supabase/SUPABASE_SETUP.md, paso 5.

   - SUPABASE_URL: la dirección del proyecto, ej. https://abcdefgh.supabase.co
   - SUPABASE_ANON_KEY: la clave PÚBLICA ("publishable", empieza con sb_publishable_,
     o la "anon" del formato anterior, que empieza con eyJ).

   Esta clave se puede publicar: lo que protege los datos son los permisos de schema.sql.
   NUNCA pegar acá la clave "secret" ni la "service_role": dan acceso total.

   Mientras queden estos textos, la web muestra los proyectos de respaldo.
   ========================================================= */
const SUPABASE_URL = "https://peclubfeortwkjeiahzk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZT2cNJ1DrbTY8MxDC3x5gQ_wGta_JL0";
