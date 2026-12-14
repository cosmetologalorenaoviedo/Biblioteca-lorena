# Lorena Oviedo – Biblioteca Digital

Tienda de ebooks con catálogo, muestras, carrito, pago con Pagopar o transferencia,
lector protegido con marca de agua personal y panel de administración.

**Tecnología:** Next.js 15 · Supabase (base de datos, acceso por código, almacenamiento privado) · Pagopar (upay) · Vercel.

## Puesta en marcha (resumen — la guía paso a paso explica cada punto)
1. Crear proyecto en Supabase → SQL Editor → pegar `supabase/schema.sql` → Run.
2. Supabase → Authentication → Email Templates → "Magic Link": incluir `{{ .Token }}` (el código de 6 dígitos).
3. Subir esta carpeta a GitHub e importarla en Vercel.
4. Cargar en Vercel las variables de `.env.example`.
5. En Pagopar → Integrar con mi sitio web:
   - URL de respuesta: `https://TU-DOMINIO/api/pagopar/aviso`
   - URL de redireccionamiento: `https://TU-DOMINIO/pagopar/resultado/($hash)`
6. Entrar a `https://TU-DOMINIO/admin` con el correo puesto en `ADMIN_EMAILS`.

## Seguridad de los pagos
- Un pedido con Pagopar pasa a "pagado" solo si: (1) el aviso llega con firma válida
  `sha1(clave_privada + hash_pedido)` y (2) la consulta directa a Pagopar confirma `pagado: true`.
- Las transferencias solo las aprueba la administradora, después de ver el dinero acreditado.
- Los precios se recalculan siempre en el servidor.

## Protección de los ebooks
- PDF en almacenamiento privado; nunca hay enlaces públicos permanentes.
- Copia personal con nombre, CI, correo y N° de pedido en cada página.
- Lectura dentro de la plataforma con enlaces que vencen en 5 minutos.
- Descargas con enlace individual: vence en 15 minutos, máximo 3 usos.
- Ninguna web puede impedir capturas de pantalla o fotos; la marca de agua sirve para disuadir y rastrear copias.
