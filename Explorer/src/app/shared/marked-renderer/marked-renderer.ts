import { marked } from "marked";
import { EmbedProvider } from "./embed-provider.model";

const EMBED_PROVIDERS: EmbedProvider[] = [
  // YouTube
  // Examples:
  // https://www.youtube.com/watch?v=VIDEOID
  // https://youtu.be/VIDEOID
  {
    match: /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/,
    getId: (_, match) => match[1],
    render: (id) => `
      <div style="text-align: center;">
        <iframe
          src="https://www.youtube.com/embed/${id}"
          frameborder="0"
          width="800px"
          height="450px"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      </div>
    `
  },

  // Instagram
  // Example:
  // https://www.instagram.com/p/POSTID/
  {
    match: /instagram\.com\/p\/([A-Za-z0-9_-]+)/,
    getId: (_, match) => match[1],
    render: (id) => `
      <div style="text-align: center;">
        <iframe
          src="https://www.instagram.com/p/${id}/embed/"
          frameborder="0"
          width="500px"
          height="700px"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      </div>
      
    `
  },
];


export function createMarkedRenderer(): any{
  const renderer = new marked.Renderer();

  renderer.link = function (token: any) {
    const href = token.href || '';
    const title = token.title || '';
    const text = token.text || href;
    
    if (!href) return text;

    for (const provider of EMBED_PROVIDERS) {
      const match = href.match(provider.match);
      if (match) {
        const id = provider.getId(href, match);
        return provider.render(id);
      }
    }

    const safeTitle = title ? ` title="${title}"` : '';
    return `<a href="${href}" target="_blank" rel="noopener noreferrer"${safeTitle}>${text}</a>`;
  };

  return renderer;
}
