# Dominican AI Battle Arena

Arena local para comparar modelos de lenguaje lado a lado usando los **90 retos del Dominican AI Benchmark**.

- Interfaz React/Vite en `ui/` (personalizada para el benchmark dominicano).
- Servidor local en Node.js en `src/server.cjs` (sirve la UI, lista modelos y transmite respuestas por streaming).
- Sin framework ACC, sin sandboxes de repositorios: cada batalla envía el prompt del reto dominicano a los modelos elegidos.

## Uso

```bash
cd dominican-battle-arena/ui
npm install
npm run build

cd ../..
node dominican-battle-arena/src/index.cjs
```

Abre `http://127.0.0.1:4317`.

1. Configura las API keys de tus proveedores (se guardan solo en tu navegador).
2. Elige dos modelos (Modelo A y Modelo B).
3. Selecciona uno o varios retos dominicanos.
4. Corre la batalla y compara respuestas, tiempos, TTFT y costo estimado.

El historial y los reportes se guardan localmente en `runs/arena-reports/`.
