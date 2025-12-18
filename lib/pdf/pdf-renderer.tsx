import { CatalogTemplate } from './catalog-template';
import { CatalogData } from '@/app/actions/catalog-actions';

export async function renderCatalogToHtml(data: CatalogData, baseUrl: string) {
  // Dynamically import react-dom/server to avoid Next.js build error
  // "You're importing a component that imports react-dom/server"
  const ReactDOMServer = (await import('react-dom/server')).default;

  const globalCss = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
      body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; }
      .catalog-page { width: 210mm; height: 297mm; overflow: hidden; page-break-after: always; }
    `;

  const htmlContent = ReactDOMServer.renderToStaticMarkup(
    <CatalogTemplate data={data} baseUrl={baseUrl} />
  );

  return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>${globalCss}</style>
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
            tailwind.config = {
                theme: {
                    extend: {
                        colors: {
                            border: "hsl(var(--border))",
                            input: "hsl(var(--input))",
                            ring: "hsl(var(--ring))",
                            background: "hsl(var(--background))",
                            foreground: "hsl(var(--foreground))",
                        }
                    }
                }
            }
        </script>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
}
