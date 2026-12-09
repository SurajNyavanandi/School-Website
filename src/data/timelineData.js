import { resolveMediaToken } from './mediaFolders.js'

export const STORY_HEADER = {
  greeting: '26',
  intro:
    'Ninnu impress cheyyadaniko, leka proposal lantidi iythey kadhu. Anni manam anukunnattu jarigithe adhi life endhuku iythadhi kadha, cheppu? 🤔 Anni anukunnattu jarigithe life nijanga baaguntadhi kadha? 😊',
}

export const STORY_FOOTER = {
  intro:
    'Nenu malli chepthunna idhi antha ninnu impress cheyyadaniko, leka proposal lantidi iythey kadhu, naku nammakam undhi nuvvu artham cheskuntavu ani. Ilaa endhuku antunnano cheptha. Present nenu Tirupathi ki velthunna, so 4 days akkade unta: Dec 10th, Dec 11th, Dec 12th, Dec 13th. So maximum na dhaggara mobile undaka povachu. Allow cheyyaru, temple lopala cheyyaru. Akkadey lockers untai. So next 4 days active lo undanu. So migathadhi 2025 January nundi 2026 December varaku. Nenu return iyna tarwatha cheptha, okka 1 week iynaka message chestha, Dec 20th ala ok na? 🙂',
}

export const TIMELINE_YEARS = [
  {
    year: '-',
    entries: [],
    months: [
      {
        name: 'July',
        mediaFirst: true,
        entries: ['Chinnapudu kuda green ye na?'],
        media: ['i38'].map(resolveMediaToken),
      },
    ],
    media: [],
  },
  {
    year: '2015',
    entries: [
      {
        text: '2015 mundhu ekkada nunchi start cheyyalo ardham avvatledu. 🤔 First, na DP lo Sri Ramudu untadu. Daniki reason enti ante, appudu manam 10th Telugu textbook lo Sri Ramayanam chaduvuthunna time adhi.',
        media: [
          {
            type: 'image',
            filename: 'animated3.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796807875/animated3.jpg',
            label: 'animated3',
          },
        ],
      },
      'Aa time lo ne "Janaki Ramudu" ani maa TV lo telecast ayyedhi. Okke time lo atu school lo Sri Ramuni gurinchi chadavadam, itu TV lo telecast avvadam... So akkada ala teliyakundane Sri Ramuniki connect ayyanu anipinchindhi.',
      'Aaroju Telugu textbook lo Sri Ramuni gurinchi undakapothe, asalu ee DP undakapothunde. Aina bagundhi kadha? 😊 DP Sri Ramuni dhi. Andhuke asalu aa DP ni change cheyyali anna thought kuda radhu. Edho express cheyyaleni connection adhi.',
    ],
    months: [
      {
        name: 'Kirana Shop',
        entries: [
          'Mee intiki mundhu oka green colour kirana shop undedhi. Ippatiki undhi, kaani vallu intlo kalipesaru renovation chesaru. Ippudu koncham kanipisthundhi, aa shop inka green colour lone undhi.',
          'Akkada time pass chesthu undevadini, nitho matladali ani. Nuvvu mee inti nunchi start ayina tharvatha nenu start ayyevadini. Kani nuvvu emo cycle race unnattu velpothunde school ki. "Raaiiii..." ani velpothunde, morning school ki velle time lo 🙂',
          'Kani edho matladali ani, edho conversation start cheyyali ani untundhi.',
          'Iga elago na anthaga nene em matladalekapoyanu 😶. Kani okaroju Rupesh sir class ki vachi, "Arey, koncham valla venta vellandi night time lo class ayipoyaka" ani cheppinappudu, nenu aithe gallo thelinattu undi. Aa time lo asalu vere feel adhi 🥹. Crush ante crush yee..... 😍',
          'Okaroju Ajay Bheemgal break time lo katta paina kurchuntunde. Aa time lo vadiki em anipinchindho emo kani, vadu natho joke ga annadu, "Arey Shivani maaku relative iythadhi, thana side kuda vellaku" ani annadu 😜. Vaadi place lo nenu unna, adhe maata chepthunde anuko.',
          'Malli tharvatha konni days ayyaka Pranay gadu, Muchkoor vadu kuda same idhe maata annadu. "Arey Shivani maaku relative iythadhi, thana side kuda vellaku" ani 😏. Valla place lo nenu unna, nenu kuda adhe maata chepthunde, aa place lo relative unte.',
          'Vallu ala ante, nenu bayataki chepthunde, "Arey nenu endhuku ra thana side ki veltha?" ani 😤. Kani lopala anukuntunde, "Arey, nenu em cheppakapoyina meeku ela artham avthundhi ra, kani niku endhuku artham kaatledho?" ani lopala anukuntunde nenu appudu 🙈.',
        ],
        media: [],
      },
    ],
    media: [],
  },
  {
    year: '2016',
    entries: [],
    months: [
      {
        name: 'Basara Tour – Sarangapur Hanuman Temple',
        mediaFirst: true,
        entries: [
          'Ee photo gurthundha? Appudu manam Basara tour ki velli vasthunnappudu okasari Sarangapur Hanuman Temple daggara aaginam. Akkada garden undedhi. Idhe aa place. Naaku inka gurthu undi. Nuvvu aroju aadukuntu kindha paddav, edchav 😅.',
          'Gurthuku vachindha? 🤔',
        ],
        media: [
          ...['i55'].map(resolveMediaToken),
          {
            type: 'image',
            filename: 'animated2.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796807876/animated2.jpg',
            label: 'animated2',
          },
        ],
      },
      {
        name: 'Last Day Social Exam',
        entries: [
          'Iga final exams emo vere centres kadha? Last Social exam roju nuvvu inko friend tho kuda unnav. Inko ammayi undedhi kadha? Swetha tho paatu, thana peru gurthuledu. Kani thanatho paatu, last Social exam ayyaka naduchukuntu vasthunnav.',
          'Iga aa roju anukunna, nee number adugudham ani. Kani adagalekapoyanu 😔. Adhe first time nee number kosam try cheyyadam.',
        ],
        media: [],
      },
      {
        name: 'Same Marks – Same Photo',
        mediaFirst: true,
        entries: [
          {
            text: 'Result chudu, iddariki same marks. Malli adhi kuda chala vere vallaki same marks vachina, pakkapakkana photo ravatam bagundhi kadha? Andhuke antunna, crush ante crush yee ani.........',
            media: ['i52'].map(resolveMediaToken),
          },
        ],
        media: ['i4', 'i16'].map(resolveMediaToken),
      },
    ],
    media: [],
  },
  {
    year: '2017',
    subtitle: '2nd Time Nee Number Kosam Try Cheyyadam',
    entries: [
      '2017 lo 2nd time nee number kosam try chesanu. Mana school Bhargav ki call chesa, nee number adugudham ani.',
      'Call chesi adugudham ani anukunna, "Arey, Shivani number unte ivvu ra" ani. Kani adagaledhu. Antha dhairyam lekunde appudu 😰. Ante eppudu kuda ledhu anuko, aa "number adige dhairyam".',
      'Kani okkavela aa roju number adigi unte, ee ActiveNow lu undakapothunde.',
    ],
    media: [],
  },
  {
    year: '2018',
    subtitle: '3rd Time Nee Number Kosam Try Cheyyadam',
    entries: [
      '2018 lo 3rd time nee number kosam try chesanu. Inter exams jarige time lo, mana school, Puranipet Swetha kuda adhe same exam center. Tanu 3rd floor, nenu 2nd floor.',
      'Tanani chusina first roju adugudham ani anukunna, "nee number adugudham" ani. Kani direct ga adagalekapoyanu 😅. Okka 2 days exam time lo "Hi" ani cheppanu exam center lo.',
      'Iga last exam roju, etla ayithe atla ayindhi ani tana number adiganu 😳. Tarvatha "nee number adigochu" ani, tana number ayithe ichindhi. Kani chepthunna kadha? Pack ayipoindhi naku 😳, ayithe tanani number adigetappudu. Kani adhi yeppatiki gurthundipothadhi, ne kosam number adagadam.',
      'So Swetha number ichindhi kadha? Tarvatha holidays lo okka 2 days ki "Hi, thinnava?" (Naaku eppatiki vachinavey mudu messages: Hi, Thinnava, Em chesthunnav) ani message chesi, tarvatha tanani adiganu "nee number kavali" ani. Tanu aa message chusi reply kuda ivvaledhu 🙁. Nenu nee number adigina vishayam niku cheppindho ledho naku telidhu.',
      'Tarvatha memu okasari get together chesukunnam, only boys ye, Limbadri Gutta paina. Appudu aa Bharath gadu na okkaditho personal ga annadu, "Arey, Shivani number adiginav ata?" ani. Vadiki Swetha cheppi untadhi , vallu iddaru relatives anta, ah Swetha, Bharath gadu.',
      'Nenu adigindhi nee number. Chepthe niku cheppali, lekunte ledhu. Kani vadiki cheppadam ento naku asalu ardham kaledhu.',
    ],
    media: [],
  },
  {
    year: '2019',
    entries: [
      {
        text: 'Naaku ayithe em gurthuledhu 🙃',
        media: [
          {
            type: 'image',
            filename: 'missing3.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796801760/missing3.jpg',
            label: 'missing3',
          },
          {
            type: 'image',
            filename: 'missing4.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796801760/missing4.jpg',
            label: 'missing4',
          },
        ],
      },
      'Ee video ki mundhu asalu na life lo cricket betting ane item lekunde.',
      'Ee video teesina tharvatha start ayindi aa bad habit, cricket betting.',
      'Kani appatlo movies side vellali ani chala undhi. Kani aa cricket betting valla, asalu inka eppatiki kuda okka video kuda upload cheyyalekapoya ante, dhaniki reason aa cricket betting ye 😔.',
    ],
    media: [],
  },
  {
    year: '2020',
    entries: [
      'Asalu nenu Instagram create chesindhe nee kosam. Andhuke na username VI**T.TOd*M shi**ni. Aa username kosam entha research chesano naake telusu. Kani dhani meaning niku 2026 lo cheppalsi vachindi.',
    ],
    months: [
      {
        name: 'November – Limbadri Jathra',
        entries: [
          'Ee photo teeyadaniki entha risk tiskunnano naake telusu 😬. Kani nuvvu emo naaku em gurthuledu antav 🤨.',
        ],
        media: ['i31'].map(resolveMediaToken),
      },
    ],
    media: [],
  },
  {
    year: '2021',
    entries: [],
    months: [
      {
        name: 'January',
        mediaFirst: true,
        entries: [
          'Intha kante direct ga nenu ela cheppanu cheppu? Close Friends lo add chesi mari ee story pettina, kanisam reply kuda ivvaledhu.',
        ],
        media: ['y26 (12th)'].map(resolveMediaToken),
      },
      {
        name: 'October – Srivalli Story',
        mediaFirst: true,
        entries: [
          'Nuvvu Bathukamma ki maa village ki vachavu ane kada, ee story pettindhi. Aa roju nuvvu maa village ki vachav ani, nee kosame ee story pettindhi.',
        ],
        media: [
          ...['y20 (13th)', 'y21 (14th)'].map(resolveMediaToken),
          {
            type: 'video',
            filename: 'missing1.mp4',
            url: 'https://res.cloudinary.com/k71iz0v6/video/upload/v1796801812/missing1.mp4',
            label: 'missing1',
          },
        ],
      },
    ],
    media: [],
  },
  {
    year: '2022',
    entries: [],
    months: [
      {
        name: 'Pawan Chat',
        mediaFirst: true,
        entries: [
          'Okkasari maa friend gaadu endhuko emo, vaadu naa following list motham check chesadu. Maximum anni check chesadu. Nee profile ni kuda adigadu. Nenu relative ani cheppina 🙃.',
        ],
        media: [
          {
            type: 'image',
            filename: 'pawan1.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725844/pawan1.jpg',
            label: 'pawan1',
          },
          {
            type: 'image',
            filename: 'pawan2.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725844/pawan2.jpg',
            label: 'pawan2',
          },
        ],
      },
      {
        name: 'Reels',
        mediaFirst: true,
        entries: [
          {
            text: 'Enni reels share chesanu cheppu? Kani nuvvu aa reel pampinav ga, aa reel meaning, naaku nijam cheppali ante, 2026 lo artham ayindi. Appati varaku adhi just normal reel ane anukunna.',
            media: ['z6'].map(resolveMediaToken),
          },
          'Aa okko reel pampadaniki correct content kosam wait chesthunde, niku pampadaniki.',
        ],
        media: ['r15'].map(resolveMediaToken),
      },
    ],
    media: [],
  },
  {
    year: '2023',
    entries: [],
    months: [
      {
        name: 'March – Pranathi',
        entries: [
          {
            text: 'Pranathi.',
            media: ['r36', 'r37', 'r38', 'r39'].map(resolveMediaToken),
          },
          'Nenu assalu vere vallatho msg cheyyanu. Nenu okkavela vere ammaitho msg chesina, andhulo kuda ne topic ye vasthadhi, chudu 😅.',
        ],
        media: [],
      },
      {
        name: 'April – Crush Reel',
        entries: [
          'Anni set ayyayi ani anukunna time lo, naku em cheyalo artham kaledhu 😕. Almost aa time ke nenu already cricket betting lo oka 2 lakhs varaku loss lo unna. (Overall ga ippatidhaka oka 3.5 lakhs pogottukunna... B.Tech lo naku unna oke okka bad habit idhi. Dhani valle na life anedhi life lekunda undipoindhi. Asalu betting anedhi lekunte na life ye vere undedhi). Naku telusu aa job entha important oo telusu, kani akkada em cheyaleni situation.',
          'Naku job vachindi. Kani akkada generally 3 months training untadhi, prathi batch ki starting nundi batch aipoye dhaka okkare trainer untaru. So, aa trainer ki evaru enti anedhi clear ga telusthadhi. Kani ma batch ki matram 3 months ending time lo—ante last 2 weeks lo—ma trainer change ayyaru (general ga ala change avvaru). Aa last 2 weeks lo vachina kotha trainer perspective lo nenu padalekapoyanu, so akkada [job poindhi / layoff iyyanu] 😔, so nenu ah crush reel niku pampakunda delay cheyyadaniki reason kuda adhey. Tarwatha naku koncham time pattindhi aa betting loss clear cheyyadaniki. Tarwatha malli 11 months course tiskunna, November 2023-September 2024. Andhukey bio lo "Wait for few days" ani pettina. Course iypoinaka ah crush reel share chedham ani.',
          {
            text: 'Idhi chudu. Nenu crush reel 2023 April lo save cheskunna, kani niku adhi 2025 January lo share cheyyalsi vachindhi 😬.',
            media: [
              {
                type: 'image',
                filename: 'virat1.jpg',
                url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725843/virat1.jpg',
                label: 'virat1',
              },
              {
                type: 'image',
                filename: 'virat2.jpg',
                url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725843/virat2.jpg',
                label: 'virat2',
              },
              {
                type: 'image',
                filename: 'virat3.jpg',
                url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725843/virat3.jpg',
                label: 'virat3',
              },
            ],
          },
          {
            text: 'Kani naaku em anna saradha na cheppu, late cheyyadaniki, naaku em vasthadhi cheppu? 😅 Ee video na mobile lo unchukuntey, niku send cheyyakunda? Nenu just okka moment dorukakunta pothadha ani wait chesthunde.',
            highlight: 'green',
          },
          'Aa roju nundi nenu just okka moment dorakakupothundha, aa reel share cheyyadaniki ani wait chesthunde. Okka moment, okkey okka moment dorakunda pothadha ani cheppu?',
          'Ante, nenu just edho konni personal reels Kohli ki pampisthunde. Life ki relate ayyevi leka ila personal vi.',
          'Just imagine chesko, nenu entha wait chesthunnano aa reel niku share cheyyadaniki 😅.',
          'Nenu aa crush reel save cheskunnadhi 2023 April lo, kani nenu niku pampindhi 2025 January lo. Kavali ante date chudu. April 2023 lo undhi, nene Virat ki share chesindhi.',
        ],
        media: ['v1'].map(resolveMediaToken),
      },
      {
        name: 'May',
        mediaFirst: true,
        entries: [
          {
            text: 'Ah feeling entha bagundho kadha? 🥹\n"Nenu niku teliyakunda ne name ni na username lo add cheskovadam"\n"Nuvvu naku teliyakunda match iyyela ah dp petkovadam"',
            highlight: 'green',
            media: ['i9'].map(resolveMediaToken),
          },
        ],
        media: ['i3'].map(resolveMediaToken),
      },
      {
        name: 'June',
        entries: [],
        media: ['i56'].map(resolveMediaToken),
      },
      {
        name: 'August',
        entries: [],
        media: ['y19 (10th)'].map(resolveMediaToken),
      },
      {
        name: 'September',
        entries: [],
        media: ['i11', 'i23'].map(resolveMediaToken),
      },
      {
        name: 'October',
        mediaFirst: true,
        entries: [
          {
            text: 'kani correct time ki bale chusav assalu 😉',
            media: ['y15 (22nd)', 'y35 (23rd)'].map(resolveMediaToken),
          },
          'Assalu post ye pettani, nenu post endhuku chesanu? Nuvvu vachinav aney kadha, andhukey? (Question mark pettina post lo "Happy?" ani) 🤨',
        ],
        media: ['i21'].map(resolveMediaToken),
      },
      {
        name: 'November – ActiveNow Timings',
        mediaFirst: true,
        entries: [
          {
            text: 'Nenu actual ga ee ActiveNow lu observe cheyyadam November lo start chesa. Appudu idigo screenshots, nenu timings note chesukunevadini. Ala start ayindhi.',
            media: ['i25'].map(resolveMediaToken),
          },
          {
            text: 'Ee reel ki nee like untadhi choodu. Malli nuvvu single ga unnava ledha kuda telusukovali kadha?',
            media: ['i12'].map(resolveMediaToken),
          },
        ],
        media: [
          {
            type: 'image',
            filename: 'active1.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725843/active1.jpg',
            label: 'active1',
          },
          {
            type: 'image',
            filename: 'active2.jpg',
            url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796725843/active2.jpg',
            label: 'active2',
          },
        ],
      },
      {
        name: 'December',
        entries: [],
        media: ['i15'].map(resolveMediaToken),
      },
      {
        name: 'November 2023 – September 2024',
        largeTitle: true,
        entries: [
          'November 2023-September 2024 11 months online lo course tiskunna. Andhuke nenu "Wait for few days" ani bio lo petti, appudu Instagram deactivate chesa.',
          {
            text: 'Kani profile matram daily chusthunde 👀.',
            media: ['i8'].map(resolveMediaToken),
          },
          {
            text: 'October 26th roju job ani call vachindhi.',
            media: [
              {
                type: 'image',
                filename: 'missing2.jpg',
                url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796801760/missing2.jpg',
                label: 'missing2',
              },
            ],
          },
          'November 15th – February 15th (first 3 months intern ani annaru).',
          'February 15th, 2025 – February 15th, 2027 (2 years bond ani annaru).',
          'So, internship ayipoyina tarvatha aa crush reel pampidham ani anukunna 😊.',
        ],
        media: [],
      },
    ],
    media: [],
  },
  {
    year: '2024',
    entries: [],
    months: [
      {
        name: 'December – Chennai Friend',
        entries: [
          {
            text: 'Veedu Chennai friend, veediki chepthunde. Aa time lo memu iddaram course prepare avthunde.',
            media: ['i18'].map(resolveMediaToken),
          },
        ],
        media: [],
      },
    ],
    media: [],
  },
  {
    year: '2025',
    subtitle: 'Propose',
    entries: [],
    months: [
      {
        name: 'January',
        mediaFirst: true,
        entries: [
          {
            text: 'October 26th, 2024 lo naku job vachindhi, so 3 months intern annaru. Joining date Nov 15th—ante Nov 15th, Dec 15th, Jan 15th, Feb 15th... ante Feb 15th tarwatha full-time annaru. Kani nenu appati varaku aagakunda, exact ga Jan 22nd (Sri Ramuni prathistha roju) niku propose chesina. Iga aa roju aa proposal reel share chese mundhu nenu entha tension paddano nake telusu 😰. Bayataki cheppale kani, motham pack aipoina, asalu! 😅 Iga "Jai Shree Rama, Jai Shree Rama" anukunta, mothaniki aithe share chesina. Kani asalu nenu aa reel share chesina tarwatha... evaraina "Yes" antaru, lekapothe "No" antaru. Nuvvu "No" anav ani naku telusu, kani asalu ee "Yes" uu leka "No" oo kakunda, madhyalo ee "NICE" endhi ra anukunna! 🤔 Asalu aa "NICE" endho, aa reel ki nuvvu navvadam endho naku em artham kaledu. Kani ee concept medha oka movie theesthe baguntundhi—ante hero propose cheyadam, heroine emo "NICE" ani cheppadam, hero dhanini ila decode cheyadam: "NICE lo first letter \'N\' undhi kabatti idhi \'No\' na, leka last letter \'E\' undhi ante \'Yes\' aa?" ani tension padadam! 😬 Baguntundhi kadha? Ila oka movie concept theesthe, movie name kuda "NICE" ani pettukovachu. Idhi interval scene lo pettochu—ee proposal scene vere level asalu, kadha?',
            media: ['i10'].map(resolveMediaToken),
          },
          {
            text: 'chala creatiVVVVeee ga undhi ee DP 🤩',
            media: [
              {
                type: 'image',
                filename: 'animated1.jpg',
                url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796807875/animated1.jpg',
                label: 'animated1',
              },
            ],
          },
        ],
        media: ['r22'].map(resolveMediaToken),
      },
    ],
    media: [],
  },
]

export const CLOSING_THOUGHTS = {
  entries: [],
  media: [],
}

export const EXTRA_IMAGES = []

export const FOOTER_MEDIA = [
  {
    type: 'image',
    filename: 'col2.jpg',
    url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796810555/col2.jpg',
    label: 'col2',
  },
  {
    type: 'image',
    filename: 'col1.jpg',
    url: 'https://res.cloudinary.com/k71iz0v6/image/upload/v1796810555/col1.jpg',
    label: 'col1',
  },
]

export const POINTS_TO_ELABORATE = []

export const REUSABLE_IMAGE_PROMPT = ''