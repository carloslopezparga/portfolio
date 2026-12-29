/** Lo que se apunta en la visita cuando el equipo no llega: desde ahí, imágenes. */
export const KEY = "v2:fotos";

/**
 * ¿Hay una gráfica de verdad? Algunas las hace el procesador, y no todas lo confiesan: se las conoce por el nombre.
 * Se pregunta nada más pintar la página, en un script de la cabecera (app/v2/[lang]/layout.tsx), que lleva escrita esta misma
 * función: por eso no puede usar nada de fuera.
 */
export function graphics(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    let name = String(gl.getParameter(gl.RENDERER));
    const more = /^webkit/i.test(name) && gl.getExtension("WEBGL_debug_renderer_info");
    if (more) name = String(gl.getParameter(more.UNMASKED_RENDERER_WEBGL));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|basic render|software/i.test(name);
  } catch {
    return false;
  }
}
