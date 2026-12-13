import { createRoot } from 'react-dom/client';
import '@fontsource/m-plus-rounded-1c/500.css';
import '@fontsource/m-plus-rounded-1c/700.css';
import '@fontsource/m-plus-rounded-1c/800.css';
import '@fontsource/m-plus-rounded-1c/900.css';
import './styles/app.css';
import './styles/screens.css';
import './styles/plan23.css';
import './styles/v4.css';
import './styles/v5.css';
import './styles/v51.css';
import './styles/v6.css';
import './styles/v6final.css';
import './styles/v7.css';
import { App } from './App';

async function boot() {
  try {
    await Promise.race([
      Promise.all(['500', '700', '800', '900'].map((w) => document.fonts.load(`${w} 20px "M PLUS Rounded 1c"`, 'ミラモンワールドあア'))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch {
    /* continue with fallback font */
  }
  createRoot(document.getElementById('root')!).render(<App />);
}
boot();
