import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await db.user.upsert({
    where: { email: 'admin@aniverse.com' },
    update: {},
    create: {
      email: 'admin@aniverse.com',
      username: 'Admin',
      passwordHash: adminPassword,
      avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Admin',
      role: 'admin',
      bio: 'Platform administrator',
    },
  });

  const testUser = await db.user.upsert({
    where: { email: 'user@aniverse.com' },
    update: {},
    create: {
      email: 'user@aniverse.com',
      username: 'AnimeFan42',
      passwordHash: userPassword,
      avatar: 'https://api.dicebear.com/9.x/adventurer/svg?seed=AnimeFan42',
      role: 'user',
      bio: 'I love anime!',
      totalWatched: 156,
      totalHours: 312.5,
    },
  });

  // Sample anime data
  const animeData = [
    {
      title: 'Attack on Titan',
      titleJapanese: '進撃の巨人',
      titleRomaji: 'Shingeki no Kyojin',
      synopsis: 'Centuries ago, mankind was slaughtered to near extinction by monstrous humanoid creatures called Titans, forcing humans to hide in fear behind enormous concentric walls. What makes these giants truly terrifying is that their taste for human flesh is not born out of hunger but what appears to be out of pleasure. In order to carry out the hope of mankind, the Survey Corps was established as an elite military unit to combat the Titans outside the protection of the walls.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 87,
      duration: 24,
      rating: 9.0,
      ratingCount: 2840000,
      studio: 'Wit Studio',
      season: 'Spring',
      year: 2013,
      genres: 'Action,Drama,Fantasy,Mystery,Thriller',
      alternativeTitles: 'Shingeki no Kyojin, AoT',
      trailerUrl: 'https://www.youtube.com/embed/MGRm4IzK1SQ',
      jikanId: 16498,
      featured: true,
      trending: true,
      views: 5420000,
    },
    {
      title: 'Jujutsu Kaisen',
      titleJapanese: '呪術廻戦',
      titleRomaji: 'Jujutsu Kaisen',
      synopsis: 'Idly indulging in baseless paranormal activities with the Occult Club, high schooler Yuuji Itadori spends his days at either the clubroom or the hospital, where he visits his bedridden grandfather. However, this leisurely lifestyle soon takes a turn for the strange when he unknowingly encounters a cursed item. Triggering a chain of supernatural occurrences, Yuuji finds himself suddenly thrust into the world of Curses after swallowing a finger belonging to the demon Ryomen Sukuna.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1614583225154-5a79e0147a63?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Airing',
      episodesCount: 48,
      duration: 24,
      rating: 8.72,
      ratingCount: 1950000,
      studio: 'MAPPA',
      season: 'Fall',
      year: 2020,
      genres: 'Action,Fantasy,Supernatural,Shounen',
      alternativeTitles: 'JJK',
      trailerUrl: 'https://www.youtube.com/embed/pD2rlCsS2Lc',
      jikanId: 40748,
      featured: true,
      trending: true,
      views: 3890000,
    },
    {
      title: 'Demon Slayer: Kimetsu no Yaiba',
      titleJapanese: '鬼滅の刃',
      titleRomaji: 'Kimetsu no Yaiba',
      synopsis: 'Ever since the death of his father, the burden of supporting the family has fallen upon Tanjirou Kamado\'s shoulders. Though living impoverished on a remote mountain, the Kamado family are able to enjoy a relatively peaceful and happy life. One day, Tanjirou decides to go down to the local village to make a little money selling charcoal. On his way back, night falls, forcing Tanjirou to take shelter in the house of a strange man.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Airing',
      episodesCount: 55,
      duration: 24,
      rating: 8.86,
      ratingCount: 2340000,
      studio: 'ufotable',
      season: 'Spring',
      year: 2019,
      genres: 'Action,Fantasy,Supernatural,Shounen',
      alternativeTitles: 'Kimetsu no Yaiba',
      trailerUrl: 'https://www.youtube.com/embed/VQGCKyvzIM4',
      jikanId: 38000,
      featured: true,
      trending: true,
      views: 4560000,
    },
    {
      title: 'Frieren: Beyond Journey\'s End',
      titleJapanese: '葬送のフリーレン',
      titleRomaji: 'Sousou no Frieren',
      synopsis: 'After the party of heroes defeated the Demon King, they restored peace to the land and returned to their lives. The mage Frieren, the hero Himmel, the priest Heiter, and the warrior Eisen each spent their days in their own way. Frieren, as an elf, has a lifespan of more than a thousand years. She regards her time with the party as just a brief moment. After saying goodbye to her companions, she sets out on a journey to understand human emotions.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1015/138006l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1534996858221-380b92700493?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 28,
      duration: 24,
      rating: 9.32,
      ratingCount: 890000,
      studio: 'Madhouse',
      season: 'Fall',
      year: 2023,
      genres: 'Adventure,Drama,Fantasy,Mystery',
      alternativeTitles: 'Sousou no Frieren',
      trailerUrl: 'https://www.youtube.com/embed/YbAWnw8a3Ak',
      jikanId: 52991,
      featured: true,
      trending: true,
      views: 3210000,
    },
    {
      title: 'Solo Leveling',
      titleJapanese: '俺だけレベルアップな件',
      titleRomaji: 'Ore dake Level Up na Ken',
      synopsis: 'Over a decade ago, "gates" connecting our world to a monster-filled realm began to open, bestowing some humans with the power to hunt these beasts—they are known as "hunters." Sung Jinwoo, the weakest of all hunters known as the "World\'s Weakest Hunter," finds himself in a constantly-struggling effort to make ends meet. One day, after a devastating encounter in a double dungeon leaves him near death, a mysterious System appears and chooses him as its sole player.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1422/138270l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1541562232579-512a21360020?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Airing',
      episodesCount: 25,
      duration: 24,
      rating: 8.34,
      ratingCount: 1450000,
      studio: 'A-1 Pictures',
      season: 'Winter',
      year: 2024,
      genres: 'Action,Adventure,Fantasy',
      alternativeTitles: 'Ore dake Level Up na Ken',
      trailerUrl: 'https://www.youtube.com/embed/7NxRPK1PGdU',
      jikanId: 51535,
      featured: true,
      trending: true,
      views: 2870000,
    },
    {
      title: 'One Piece',
      titleJapanese: 'ワンピース',
      titleRomaji: 'One Piece',
      synopsis: 'Gol D. Roger was known as the "Pirate King," the strongest and most infamous being to have sailed the Grand Line. The capture and execution of Roger by the World Government brought a change throughout the world. His last words before his death revealed the existence of the greatest treasure in the world, One Piece. It was this revelation that brought about the Grand Age of Pirates, men who dreamed of finding One Piece—which promises an unlimited amount of riches and fame—and quite possibly the pinnacle of glory.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1518709766631-a6a7f45921c3?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Airing',
      episodesCount: 1100,
      duration: 24,
      rating: 8.71,
      ratingCount: 3100000,
      studio: 'Toei Animation',
      season: 'Fall',
      year: 1999,
      genres: 'Action,Adventure,Comedy,Fantasy,Shounen',
      alternativeTitles: '',
      trailerUrl: '',
      jikanId: 21,
      featured: false,
      trending: true,
      views: 8900000,
    },
    {
      title: 'Spy x Family',
      titleJapanese: 'SPY×FAMILY',
      titleRomaji: 'Spy x Family',
      synopsis: 'Secrets and lies fuel the fragile peace between two warring nations. Master spy Twilight works tirelessly to prevent extremists from unleashing a war that will engulf the continent. In order to infiltrate the inner circle of political leader Donovan Desmond, he takes on the identity of psychiatrist Loid Forger and builds a temporary family. He adopts Anya, a telepathic young girl, and marries Yor Briar, a deadly assassin.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1441/139461l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Airing',
      episodesCount: 37,
      duration: 24,
      rating: 8.62,
      ratingCount: 1680000,
      studio: 'Wit Studio',
      season: 'Spring',
      year: 2022,
      genres: 'Action,Comedy,Drama,Sci-Fi,Slice of Life',
      alternativeTitles: 'Spy Family',
      trailerUrl: 'https://www.youtube.com/embed/ofXigq9sEX8',
      jikanId: 50265,
      featured: false,
      trending: true,
      views: 2340000,
    },
    {
      title: 'Chainsaw Man',
      titleJapanese: 'チェンソーマン',
      titleRomaji: 'Chainsaw Man',
      synopsis: 'Denji is a teenage boy living with a Chainsaw Devil named Pochita. Due to the debt his father left behind, he has been living a rock-bottom life while repaying his debt by harvesting devil corpses with Pochita. One day, Denji is betrayed and killed. As his consciousness fades, he makes a contract with Pochita and gets revived as "Chainsaw Man"—a man with a devil\'s heart.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1806/126216l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1569098644584-210bcd375b59?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 12,
      duration: 24,
      rating: 8.53,
      ratingCount: 1560000,
      studio: 'MAPPA',
      season: 'Fall',
      year: 2022,
      genres: 'Action,Fantasy,Horror,Supernatural',
      alternativeTitles: 'CSM',
      trailerUrl: 'https://www.youtube.com/embed=q15CRdE5Bv0',
      jikanId: 44511,
      featured: false,
      trending: false,
      views: 1980000,
    },
    {
      title: 'My Hero Academia',
      titleJapanese: '僕のヒーローアカデミア',
      titleRomaji: 'Boku no Hero Academia',
      synopsis: 'The appearance of "quirks," newly discovered super powers, has been steadily increasing over the years, with 80 percent of humanity possessing various abilities from manipulation of elements to shapeshifting. This leaves the remainder of the world completely powerless, and Izuku Midoriya is one such individual. Since he was a child, the ambitious middle schooler has wanted nothing more than to be a hero.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/10/78745l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 138,
      duration: 24,
      rating: 8.0,
      ratingCount: 2500000,
      studio: 'Bones',
      season: 'Spring',
      year: 2016,
      genres: 'Action,Comedy,Sci-Fi,Shounen',
      alternativeTitles: 'Boku no Hero Academia, MHA',
      trailerUrl: '',
      jikanId: 31964,
      featured: false,
      trending: false,
      views: 3450000,
    },
    {
      title: 'Mob Psycho 100',
      titleJapanese: 'モブサイコ100',
      titleRomaji: 'Mob Psycho 100',
      synopsis: 'Shigeo "Mob" Kageyama is an average middle school boy who happens to be a powerful esper. His powers were awakened at a young age, and since then he has tried to suppress them, believing that such abilities are unnecessary for his life. Working under the self-proclaimed psychic Reigen Arataka, Mob uses his powers to exorcise evil spirits while trying to live a normal life.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/8/80356l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 37,
      duration: 24,
      rating: 8.49,
      ratingCount: 780000,
      studio: 'Bones',
      season: 'Summer',
      year: 2016,
      genres: 'Action,Comedy,Sci-Fi,Supernatural',
      alternativeTitles: 'Mob Psycho Hyaku',
      trailerUrl: '',
      jikanId: 32173,
      featured: false,
      trending: false,
      views: 1560000,
    },
    {
      title: 'Vinland Saga',
      titleJapanese: 'ヴィンランド・サガ',
      titleRomaji: 'Vinland Saga',
      synopsis: 'Young Thorfinn grew up listening to the stories of old sailors who had traveled the ocean and reached the place of legend, Vinland. It\'s said to be warm and fertile, a place where there would be no need for fighting—not at all like the frozen village in Iceland where he was born. And as a boy, Thorfinn has nothing but revenge on his mind for the man who killed his father.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1500/103005l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 48,
      duration: 24,
      rating: 8.74,
      ratingCount: 620000,
      studio: 'Wit Studio',
      season: 'Summer',
      year: 2019,
      genres: 'Action,Adventure,Drama,Seinen',
      alternativeTitles: '',
      trailerUrl: '',
      jikanId: 10087,
      featured: false,
      trending: false,
      views: 1230000,
    },
    {
      title: 'Oshi no Ko',
      titleJapanese: '【推しの子】',
      titleRomaji: 'Oshi no Ko',
      synopsis: 'After a doctor at a rural clinic delivers a set of twins, he finds himself reeling as the babies somehow retain the memories of his previous life as a teenager who idolized a famous pop star. Now reborn as the son of his beloved idol, he must navigate the dark underbelly of the entertainment industry while protecting his new family from its dangers.',
      posterUrl: 'https://cdn.myanimelist.net/images/anime/1812/134736l.jpg',
      bannerUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1920&h=600&fit=crop',
      type: 'TV',
      status: 'Completed',
      episodesCount: 23,
      duration: 24,
      rating: 8.93,
      ratingCount: 1200000,
      studio: 'Doga Kobo',
      season: 'Spring',
      year: 2023,
      genres: 'Drama,Mystery,Supernatural',
      alternativeTitles: 'My Star, Oshinoko',
      trailerUrl: '',
      jikanId: 52967,
      featured: false,
      trending: true,
      views: 2100000,
    },
  ];

  console.log('Creating anime entries...');
  const createdAnime: Record<string, string> = {};

  for (const anime of animeData) {
    const created = await db.anime.create({ data: anime });
    createdAnime[anime.title] = created.id;
    console.log(`  Created: ${anime.title}`);
  }

  // Create episodes for each anime
  console.log('Creating episodes...');

  const episodeTitles: Record<string, string[]> = {
    'Attack on Titan': ['To You, in 2000 Years', 'That Day', 'A Dim Light Amid Despair', 'The Night of the Closing Ceremony', 'First Battle'],
    'Jujutsu Kaisen': ['Ryoumen Sukuna', 'For Myself', 'Girl of Steel', 'Curse Womb Must Die', 'Curse Womb Must Die II'],
    'Demon Slayer: Kimetsu no Yaiba': ['Cruelty', 'Trainer Sakonji Urokodaki', 'Sabito and Makomo', 'Final Selection', 'My Own Steel'],
    "Frieren: Beyond Journey's End": ['The Journey\'s End', 'It Didn\'t Have to Be Magic...', 'Killing Magic', 'The Land Where Souls Rest', 'Phantoms of the Dead'],
    'Solo Leveling': ['I\'m Used to It', 'If I Had One More Chance', 'It\'s Like a Game', 'I\'ve Gotta Get Stronger', 'A Pretty Good Deal'],
    'One Piece': ['I\'m Luffy! The Man Who\'s Gonna Be King of the Pirates!', 'Enter the Great Swordsman! Pirate Hunter Roronoa Zoro!', 'Morgan versus Luffy! Who\'s the Mysterious Pretty Girl?', 'Luffy\'s Past! Enter Red-Haired Shanks!', 'A Terrifying Mysterious Power! Captain Buggy, the Clown Pirate!'],
    'Spy x Family': ['Operation Strix', 'Secure a Wife', 'Prepare for the Interview', 'The Prestigious School\'s Interview', 'Will They Pass or Fail?'],
    'Chainsaw Man': ['Dog & Chainsaw', 'Arrival in Tokyo', 'Meowy\'s Whereabouts', 'Rescue', 'Gun Devil'],
    'My Hero Academia': ['Izuku Midoriya: Origin', 'What It Takes to Be a Hero', 'Roaring Muscles', 'Start Line', 'What I Can Do for Now'],
    'Mob Psycho 100': ['Self-Proclaimed Psychic: Reigen Arataka', 'Doubts about Youth', 'An Invitation to a Meeting', 'Idiots Only Event', 'OCHIMUSHA'],
    'Vinland Saga': ['Somewhere Not Here', 'Sword', 'Troll', 'A True Warrior', 'The Troll\'s Son'],
    'Oshi no Ko': ['Mother and Children', 'Third Option', 'Manga-Based TV Drama', 'Actors', 'Reality Dating Show'],
  };

  for (const [animeTitle, episodes] of Object.entries(episodeTitles)) {
    const animeId = createdAnime[animeTitle];
    if (!animeId) continue;

    const animeInfo = animeData.find(a => a.title === animeTitle);
    const epCount = Math.min(episodes.length, animeInfo?.episodesCount || 5);

    for (let i = 0; i < epCount; i++) {
      const episode = await db.episode.create({
        data: {
          animeId,
          episodeNumber: i + 1,
          title: episodes[i] || `Episode ${i + 1}`,
          thumbnailUrl: animeInfo?.posterUrl || '',
          duration: (animeInfo?.duration || 24) * 60,
          airedDate: `${animeInfo?.year || 2024}-${String(Math.ceil((i + 1) / 4)).padStart(2, '0')}-${String(((i + 1) * 7) % 28 + 1).padStart(2, '0')}`,
        },
      });

      // Create video servers for each episode
      await db.videoServer.createMany({
        data: [
          {
            episodeId: episode.id,
            label: 'Server 1 - Subbed',
            url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            type: 'hls',
            quality: '1080p',
            language: 'japanese',
            isPrimary: true,
            order: 0,
            isActive: true,
          },
          {
            episodeId: episode.id,
            label: 'Server 2 - Dubbed',
            url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            type: 'hls',
            quality: '720p',
            language: 'english',
            isPrimary: false,
            order: 1,
            isActive: true,
          },
          {
            episodeId: episode.id,
            label: 'Server 3 - Backup',
            url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            type: 'hls',
            quality: '480p',
            language: 'japanese',
            isPrimary: false,
            order: 2,
            isActive: true,
          },
        ],
      });
    }
    console.log(`  Episodes created for: ${animeTitle}`);
  }

  // Create watch history for test user
  const aotEpisodes = await db.episode.findMany({
    where: { animeId: createdAnime['Attack on Titan'] },
    orderBy: { episodeNumber: 'asc' },
    take: 3,
  });

  for (const ep of aotEpisodes) {
    await db.watchHistory.create({
      data: {
        userId: testUser.id,
        episodeId: ep.id,
        progress: ep.episodeNumber === 3 ? 540 : ep.duration,
        completed: ep.episodeNumber !== 3,
        watchedAt: new Date(Date.now() - (4 - ep.episodeNumber) * 86400000),
      },
    });
  }

  const jjkEpisodes = await db.episode.findMany({
    where: { animeId: createdAnime['Jujutsu Kaisen'] },
    orderBy: { episodeNumber: 'asc' },
    take: 2,
  });

  for (const ep of jjkEpisodes) {
    await db.watchHistory.create({
      data: {
        userId: testUser.id,
        episodeId: ep.id,
        progress: ep.episodeNumber === 2 ? 800 : ep.duration,
        completed: ep.episodeNumber !== 2,
        watchedAt: new Date(Date.now() - (3 - ep.episodeNumber) * 86400000),
      },
    });
  }

  // Create watchlist entries
  await db.watchlist.createMany({
    data: [
      { userId: testUser.id, animeId: createdAnime['Attack on Titan'], status: 'watching', rating: 9.0 },
      { userId: testUser.id, animeId: createdAnime['Jujutsu Kaisen'], status: 'watching', rating: 8.5 },
      { userId: testUser.id, animeId: createdAnime["Frieren: Beyond Journey's End"], status: 'plan_to_watch' },
      { userId: testUser.id, animeId: createdAnime['Solo Leveling'], status: 'completed', rating: 8.0 },
      { userId: testUser.id, animeId: createdAnime['One Piece'], status: 'on_hold' },
      { userId: testUser.id, animeId: createdAnime['Oshi no Ko'], status: 'favorites', rating: 9.5 },
      { userId: testUser.id, animeId: createdAnime['Demon Slayer: Kimetsu no Yaiba'], status: 'completed', rating: 9.0 },
    ],
  });

  // Create some comments
  const aotId = createdAnime['Attack on Titan'];
  if (aotId) {
    await db.comment.createMany({
      data: [
        {
          userId: testUser.id,
          animeId: aotId,
          content: 'This anime is absolutely incredible! The plot twists keep getting better and better. The animation quality by Wit Studio is top-notch.',
          upvotes: 42,
          downvotes: 2,
        },
        {
          userId: admin.id,
          animeId: aotId,
          content: 'A masterpiece of modern anime. The character development and world-building are second to none.',
          upvotes: 28,
          downvotes: 1,
        },
        {
          userId: testUser.id,
          animeId: aotId,
          content: 'Season 4 Part 2 had me on the edge of my seat the entire time!',
          upvotes: 15,
          downvotes: 0,
        },
      ],
    });
  }

  // Create site settings
  await db.siteSettings.create({
    data: {
      siteName: 'AniVerse',
      siteDescription: 'Your Ultimate Anime Streaming Platform - Watch thousands of anime series and movies in HD quality.',
      logoUrl: '',
      contactEmail: 'contact@aniverse.com',
      twitterUrl: 'https://twitter.com/aniverse',
      discordUrl: 'https://discord.gg/aniverse',
      redditUrl: 'https://reddit.com/r/aniverse',
      announcement: 'Welcome to AniVerse! 🎉 Your ultimate anime streaming destination.',
    },
  });

  // Create some notifications for test user
  await db.notification.createMany({
    data: [
      { userId: testUser.id, title: 'Welcome to AniVerse!', message: 'Start exploring thousands of anime titles.', type: 'info' },
      { userId: testUser.id, title: 'New Episode Available', message: 'Jujutsu Kaisen S3 E1 is now available!', type: 'success' },
      { userId: testUser.id, title: 'Continue Watching', message: 'You left off at Attack on Titan E3. Pick up where you left off!', type: 'info', isRead: true },
    ],
  });

  console.log('Database seeded successfully!');
  console.log('Admin credentials: admin@aniverse.com / admin123');
  console.log('User credentials: user@aniverse.com / user123');
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());