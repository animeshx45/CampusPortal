import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, ListVideo, Play, Search } from 'lucide-react';

const CATEGORIES = ['All', 'DSA & Coding', 'System Design', 'Core CS', 'Web Dev', 'Aptitude & HR'];

const PLAYLIST_RESOURCES = [
  {
    id: 'java-dsa',
    subject: 'Java + DSA',
    title: 'DSA In Java | Complete Java & DSA Course',
    channel: 'GeeksforGeeks · Raghav Garg',
    category: 'DSA & Coding',
    url: 'https://www.youtube.com/playlist?list=PLqM7alHXFySGwOTADxwHrgH8m_XpgrB-k',
    thumbnail: 'https://i.ytimg.com/vi/m3fg2PRY1u4/hqdefault.jpg',
  },
  {
    id: 'cpp-dsa',
    subject: 'C++ + DSA',
    title: "Striver's A2Z DSA Course | Placements Playlist",
    channel: 'Striver (take U forward)',
    category: 'DSA & Coding',
    url: 'https://www.youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz',
    thumbnail: 'https://i.ytimg.com/vi/0bHoB32fuj0/hqdefault.jpg',
  },
  {
    id: 'c-prog',
    subject: 'C Programming',
    title: 'C Language Tutorials In Hindi',
    channel: 'CodeWithHarry',
    category: 'DSA & Coding',
    url: 'https://www.youtube.com/playlist?list=PLu0W_9lII9aiXlHcLx-mDH1Qul38wD3aR',
    thumbnail: 'https://i.ytimg.com/vi/7Dh73z3icd8/hqdefault.jpg',
  },
  {
    id: 'python',
    subject: 'Python',
    title: 'Python Programming Tutorials',
    channel: 'freeCodeCamp',
    category: 'DSA & Coding',
    url: 'https://www.youtube.com/playlist?list=PLWKjhJtqVAbnqBxcdjVGgT3uVR10bzTEB',
    thumbnail: 'https://i.ytimg.com/vi/eWRfhZUzrAc/hqdefault.jpg',
  },
  {
    id: 'lld',
    subject: 'Low-Level Design (LLD)',
    title: 'System Design Full Course (LLD)',
    channel: 'Coder Army',
    category: 'System Design',
    url: 'https://www.youtube.com/playlist?list=PLQEaRBV9gAFvzp6XhcNFpk1WdOcyVo9qT',
    thumbnail: 'https://i.ytimg.com/vi/AK0hu0Zxua4/hqdefault.jpg',
  },
  {
    id: 'hld',
    subject: 'High-Level Design (HLD)',
    title: 'System Design Playlist (HLD)',
    channel: 'Gaurav Sen',
    category: 'System Design',
    url: 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX',
    thumbnail: 'https://i.ytimg.com/vi/SqcXvc3ZmRU/hqdefault.jpg',
  },
  {
    id: 'os',
    subject: 'Operating Systems',
    title: 'Operating System (Complete Playlist)',
    channel: 'Gate Smashers',
    category: 'Core CS',
    url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
    thumbnail: 'https://i.ytimg.com/vi/bkSWJJZNgf8/hqdefault.jpg',
  },
  {
    id: 'dbms',
    subject: 'DBMS',
    title: 'DBMS Placements Series',
    channel: 'CodeHelp - by Babbar',
    category: 'Core CS',
    url: 'https://www.youtube.com/playlist?list=PLDzeHZWIZsTpukecmA2p5rhHM14bl2dHU',
    thumbnail: 'https://i.ytimg.com/vi/eYpXCdvKwEQ/hqdefault.jpg',
  },
  {
    id: 'cn',
    subject: 'Computer Networks',
    title: 'Computer Networks (Complete Playlist)',
    channel: 'Gate Smashers',
    category: 'Core CS',
    url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_',
    thumbnail: 'https://i.ytimg.com/vi/JFF2vJaN0Cw/hqdefault.jpg',
  },
  {
    id: 'fullstack',
    subject: 'Full Stack Web Development',
    title: 'Complete Web Dev using MERN Stack',
    channel: 'CodeHelp - by Babbar',
    category: 'Web Dev',
    url: 'https://www.youtube.com/playlist?list=PLDzeHZWIZsTo0wSBcg4-NMIbC0L8evLrD',
    thumbnail: 'https://i.ytimg.com/vi/Vi9bxu-M-ag/hqdefault.jpg',
  },
  {
    id: 'javascript',
    subject: 'JavaScript',
    title: 'Chai aur JavaScript (Complete Series)',
    channel: 'Chai aur Code',
    category: 'Web Dev',
    url: 'https://www.youtube.com/playlist?list=PLu71SKxNbfoBuX3f4EOACle2y-tRC5Q37',
    thumbnail: 'https://i.ytimg.com/vi/Hr5iLG7sUa0/hqdefault.jpg',
  },
  {
    id: 'quant',
    subject: 'Quantitative Aptitude',
    title: 'Quantitative Aptitude Tutorials (Placement Prep)',
    channel: 'CareerRide',
    category: 'Aptitude & HR',
    url: 'https://www.youtube.com/playlist?list=PLpyc33gOcbVA4qXMoQ5vmhefTruk5t9lt',
    thumbnail: 'https://i.ytimg.com/vi/tnc9ojITRg4/hqdefault.jpg',
  },
  {
    id: 'logical',
    subject: 'Logical Reasoning',
    title: 'Logical Reasoning & Aptitude for Engineering Placements',
    channel: 'EzLearn',
    category: 'Aptitude & HR',
    url: 'https://www.youtube.com/playlist?list=PLYicUyyQIFPWWORQE5h3UbiXOG2rDnmwd',
    thumbnail: 'https://i.ytimg.com/vi/_QgPw2oqwB4/hqdefault.jpg',
  },
  {
    id: 'hr',
    subject: 'HR Interview Preparation',
    title: 'HR Interview Q & A Preparation',
    channel: 'CareerRide',
    category: 'Aptitude & HR',
    url: 'https://www.youtube.com/playlist?list=PLpyc33gOcbVAg0KUOga4Rbi9p2uS1iGeX',
    thumbnail: 'https://i.ytimg.com/vi/U-liNhQanM0/hqdefault.jpg',
  },
];

export default function ResourceHubPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PLAYLIST_RESOURCES.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.subject.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <BookOpen className="w-3.5 h-3.5" />
            Placement Preparation
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-0.5">
            Resource Hub
          </h1>
          <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-1">
            Curated YouTube playlists for DSA, Core CS, Web Development, Aptitude, and HR interviews.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topic or channel..."
            className="syncra-input !pl-9 h-9 text-[13px]"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`h-8 px-3.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-white dark:text-black'
                  : 'bg-white dark:bg-[#0B0B0D] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-white/10 hover:border-zinc-400 dark:hover:border-white/25'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* YouTube-Style Playlist Grid */}
      {filtered.length === 0 ? (
        <div className="syncra-card p-10 text-center text-[13px] text-zinc-500 dark:text-zinc-400">
          No playlists match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="group syncra-card overflow-hidden flex flex-col hover:border-zinc-300 dark:hover:border-white/25 transition-all"
            >
              {/* 16:9 YouTube Thumbnail */}
              <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden">
                <img
                  src={item.thumbnail}
                  alt={item.subject}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />

                {/* Subtle Play Overlay on Hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <span className="w-11 h-11 rounded-full bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  </span>
                </div>

                {/* YouTube-Style Playlist Badge */}
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/85 text-white text-[10.5px] font-semibold inline-flex items-center gap-1 backdrop-blur-xs">
                  <ListVideo className="w-3 h-3" />
                  Playlist
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {item.subject}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors shrink-0" />
                  </div>
                  <h3 className="text-[14px] font-semibold text-zinc-950 dark:text-white leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                <div className="pt-2.5 border-t border-zinc-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[12px] text-zinc-500 dark:text-zinc-400">
                  <span className="truncate">{item.channel}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 shrink-0">
                    {item.category}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
