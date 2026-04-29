import React, { useState, useEffect } from 'react';
import { 
  Zap,
  Globe,
  Smile,
  Newspaper, 
  TrendingUp, 
  Cpu, 
  Briefcase, 
  FlaskConical, 
  Trophy, 
  Car, 
  Bike,
  Cloud,
  Thermometer,
  ExternalLink,
  X,
  ChevronRight,
  RefreshCw,
  MapPin,
  Clock,
  Bookmark,
  BookmarkCheck,
  Sun,
  Moon,
  ShieldCheck,
  AlertCircle,
  Radio,
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  Volume2,
  Share2,
  Video
} from 'lucide-react';

// --- Constants & Types ---

const CATEGORY_FILTERS: Record<string, { require: string[] }> = {
  cars: {
    require: ["car","cars","auto","automotive","vehicle","vehicles","suv","sedan","coupe","tesla","bmw","mercedes","audi","ford","toyota","formula 1","f1","gp"]
  },
  tech: {
    require: ["tech","technology","ai","artificial intelligence","software","hardware","app","apps","startup","device","gadget","apple","google","microsoft","iphone","android"]
  },
  motos: {
    require: ["motorcycle","motorcycles","moto","motorbike","bike","rider","harley","kawasaki","yamaha","suzuki","ducati","triumph","ktm","motogp"]
  },
  sports: {
    require: ["sport","sports","football","soccer","basketball","tennis","golf","nba","nfl","premier league","champions league","transfer","goal","score","match"]
  },
  crypto: {
    require: ["bitcoin","btc","ethereum","eth","crypto","cryptocurrency","blockchain","defi","nft","altcoin","binance","coinbase","solana"]
  },
  business: {
    require: ["business","company","corporate","startup","market","economy","economic","finance","financial","bank","stock","stocks","invest","ceo","ipo"]
  },
  stocks: {
    require: ["stock","stocks","share","shares","market","nasdaq","dow","sp500","invest","etf","earnings","dividend","fed","inflation"]
  },
  science: {
    require: ["science","scientific","scientist","research","discovery","experiment","lab","biology","gene","dna","physics","quantum","space","nasa","planet","universe"]
  }
};

const TRUSTED_SOURCES: Record<string, string[]> = {
  football: ["premier league","champions league","uefa","sky sports football","la liga","goal"],
};

const WORLD_REGIONS = [
  { id:"world",    label:"🌐 All World",    short:"All" },
  { id:"europe",   label:"🇪🇺 Europe",      short:"EU" },
  { id:"asia",     label:"🌏 Asia",         short:"Asia" },
  { id:"americas", label:"🌎 Americas",     short:"Amer" },
  { id:"mideast",  label:"🕌 Middle East",  short:"ME" },
];

const MEDIA_SECTIONS = [
  { id:"video",    label:"📺 Live Video", short:"Video" },
  { id:"radio",    label:"📻 Live Radio", short:"Radio" },
  { id:"podcasts", label:"🎙 Podcasts",   short:"Pods"  },
];

const BUSINESS_SECTIONS = [
  { id:"business", label:"📊 Business", short:"News" },
  { id:"stocks",   label:"📈 Stocks",   short:"Stocks" },
  { id:"crypto",   label:"₿ Crypto",   short:"Crypto" },
];

const SPORTS_SECTIONS = [
  { id:"sports",     label:"🏆 All Sports",  short:"All" },
  { id:"football",   label:"⚽ Football",    short:"Football" },
];

const VIBE_SECTIONS = [
  { id:"goodnews", label:"😊 Good News", short:"Good" },
  { id:"funny",    label:"😂 Funny",     short:"Funny" },
  { id:"weird",    label:"🌀 Weird",     short:"Weird" },
];

function passesFilter(article: any, category: string) {
  const filter = CATEGORY_FILTERS[category];
  if (!filter) return true;

  const sourceLower = (article.author || article.source || "").toLowerCase();
  const trusted = TRUSTED_SOURCES[category] || [];
  if (trusted.some(t => sourceLower.includes(t))) return true;

  const text = ((article.title || "") + " " + (article.description || "") + " " + sourceLower).toLowerCase();
  return filter.require.some(kw => text.includes(kw));
}
import { motion, AnimatePresence } from 'motion/react';

// --- Constants & Types ---

const RSS_SOURCES: Record<string, string[]> = {
  top:      ["https://feeds.bbci.co.uk/news/rss.xml","https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml","https://www.theguardian.com/world/rss"],
  world:    ["https://feeds.bbci.co.uk/news/world/rss.xml","https://www.aljazeera.com/xml/rss/all.xml","https://www.theguardian.com/world/rss"],
  europe:   ["https://feeds.bbci.co.uk/news/world/europe/rss.xml","https://rss.dw.com/xml/rss-en-eu","https://feeds.thelocal.com/rss/es","https://feeds.thelocal.com/rss/fr","https://feeds.thelocal.com/rss/it","https://feeds.bbci.co.uk/news/uk/rss.xml","https://www.theguardian.com/uk/rss"],
  americas: ["https://feeds.bbci.co.uk/news/world/us_and_canada/rss.xml","https://rss.nytimes.com/services/xml/rss/nyt/US.xml","https://feeds.bbci.co.uk/news/world/latin_america/rss.xml","https://en.mercopress.com/rss","https://en.mercopress.com/rss/brazil","https://en.mercopress.com/rss/argentina","https://latinamericanpost.com/feed"],
  asia:     ["https://feeds.bbci.co.uk/news/world/asia/rss.xml","https://www.scmp.com/rss/91/feed","https://thediplomat.com/feed","https://feeds.bbci.co.uk/news/world/asia/china/rss.xml","https://feeds.bbci.co.uk/news/world/asia/india/rss.xml","https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=19832390","https://www.japantimes.co.jp/feed/","https://www3.nhk.or.jp/rss/news/cat0.xml","https://www.koreatimes.co.kr/www/rss/rss.xml", "https://www.channelnewsasia.com/rssfeeds/8395986",],
  mideast:  ["https://feeds.bbci.co.uk/news/world/middle_east/rss.xml","https://www.aljazeera.com/xml/rss/all.xml"],
  tech:     ["https://techcrunch.com/feed/","https://www.wired.com/feed/rss","https://feeds.arstechnica.com/arstechnica/index","https://www.theverge.com/rss/tech/index.xml","https://www.engadget.com/rss.xml","https://www.theguardian.com/us/technology/rss","https://www.tomshardware.com/feeds/all"],
  business: ["https://feeds.bbci.co.uk/news/business/rss.xml","https://rss.nytimes.com/services/xml/rss/nyt/Business.xml","https://www.theguardian.com/business/rss","https://www.cnbc.com/id/10001147/device/rss/rss.html"],
  science:  ["https://feeds.bbci.co.uk/news/science_and_environment/rss.xml","https://rss.nytimes.com/services/xml/rss/nyt/Science.xml","https://www.sciencedaily.com/rss/top.xml","https://www.nature.com/nature.rss"],
  sports:   ["https://feeds.bbci.co.uk/sport/rss.xml","https://www.theguardian.com/sport/rss","https://feeds.bbci.co.uk/sport/football/rss.xml"],
  football: [
    "https://feeds.bbci.co.uk/sport/football/rss.xml",
    "https://www.theguardian.com/football/rss",
    "https://feeds.bbci.co.uk/sport/football/premier-league/rss.xml",
    "https://feeds.bbci.co.uk/sport/football/european/rss.xml",
    "https://www.marca.com/rss/futbol/primera-division.xml",
    "https://www.skysports.com/rss/12040",
  ],
  cars:     ["https://www.motor1.com/rss/news/all/","https://www.autocar.co.uk/rss","https://electrek.co/feed/","https://www.racefans.net/feed/"],
  motos:    ["https://www.motorcycledaily.com/feed","https://www.rideapart.com/rss/articles/all","https://www.webbikeworld.com/feed"],
  stocks:   ["https://feeds.bbci.co.uk/news/business/rss.xml","https://rss.nytimes.com/services/xml/rss/nyt/Business.xml","https://www.theguardian.com/business/rss"],
  crypto:   ["https://cointelegraph.com/rss","https://crypto.news/feed","https://news.bitcoin.com/feed"],
  goodnews: ["https://www.goodnewsnetwork.org/feed/","https://www.positive.news/feed/"],
  funny:    ["https://www.boredpanda.com/feed/","https://feeds.feedburner.com/TheOnion","https://www.oddee.com/feed/"],
  weird:    ["https://www.odditycentral.com/feed","https://www.atlasobscura.com/feeds/latest","https://www.mentalfloss.com/rss"],
};

const CATEGORIES = [
  { id:"top",      label:"Top",         short:"Top",   icon:<Zap className="w-5 h-5" /> },
  { id:"world",    label:"World",       short:"World", icon:<Globe className="w-5 h-5" /> },
  { id:"tech",     label:"Tech",        short:"Tech",  icon:<Cpu className="w-5 h-5" /> },
  { id:"business", label:"Business",    short:"Biz",   icon:<Briefcase className="w-5 h-5" /> },
  { id:"science",  label:"Science",     short:"Sci",   icon:<FlaskConical className="w-5 h-5" /> },
  { id:"sports",   label:"Sports",      short:"Sport", icon:<Trophy className="w-5 h-5" /> },
  { id:"cars",     label:"Cars",        short:"Cars",  icon:<Car className="w-5 h-5" /> },
  { id:"motos",    label:"Motos",       short:"Motos", icon:<Bike className="w-5 h-5" /> },
  { id:"vibe",     label:"Vibe",        short:"Vibe",  icon:<Smile className="w-5 h-5" /> },
  { id:"live",     label:"Media",       short:"Media", icon:<Newspaper className="w-5 h-5" /> },
];

const YOUTUBE_SOURCES: Record<string, string[]> = {
  live:     ["UCnUYZLuoy1rq1aVMwx4aTzw","UCNye-wNBqNL5ZzHSJj3l8Bg","UCknLrEdhRCp1aegoMqRaCZg","UCupvZG-5ko_eiXAupbDfxWw"],
  top:      ["UCnUYZLuoy1rq1aVMwx4aTzw","UCNye-wNBqNL5ZzHSJj3l8Bg"],
  world:    ["UCNye-wNBqNL5ZzHSJj3l8Bg","UCknLrEdhRCp1aegoMqRaCZg"],
  europe:   ["UCknLrEdhRCp1aegoMqRaCZg"],
  asia:     ["UCNye-wNBqNL5ZzHSJj3l8Bg"],
  americas: ["UCnUYZLuoy1rq1aVMwx4aTzw"],
  mideast:  ["UCNye-wNBqNL5ZzHSJj3l8Bg"],
  tech:     ["UCBJycsmduvYEL83R_U4JriQ","UCXuqSBlHAE6Xw-yeJA0Tunw"],
  business: ["UCvJJ_dzjViJCoLf5uKUTwoA"],
  science:  ["UCZYTClx2T1of7BRZ86-8fow","UC7DdEm33SyaTDtWYGO2CwdA"],
  sports:   ["UCqZQlzSHbVJrwrn5XvzrzcA","UC1QLLgrGrpTqpad0zJB4Tsg"],
  football: ["UCqZQlzSHbVJrwrn5XvzrzcA", "UCnSj7U62wodgrNaKan6ee0A", "UC1QLLgrGrpTqpad0zJB4Tsg", "UCPIycc6GXKVBECHOSFBSg"],
  cars:     ["UCjOl2AUblVmg2rA_cRgZkFg","UCUhFaUpnq31m6TNX2VKVSVA","UCP3zorCFfVFSGIPUFJziFqA","UCetze5KM-rMmzBP0HlMN0iKw"],
  motos:    ["UCB_cdRhIDhlavY2I5URSC7g","UCMkMkYwBjSxAaxEBdQBxl5Q","UCpfBFKpvBpbv7OEzCi8YVWQ","UC_CjHSEYBFGcuL9Sj-AhVIg"],
  stocks:   ["UCvJJ_dzjViJCoLf5uKUTwoA"],
  crypto:   ["UCCatR7nWbYrkVXdxXb4cGXw","UCYP7pHJAN4pOHb62F2p3eRQ"],
  goodnews: ["UCY1kMZp36IQSyNx_9h4mpCg", "UCPIycc6GXKVBECHOSFBSg", "UCX6OQ3DkcsbYNE6H8uQQuVA", "UC4BGHU6j0sTBm_3bvVaVNFw"],
  funny:    ["UCPDis9pjXuqyI7RYLJ-TTSA", "UCdC0An4ZPNr_YiFiYoVbwaw", "UC4BGHU6j0sTBm_3bvVaVNFw", "UCKqH_9mk1waLgBiL2vT5b9g"],
};

const RADIO_STATIONS = [
  { id:"bbc",      name:"BBC World Service",  country:"🇬🇧", genre:"Global News",   url:"https://stream.live.vc.bbcmedia.co.uk/bbc_world_service" },
  { id:"npr",      name:"NPR News",           country:"🇺🇸", genre:"US News",       url:"https://npr-ice.streamguys1.com/live.mp3" },
  { id:"rfi",      name:"RFI English",        country:"🇫🇷", genre:"World News",    url:"https://rfi-enlaces.akacast.akamaistream.net/7/422/470324/v1/gnmedia.akacast.akamaistream.net/rfi_anglais" },
  { id:"dw",       name:"DW Radio English",   country:"🇩🇪", genre:"World News",    url:"https://icecast.walmradio.com:8443/classic" },
  { id:"alj",      name:"Al Jazeera Radio",   country:"🇶🇦", genre:"World News",    url:"https://live-hls-web-aja.getaj.net/AJA/index.m3u8" },
];

const PODCAST_FEEDS = [
  "https://feeds.npr.org/510318/podcast.xml",
  "https://podcasts.files.bbci.co.uk/p02nq0gn.rss",
  "https://feeds.npr.org/500005/podcast.xml",
  "https://feeds.feedburner.com/TEDTalks_audio",
];

const MEDIA_BIAS: Record<string, { rating: string; label: string }> = {
  "BBC News":{ rating:"C",label:"Centre" },"Reuters":{ rating:"C",label:"Centre" },
  "New York Times":{ rating:"LC",label:"Lean Left" },"The Guardian":{ rating:"LC",label:"Lean Left" },
  "Sky News":{ rating:"RC",label:"Lean Right" },"Al Jazeera English":{ rating:"LC",label:"Lean Left" },
  "TechCrunch":{ rating:"LC",label:"Lean Left" },"Wired":{ rating:"LC",label:"Lean Left" },
  "CNBC":{ rating:"RC",label:"Lean Right" },"NPR":{ rating:"LC",label:"Lean Left" },
};

const BIAS_STYLE: Record<string, { color: string; label: string }> = {
  L: { color:"#3b82f6", label:"Left" },
  LC:{ color:"#60a5fa", label:"Lean Left" },
  C: { color:"#9ca3af", label:"Centre" },
  RC:{ color:"#fb923c", label:"Lean Right" },
  R: { color:"#ef4444", label:"Right" },
};

const COUNTRY_KEYWORDS = [
  { flag:"🇺🇸", words:["us","usa","america","american","washington","trump","biden"] },
  { flag:"🇬🇧", words:["uk","britain","british","england","london"] },
  { flag:"🇨🇳", words:["china","chinese","beijing"] },
  { flag:"🇷🇺", words:["russia","russian","moscow","putin"] },
  { flag:"🇩🇪", words:["germany","german","berlin"] },
  { flag:"🇫🇷", words:["france","french","paris"] },
  { flag:"🇮🇱", words:["israel","israeli","netanyahu","idf"] },
  { flag:"🇺🇦", words:["ukraine","ukrainian","kyiv","zelensky"] },
];

interface NewsItem {
  title: string;
  pubDate: string;
  link: string;
  guid: string;
  author: string;
  thumbnail: string;
  description: string;
  content: string;
  source?: string;
  bias?: { rating: string; label: string };
  flag?: string;
  extractedContent?: {
    title: string;
    content: string;
    excerpt: string;
    byline: string;
    siteName: string;
  };
}

interface WeatherData {
  temp: number;
  condition: string;
  city?: string;
}

// --- Helpers ---

const getBias = (sourceName: string) => {
  const name = sourceName.toLowerCase();
  for (const [key, value] of Object.entries(MEDIA_BIAS)) {
    if (name.includes(key.toLowerCase())) return value;
  }
  return null;
};

const detectCountryFlag = (text: string) => {
  const content = text.toLowerCase();
  for (const { flag, words } of COUNTRY_KEYWORDS) {
    if (words.some(word => content.includes(word))) return flag;
  }
  return null;
};

// --- Components ---

const GDPRBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('gdpr-consent');
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const accept = () => {
    localStorage.setItem('gdpr-consent', 'accepted');
    setShow(false);
  };

  if (!show) return null;

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-[60] bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 p-4 shadow-2xl"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-blue-600 shrink-0" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            We use cookies to enhance your experience. By continuing to visit this site you agree to our use of cookies. 
            <span className="underline ml-1 cursor-pointer">Learn More</span>
          </p>
        </div>
        <button 
          onClick={accept}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm transition-colors whitespace-nowrap"
        >
          Accept Tracking
        </button>
      </div>
    </motion.div>
  );
};

const AdPlaceholder = ({ type = 'sidebar' }: { type?: 'sidebar' | 'in-feed' | 'modal' }) => {
  return (
    <div className={`
      bg-gray-50 dark:bg-slate-800/50 border border-dashed border-gray-200 dark:border-slate-700 rounded-xl flex flex-col items-center justify-center p-6 text-center
      ${type === 'sidebar' ? 'min-h-[300px]' : ''}
      ${type === 'in-feed' ? 'min-h-[150px]' : ''}
      ${type === 'modal' ? 'my-8 min-h-[200px]' : ''}
    `}>
      <AlertCircle className="w-8 h-8 text-gray-300 mb-2" />
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Advertisement Portfolio</span>
      <p className="text-xs text-gray-400 mt-1 italic">Google AdSense Placement Holder</p>
    </div>
  );
};

const BreakingNewsBanner = ({ headline }: { headline: string | null }) => {
  if (!headline) return null;

  return (
    <div className="bg-red-600 text-white overflow-hidden py-2 px-4 shadow-sm z-50">
      <div className="max-w-7xl mx-auto flex items-center gap-4">
        <div className="flex items-center gap-2 shrink-0 bg-white/10 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
          </span>
          Live
        </div>
        <div className="flex-1 whitespace-nowrap overflow-hidden">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: '-100%' }}
            transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
            className="text-sm font-medium inline-block"
          >
            BREAKING: {headline} &nbsp;&bull;&nbsp; {headline} &nbsp;&bull;&nbsp; {headline}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

const WeatherWidget = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );
        const data = await res.json();
        
        setWeather({
          temp: Math.round(data.current_weather.temperature),
          condition: data.current_weather.weathercode.toString() // Simplified for demo
        });
      } catch (err) {
        console.error('Weather fetch error:', err);
      } finally {
        setLoading(false);
      }
    });
  }, []);

  if (loading) return <div className="h-12 w-24 bg-gray-100 animate-pulse rounded-md"></div>;
  if (!weather) return null;

  return (
    <div className="flex items-center gap-3 bg-white border border-gray-100 rounded-lg px-4 py-2 shadow-sm">
      <div className="bg-blue-50 p-2 rounded-full text-blue-600">
        <Cloud className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-tighter">Current</p>
        <div className="flex items-center gap-1">
          <span className="text-lg font-bold text-gray-900">{weather.temp}°C</span>
          <span className="text-xs text-gray-400 font-mono">CLD</span>
        </div>
      </div>
    </div>
  );
};

export default function NewsApp() {
  const [activeCategory, setActiveCategory] = useState<string>('top');
  const [activeRegion, setActiveRegion] = useState("world");
  const [activeMediaSection, setActiveMediaSection] = useState("video");
  const [activeBusinessSection, setActiveBusinessSection] = useState("business");
  const [activeSportsSection, setActiveSportsSection] = useState("sports");
  const [activeVibeSection, setActiveVibeSection] = useState("goodnews");
  
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [nowPlaying, setNowPlaying] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalArticle, setModalArticle] = useState<NewsItem | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Persistence logic for Theme & Bookmarks
  useEffect(() => {
    const savedBookmarks = localStorage.getItem('np-bookmarks');
    if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));

    const savedTheme = localStorage.getItem('np-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  useEffect(() => {
    const fetchExtractedContent = async () => {
      if (!modalArticle || modalArticle.extractedContent) return;

      setExtracting(true);
      try {
        const response = await fetch(`/api/extract?url=${encodeURIComponent(modalArticle.link)}`);
        const data = await response.json();
        
        if (data && !data.error) {
          setModalArticle(prev => prev ? { ...prev, extractedContent: data } : null);
          // Also update the main articles list to "cache" it
          setArticles(prev => prev.map(a => a.guid === modalArticle.guid ? { ...a, extractedContent: data } : a));
        }
      } catch (err) {
        console.error('Extraction error:', err);
      } finally {
        setExtracting(false);
      }
    };

    fetchExtractedContent();
  }, [modalArticle?.guid]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('np-theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  const toggleBookmark = (article: NewsItem) => {
    const guid = article.guid;
    const newBookmarks = bookmarks.includes(guid)
      ? bookmarks.filter(id => id !== guid)
      : [...bookmarks, guid];
    
    setBookmarks(newBookmarks);
    localStorage.setItem('np-bookmarks', JSON.stringify(newBookmarks));
  };

  const fetchNews = async (category: string) => {
    setLoading(true);
    setError(null);

    // Get effective key for sub-sections
    const key = category === "world"    ? activeRegion
              : category === "business" ? activeBusinessSection
              : category === "sports"   ? activeSportsSection
              : category === "vibe"     ? activeVibeSection
              : String(category);

    try {
      if (category === "live" && activeMediaSection === "video") {
        const chanIds = YOUTUBE_SOURCES.live;
        const results = await Promise.all(chanIds.map(id => fetch(`/api/youtube?channelId=${id}`).then(r => r.json())));
        const allVids = results.flatMap(r => r.items || []);
        const sorted = allVids.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        setVideos(sorted);
        setArticles([]);
      } else if (category === "live" && (activeMediaSection === "radio" || activeMediaSection === "podcasts")) {
        // Handled by sub-views
        setArticles([]);
        setVideos([]);
      } else {
        const urls = RSS_SOURCES[key] || [];
        const fetchPromises = urls.map(url => 
          fetch(`/api/news?url=${encodeURIComponent(url)}`)
            .then(res => res.ok ? res.json() : null)
            .catch(() => null)
        );

        const results = await Promise.all(fetchPromises);
        const allItems: NewsItem[] = [];

        results.forEach(data => {
          if (data?.status === 'ok') {
            allItems.push(...data.items);
          }
        });

        // Deduplicate by title
        const seen = new Set();
        const uniqueItems = allItems.filter(item => {
          const key = item.title.toLowerCase().trim();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        // Sort by date (descending)
        const sortedItems = uniqueItems.sort((a, b) => 
          new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
        );

        // Apply filters
        const filteredItems = sortedItems.filter(item => passesFilter(item, key));
        const finalItems = filteredItems.length < 5 ? sortedItems.slice(0, 50) : filteredItems;

        // Add Bias and Flags
        const enrichedItems = finalItems.map(item => ({
          ...item,
          source: item.author || 'Press Hub',
          bias: getBias(item.author || item.source || ''),
          flag: detectCountryFlag(item.title + ' ' + (item.description || ''))
        }));

        setArticles(enrichedItems);
        
        // Also fetch a few videos for this category if available
        if (YOUTUBE_SOURCES[key]) {
           const vidRes = await fetch(`/api/youtube?channelId=${YOUTUBE_SOURCES[key][0]}&count=4`).then(r => r.json());
           setVideos(vidRes.items || []);
        } else {
           setVideos([]);
        }
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(`News service encountered an issue: ${err.message}. Please try again shortly.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(activeCategory);
  }, [activeCategory, activeRegion, activeMediaSection, activeBusinessSection, activeSportsSection, activeVibeSection]);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-[#FDFDFD] text-slate-900'} font-sans selection:bg-red-100 transition-colors duration-300`}>
      <GDPRBanner />
      {/* Header & Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40">
        <BreakingNewsBanner headline={articles[0]?.title || null} />
        
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center justify-between w-full md:w-auto">
              <div className="flex items-center gap-3">
                <div className="bg-red-600 p-2 rounded shadow-lg shadow-red-500/20">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-black italic tracking-tighter uppercase">
                  News<span className="text-red-600">Pulse</span>
                </h1>
              </div>
              <button 
                onClick={toggleTheme}
                className="md:hidden p-2 bg-gray-100 dark:bg-slate-800 rounded-full text-gray-500 dark:text-gray-400"
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2">
                <button 
                  onClick={toggleTheme}
                  className="p-2.5 bg-gray-100 dark:bg-slate-800 rounded-xl text-gray-500 dark:text-gray-400 hover:text-red-600 transition-colors"
                >
                  {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
              </div>
              <WeatherWidget />
              <div className="hidden lg:flex flex-col items-end text-xs font-mono text-gray-400">
                <div className="flex items-center gap-1 uppercase tracking-tighter">
                  <Clock className="w-3 h-3" />
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
                <p className="text-[10px]">Cloud Infrastructure: Online</p>
              </div>
            </div>
          </div>

          <div className="hidden md:block max-w-7xl mx-auto px-4 pb-1">
            <div className="flex overflow-x-auto no-scrollbar gap-1 py-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap
                    ${activeCategory === cat.id 
                      ? 'bg-gray-900 dark:bg-red-600 text-white shadow-xl shadow-gray-200 dark:shadow-red-900/10 scale-105' 
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'}
                  `}
                >
                  {cat.icon}
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Sub-section Navigation */}
        <AnimatePresence>
          {activeCategory === 'world' && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar"
            >
              <div className="max-w-7xl mx-auto px-4 flex gap-4 py-3 justify-center">
                {WORLD_REGIONS.map(r => (
                  <button key={r.id} onClick={() => setActiveRegion(r.id)} className={`text-xs font-black uppercase tracking-widest ${activeRegion === r.id ? 'text-red-600' : 'text-gray-400'}`}>
                    {r.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeCategory === 'business' && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
              <div className="max-w-7xl mx-auto px-4 flex gap-4 py-3 justify-center">
                {BUSINESS_SECTIONS.map(s => (
                  <button key={s.id} onClick={() => setActiveBusinessSection(s.id)} className={`text-xs font-black uppercase tracking-widest ${activeBusinessSection === s.id ? 'text-red-600' : 'text-gray-400'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeCategory === 'sports' && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
              <div className="max-w-7xl mx-auto px-4 flex gap-4 py-3 justify-center">
                {SPORTS_SECTIONS.map(s => (
                  <button key={s.id} onClick={() => setActiveSportsSection(s.id)} className={`text-xs font-black uppercase tracking-widest ${activeSportsSection === s.id ? 'text-red-600' : 'text-gray-400'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {activeCategory === 'vibe' && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
              <div className="max-w-7xl mx-auto px-4 flex gap-4 py-3 justify-center">
                {VIBE_SECTIONS.map(s => (
                  <button key={s.id} onClick={() => setActiveVibeSection(s.id)} className={`text-xs font-black uppercase tracking-widest ${activeVibeSection === s.id ? 'text-red-600' : 'text-gray-400'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-gray-200 dark:border-slate-800 px-2 py-3 shadow-2xl">
        <div className="flex justify-between items-center max-w-lg mx-auto">
          {CATEGORIES.slice(0, 5).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 transition-all ${
                activeCategory === cat.id ? 'text-red-600 scale-110' : 'text-gray-400'
              }`}
            >
              {React.cloneElement(cat.icon as React.ReactElement, { className: 'w-6 h-6' })}
              <span className="text-[9px] font-black uppercase tracking-tighter">{cat.short}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 pt-48 md:pt-56 pb-32">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Feed */}
          <div className="flex-1">
            <div className="flex items-baseline justify-between border-b border-gray-100 dark:border-slate-800 pb-4 mb-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-black tracking-tight">{activeCategory}</h2>
                <p className="text-gray-500 mt-1 uppercase text-[10px] font-black tracking-[0.2em] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                    Operational Intelligence / {new Date().getHours()}:00
                </p>
              </div>
              <button 
                onClick={() => fetchNews(activeCategory)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors text-gray-400 hover:text-gray-900 dark:hover:text-white"
                title="Refresh Feed"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse flex flex-col gap-4">
                    <div className="bg-gray-200 dark:bg-slate-800 h-64 rounded-3xl w-full"></div>
                    <div className="bg-gray-200 dark:bg-slate-800 h-8 w-3/4 rounded-lg"></div>
                    <div className="bg-gray-200 dark:bg-slate-800 h-4 w-full rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/10 text-red-600 p-12 rounded-3xl border border-red-100 dark:border-red-900/20 text-center">
                <p className="font-bold text-lg mb-4">{error}</p>
                <button 
                  onClick={() => fetchNews(activeCategory)}
                  className="px-8 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-500/30"
                >
                  Re-establish Connection
                </button>
              </div>
            ) : activeCategory === 'live' && activeMediaSection === 'radio' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {RADIO_STATIONS.map((station, i) => (
                  <motion.div 
                    key={station.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setNowPlaying({ ...station, type: 'radio' })}
                    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-red-600/10 text-red-600 rounded-2xl flex items-center justify-center font-bold text-xl group-hover:bg-red-600 group-hover:text-white transition-colors">
                        <Radio size={24} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{station.country} &bull; {station.genre}</p>
                        <h3 className="text-lg font-bold">{station.name}</h3>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : activeCategory === 'live' && activeMediaSection === 'podcasts' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Podcast feed fetching logic would go here, using PODCAST_FEEDS */}
                <p className="text-gray-400 col-span-full text-center py-20">Podcast integration ready. Click "Radio" for live streams.</p>
              </div>
            ) : activeCategory === 'live' && activeMediaSection === 'video' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {videos.map((vid, i) => (
                  <motion.div 
                    key={vid.videoId || i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setSelectedVideo(vid)}
                    className="group cursor-pointer"
                  >
                    <div className="relative aspect-[16/9] rounded-3xl overflow-hidden mb-4 shadow-sm group-hover:shadow-2xl transition-all duration-500">
                      <img src={vid.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={vid.title} />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                        <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center text-white shadow-2xl scale-90 group-hover:scale-100 transition-transform">
                          <Play size={32} fill="currentColor" />
                        </div>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                        {vid.channelName}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold line-clamp-2 group-hover:text-red-600 transition-colors">{vid.title}</h3>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16">
                {articles.map((article, idx) => (
                  <motion.article 
                    key={article.guid || idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="group flex flex-col items-start"
                  >
                    <div className="relative w-full aspect-[16/10] overflow-hidden rounded-3xl mb-6 shadow-sm group-hover:shadow-2xl dark:group-hover:shadow-red-900/20 transition-all duration-500 ease-out">
                      {article.thumbnail ? (
                        <img 
                          src={article.thumbnail} 
                          alt={article.title}
                          referrerPolicy="no-referrer"
                          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-1000 ease-in-out"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center">
                          <Newspaper className="w-12 h-12 text-gray-300 dark:text-slate-700" />
                        </div>
                      )}
                      
                      <div className="absolute top-4 right-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm p-2 rounded-2xl shadow-xl transition-all hover:scale-110 active:scale-95 cursor-pointer z-10" onClick={(e) => { e.stopPropagation(); toggleBookmark(article); }}>
                        {bookmarks.includes(article.guid) 
                          ? <BookmarkCheck className="w-5 h-5 text-red-600" fill="currentColor" />
                          : <Bookmark className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                        }
                      </div>

                      <div className="absolute bottom-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                        {activeCategory}
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col w-full">
                      <div className="flex items-center gap-3 text-[10px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-3">
                         <span className="flex items-center gap-1.5 flex-nowrap">
                          <Clock className="w-3.5 h-3.5 text-red-500" />
                          {new Date(article.pubDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="opacity-30">/</span>
                        <span className="text-gray-900 dark:text-gray-300 truncate max-w-[150px] flex items-center gap-1.5">
                          {article.flag && <span>{article.flag}</span>}
                          {article.author || 'Press Hub'}
                          {article.bias && (
                            <span 
                              className="w-2 h-2 rounded-full" 
                              style={{ backgroundColor: BIAS_STYLE[article.bias.rating].color }}
                              title={`${article.bias.label} Bias`}
                            />
                          )}
                        </span>
                      </div>

                      <h3 
                        onClick={() => setModalArticle(article)}
                        className="text-2xl font-bold leading-[1.2] cursor-pointer group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors line-clamp-2 mb-4"
                      >
                        {article.title}
                      </h3>

                      <p className="text-base text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed mb-6 font-medium">
                        {article.description.replace(/<[^>]*>?/gm, '').substring(0, 150)}...
                      </p>

                      <div className="mt-auto flex items-center justify-between w-full">
                        <button
                          onClick={() => setModalArticle(article)}
                          className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest group-hover:gap-4 transition-all"
                        >
                          Unlock Intelligence
                          <ChevronRight className="w-4 h-4 text-red-600" />
                        </button>
                        
                        <div className="flex gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-slate-800"></div>
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-200 dark:bg-slate-800"></div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - Monetization & Extra Info */}
          <aside className="hidden lg:flex flex-col w-80 shrink-0 gap-10">
            <div className="sticky top-56 flex flex-col gap-8">
              <AdPlaceholder type="sidebar" />
              
              <div className="bg-gray-900 dark:bg-slate-800 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <h4 className="text-xl font-bold mb-3">Newsletter</h4>
                  <p className="text-xs text-gray-400 mb-6 font-medium leading-relaxed">
                    Get the global briefing delivered to your terminal every morning.
                  </p>
                  <input 
                    type="email" 
                    placeholder="agent@agency.io" 
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm mb-4 focus:outline-none focus:border-red-500 transition-colors"
                  />
                  <button className="w-full bg-red-600 hover:bg-red-700 py-3 rounded-xl font-bold text-sm transition-colors">
                    Join Intelligence
                  </button>
                </div>
                <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-red-600/20 blur-3xl rounded-full"></div>
              </div>

              <div className="border border-gray-100 dark:border-slate-800 rounded-3xl p-6 text-gray-900 dark:text-white">
                <h4 className="text-xs font-black uppercase tracking-widest mb-6">Market Trends</h4>
                <div className="space-y-6">
                  {[
                    { label: 'Cloud-X (NASDAQ)', val: '+2.41%', up: true },
                    { label: 'Red-Signal Index', val: '-0.12%', up: false },
                    { label: 'RSS-Protocol Token', val: '+12.4%', up: true }
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tighter">{item.label}</span>
                      <span className={`text-[10px] font-black ${item.up ? 'text-green-500' : 'text-red-500'}`}>
                        {item.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-red-600 p-2 rounded shadow-lg shadow-red-500/10">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-black italic tracking-tighter uppercase">
                  News<span className="text-red-600">Pulse</span>
                </h1>
              </div>
              <p className="text-gray-400 max-w-md text-sm leading-relaxed">
                Global news, live radio, and video coverage from the world's most trusted sources. 
                Experience real-time intelligence with our RSS-powered streaming infrastructure.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-red-500">Categories</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {CATEGORIES.slice(0, 4).map(cat => (
                  <li key={cat.id} className="hover:text-white cursor-pointer transition-colors" onClick={() => setActiveCategory(cat.id)}>{cat.label}</li>
                ))}
              </ul>
            </div>
             <div>
              <h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-red-500">Live Services</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2"><MapPin className="w-3 h-3" /> Global Feeds</li>
                <li className="flex items-center gap-2 uppercase tracking-tighter text-[10px] bg-white/10 px-2 py-1 rounded w-fit text-white">System: Online</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/10 text-xs text-gray-500 flex flex-col md:flex-row justify-between gap-4">
            <p>&copy; {new Date().getFullYear()} NewsPulse Analytics Engine. All rights reserved.</p>
            <div className="flex gap-6">
              <span>Privacy Grid</span>
              <span>Secure Access</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mini Player */}
      <AnimatePresence>
        {nowPlaying && (
          <motion.div 
            initial={{ y: 100 }} 
            animate={{ y: 0 }} 
            exit={{ y: 100 }} 
            className="fixed bottom-2 left-2 right-2 md:bottom-6 md:left-auto md:right-6 md:w-96 z-50 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl p-4 md:p-6"
          >
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-red-600/20">
                <Radio className="animate-pulse" size={32} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black text-red-600 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-ping"></span>
                  Live Airwaves
                </p>
                <h4 className="text-lg font-bold truncate">{nowPlaying.name}</h4>
                <p className="text-xs text-gray-500 truncate">{nowPlaying.country} &bull; {nowPlaying.genre}</p>
              </div>
              <button 
                 onClick={() => setNowPlaying(null)}
                 className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <audio autoPlay src={nowPlaying.url} className="hidden" id="main-audio" />
            
            <div className="mt-4 flex items-center justify-center gap-6">
               <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white"><ChevronRight size={24} className="rotate-180" /></button>
               <button className="w-12 h-12 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-red-500/30 transition-all active:scale-90"><Pause size={24} fill="currentColor" /></button>
               <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white"><ChevronRight size={24} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Player Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-5xl aspect-video relative rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                 onClick={() => setSelectedVideo(null)}
                 className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-10"
              >
                <X size={24} />
              </button>
              <iframe 
                src={`https://www.youtube.com/embed/${selectedVideo.videoId}?autoplay=1`}
                className="w-full h-full border-none"
                allow="autoplay; encrypted-media"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {modalArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-gray-900/90 backdrop-blur-sm"
            onClick={() => setModalArticle(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setModalArticle(null)}
                className="absolute top-6 right-6 p-2 bg-gray-100 hover:bg-red-50 hover:text-red-600 rounded-full transition-colors z-10"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="p-8 md:p-12">
                <div className="flex items-center gap-3 text-xs font-bold text-red-600 uppercase tracking-widest mb-6">
                  {modalArticle.flag && <span className="text-lg">{modalArticle.flag}</span>}
                  {activeCategory} &bull; {new Date(modalArticle.pubDate).toLocaleDateString()}
                  {modalArticle.bias && (
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] text-white"
                      style={{ backgroundColor: BIAS_STYLE[modalArticle.bias.rating].color }}
                    >
                      {modalArticle.bias.label} Bias
                    </span>
                  )}
                </div>

                <h2 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight mb-8">
                  {modalArticle.title}
                </h2>

                <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {modalArticle.author?.[0] || 'N'}
                  </div>
                  <div>
                    <p className="text-sm font-black text-gray-900">By {modalArticle.author || 'Associated Press'}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-widest">Verified Correspondent</p>
                  </div>
                </div>

                {modalArticle.thumbnail && (
                  <img 
                    src={modalArticle.thumbnail} 
                    className="w-full rounded-2xl mb-8 shadow-lg"
                    alt={modalArticle.title}
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="prose prose-slate dark:prose-invert max-w-none mb-12">
                  {extracting ? (
                    <div className="flex flex-col gap-4 animate-pulse">
                      <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-full"></div>
                      <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-full"></div>
                      <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-3/4"></div>
                      <AdPlaceholder type="modal" />
                      <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-full"></div>
                      <div className="h-4 bg-gray-100 dark:bg-slate-800 rounded w-5/6"></div>
                    </div>
                  ) : modalArticle.extractedContent ? (
                    <>
                      <div 
                        className="text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed font-serif first-letter:text-4xl first-letter:font-black first-letter:mr-3 first-letter:float-left modal-content"
                        dangerouslySetInnerHTML={{ __html: modalArticle.extractedContent.content }} 
                      />
                      <AdPlaceholder type="modal" />
                    </>
                  ) : (
                    <>
                      <p className="text-lg md:text-2xl text-gray-700 dark:text-gray-300 leading-relaxed font-serif">
                        {modalArticle.content.replace(/<[^>]*>?/gm, '').split('. ').slice(0, 3).join('. ') + '.'}
                      </p>

                      <AdPlaceholder type="modal" />

                      <p className="text-lg md:text-xl text-gray-700 dark:text-gray-400 leading-relaxed mt-8">
                        {modalArticle.content.replace(/<[^>]*>?/gm, '').split('. ').slice(3).join('. ')}
                      </p>
                    </>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 border-t border-gray-100 pt-8">
                  <a 
                    href={modalArticle.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 bg-gray-900 text-white px-8 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
                  >
                    View Original Source <ExternalLink className="w-4 h-4" />
                  </a>
                  <button 
                    onClick={() => setModalArticle(null)}
                    className="flex-1 border border-gray-200 px-8 py-4 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                  >
                    Close Article
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
