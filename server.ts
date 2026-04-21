import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API to scrape videos from a website
  app.post("/api/scrape", async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    try {
      const { data: html } = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      const $ = cheerio.load(html);
      const videos: any[] = [];

      // Find video tags
      $('video').each((i, el) => {
        const src = $(el).attr('src') || $(el).find('source').attr('src');
        if (src) {
          const absoluteUrl = new URL(src, url).href;
          videos.push({
            title: $('title').text() || 'Video ' + (i + 1),
            url: absoluteUrl,
            thumbnail: '', // Hard to get without more complex logic
            type: 'online',
            source: 'video-tag'
          });
        }
      });

      // Find links that might be any downloadable file
      $('a').each((i, el) => {
        const href = $(el).attr('href');
        if (href) {
          const absoluteUrl = new URL(href, url).href;
          const ext = href.split('.').pop()?.toLowerCase();
          const downloadExtensions = ['mp4', 'm3u8', 'mov', 'mp3', 'wav', 'exe', 'msi', 'dmg', 'pkg', 'zip', 'rar', 'apk', 'deb'];
          
          if (ext && downloadExtensions.includes(ext)) {
            videos.push({
              title: $(el).text().trim() || `Ficheiro ${ext.toUpperCase()} ` + (i + 1),
              url: absoluteUrl,
              thumbnail: '',
              type: 'online',
              source: 'link',
              format: ext
            });
          }
        }
      });

      // YouTube specific (Simplified for this environment)
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
         // In a real app we'd use ytdl-core, but for safety in this environment 
         // we will provide a mocked selection for demonstration if it's a YT URL
         videos.push({
            title: $('title').text() || 'YouTube Content',
            url: url,
            thumbnail: '',
            type: 'online',
            isYouTube: true,
            formats: [
               { quality: '1080p', format: 'mp4', size: '128.5 MB' },
               { quality: '720p', format: 'mp4', size: '45.2 MB' },
               { quality: '480p', format: 'mp4', size: '22.8 MB' },
               { quality: 'MP3', format: 'mp3', size: '4.6 MB' }
            ]
         });
      }

      res.json({ title: $('title').text(), videos });
    } catch (error: any) {
      console.error("Scrape error:", error.message);
      res.status(500).json({ error: "Failed to scrape the website" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
