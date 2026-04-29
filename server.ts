import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import Parser from "rss-parser";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const parser = new Parser({
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'application/rss+xml, application/xml, text/xml, */*'
    },
    customFields: {
      item: [
        ['media:content', 'mediaContent', { keepArray: true }],
        ['media:thumbnail', 'mediaThumbnail'],
        ['image', 'image']
      ]
    }
  });

  // News Proxy API
  app.get("/api/news", async (req, res) => {
    const rssUrl = req.query.url as string;
    if (!rssUrl) return res.status(400).json({ status: "error", message: "Missing URL" });

    console.log(`[NewsProxy] Fetching: ${rssUrl}`);

    try {
      const feed = await parser.parseURL(rssUrl);
      res.json({
        status: "ok",
        items: feed.items.map(item => {
          // Extract thumbnail from common RSS extensions or internal content
          let thumbnail = "";

          if (item.enclosure?.url) {
            thumbnail = item.enclosure.url;
          } else if ((item as any).mediaThumbnail?.$?.url) {
            thumbnail = (item as any).mediaThumbnail.$.url;
          } else if ((item as any).mediaContent) {
            const media = (item as any).mediaContent;
            if (Array.isArray(media) && media.length > 0) {
              thumbnail = media[0].$?.url || "";
            } else if (media.$?.url) {
              thumbnail = media.$.url;
            }
          } else if ((item as any).image) {
            thumbnail = typeof (item as any).image === 'string' ? (item as any).image : (item as any).image.url || "";
          }
          
          if (!thumbnail && (item.content || item.contentSnippet)) {
            const content = item.content || item.contentSnippet || "";
            const imgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
            if (imgMatch) {
              thumbnail = imgMatch[1];
            }
          }

          return {
            title: item.title,
            pubDate: item.pubDate || item.isoDate,
            link: item.link,
            guid: item.guid || item.link,
            author: item.creator || (item as any).author,
            thumbnail: thumbnail,
            description: item.contentSnippet || item.content || "",
            content: item.content || "",
          };
        })
      });
    } catch (error: any) {
      console.error(`[NewsProxy] Error fetching ${rssUrl}:`, error.message);
      
      const isXmlError = error.message.includes('Non-whitespace before first tag');
      const message = error.message.includes('404') 
        ? "The news source returned a 404 error. The feed URL might have changed."
        : isXmlError 
          ? "The source returned an invalid format (likely HTML instead of RSS)."
          : error.message;
          
      res.status(isXmlError ? 422 : 500).json({ status: "error", message });
    }
  });

  // Youtube Proxy API
  app.get("/api/youtube", async (req, res) => {
    const channelId = req.query.channelId as string;
    const count = parseInt(req.query.count as string || "10");

    if (!channelId) return res.status(400).json({ error: "Missing channelId" });

    try {
      const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
      const response = await axios.get(feedUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; RSS reader)",
          "Accept": "application/atom+xml, application/xml, text/xml, */*",
        },
      });

      const dom = new JSDOM(response.data, { contentType: "text/xml" });
      const document = dom.window.document;
      const entries = Array.from(document.querySelectorAll("entry")).slice(0, count);
      const channelName = document.querySelector("title")?.textContent || "YouTube";

      const items = entries.map(entry => {
        const videoId = entry.querySelector("videoId")?.textContent || 
                       entry.querySelector("yt\\:videoId")?.textContent || "";
        const title = entry.querySelector("title")?.textContent || "";
        const publishedAt = entry.querySelector("published")?.textContent || 
                           entry.querySelector("updated")?.textContent || "";
        const description = entry.querySelector("media\\:description")?.textContent || 
                           entry.querySelector("description")?.textContent || "";
        const thumbnail = entry.querySelector("media\\:thumbnail")?.getAttribute("url") || 
                         `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

        return {
          videoId,
          title,
          description: description.slice(0, 200),
          thumbnail,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          channelName,
          publishedAt,
        };
      });

      res.json({ items });
    } catch (error: any) {
      console.error(`[YoutubeProxy] Error fetching channel ${channelId}:`, error.message);
      const status = error.response?.status || 500;
      const message = status === 404 ? "YouTube channel feed not found. Check the channel ID." : error.message;
      res.status(status).json({ error: message, items: [] });
    }
  });

  // Podcast Proxy API
  app.get("/api/podcast", async (req, res) => {
    const feedUrl = req.query.url as string;
    if (!feedUrl) return res.status(400).json({ error: "Missing url" });

    try {
      const response = await axios.get(feedUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; TheBrief/1.0)",
          "Accept": "application/rss+xml, application/xml, text/xml, */*",
        },
        timeout: 10000,
      });

      const dom = new JSDOM(response.data, { contentType: "text/xml" });
      const doc = dom.window.document;
      const channel = doc.querySelector("channel");
      const podcastTitle = channel?.querySelector("title")?.textContent || new URL(feedUrl).hostname;
      
      const itunesImg = channel?.querySelector("itunes\\:image")?.getAttribute("href");
      const imageUrl = channel?.querySelector("image > url")?.textContent || itunesImg || "";

      const items = Array.from(doc.querySelectorAll("item"));
      let episode = null;

      for (const item of items) {
        const enclosure = item.querySelector("enclosure");
        const encUrl = enclosure?.getAttribute("url");
        const encType = enclosure?.getAttribute("type");

        if (encUrl) {
          episode = {
            podcast: podcastTitle,
            title: item.querySelector("title")?.textContent || podcastTitle,
            description: (item.querySelector("description")?.textContent || "").replace(/<[^>]*>/g, "").slice(0, 250),
            mp3: encUrl,
            duration: item.querySelector("itunes\\:duration")?.textContent || "",
            publishedAt: item.querySelector("pubDate")?.textContent || new Date().toISOString(),
            image: imageUrl,
            guid: item.querySelector("guid")?.textContent || encUrl,
          };
          break; // latest episode
        }
      }

      if (!episode) return res.status(404).json({ error: "No audio episode found" });
      res.json(episode);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Extraction API Route
  app.get("/api/extract", async (req, res) => {
    const url = req.query.url as string;

    if (!url) {
      return res.status(400).json({ error: "URL parameter is required" });
    }

    try {
      const response = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        },
        timeout: 10000,
        validateStatus: (status) => status < 500, 
      });

      if (response.status === 404) {
        return res.status(404).json({ error: "Source article not found (404)" });
      }

      const dom = new JSDOM(response.data, { url });
      const reader = new Readability(dom.window.document);
      const article = reader.parse();

      if (!article) {
        throw new Error("Readability failed to parse valid article structure");
      }

      // Metadata extraction fallback similar to extract.js
      const doc = dom.window.document;
      const getMeta = (name: string) => {
        return doc.querySelector(`meta[property="og:${name}"]`)?.getAttribute("content") ||
               doc.querySelector(`meta[name="${name}"]`)?.getAttribute("content");
      };

      res.json({
        title: article.title,
        content: article.content,
        text: article.textContent,
        excerpt: article.excerpt,
        byline: article.byline || getMeta("author"),
        siteName: article.siteName || getMeta("site_name") || new URL(url).hostname.replace("www.", ""),
        image: getMeta("image") || getMeta("image:url") || null,
        date: getMeta("article:published_time") || null
      });
    } catch (error: any) {
      console.error("[ExtractProxy] Error:", error.message);
      res.status(500).json({ 
        error: "Content extraction failed", 
        message: error.message 
      });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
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
