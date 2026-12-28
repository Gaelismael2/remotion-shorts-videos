// Auto-generated from real edge-tts WordBoundary timestamps for public/voiceover.mp3
export interface WordTimestamp {
  text: string;
  startMs: number;
  endMs: number;
}

export interface SubtitleChunk {
  startMs: number;
  endMs: number;
  words: WordTimestamp[];
}

export const PUEBLO_CONFIG = {
  id: 'PuebloPalabrasShort',
  width: 1080,
  height: 1920,
  fps: 30,
  audioDurationSeconds: 68.570,
  durationInFrames: 2100,
} as const;

// Exact scene boundaries synced to real voiceover.mp3 timestamps (@ 30fps)
export const PUEBLO_SCENES = {
  s1Hook: { start: 0, end: 192 },           // 0.00s - 6.40s: "...los dos desaparecen."
  s2WorldRule: { start: 192, end: 508 },    // 6.40s - 16.93s: "Por eso nadie dice hola... altavoz del pueblo."
  s3Escalation: { start: 508, end: 938 },   // 16.93s - 31.27s: "Los viejos... solo quedaron sus zapatos."
  s4Tension: { start: 938, end: 1240 },     // 31.27s - 41.33s: "Yo llevo tres meses... El silencio duele."
  s5Climax: { start: 1240, end: 1556 },     // 41.33s - 51.87s: "Esta mañana... y rompí mi libreta."
  s6Twist: { start: 1556, end: 1982 },      // 51.87s - 66.07s: "La miré a los ojos... dónde aparecimos."
  s7Ending: { start: 1982, end: 2100 },    // 66.07s - 70.00s: "¿Tú qué palabra dirías?"
} as const;

// Key micro-cues (exact frame numbers matching spoken words)
export const PUEBLO_CUES = {
  s1WordHola: 66,          // 2.20s ("palabra")
  s1Disappear: 148,        // 4.95s ("desaparecen")
  s2CrossHola: 229,        // 7.65s ("hola")
  s2CrossGracias: 250,     // 8.35s ("gracias")
  s2CrossNombre: 306,      // 10.20s ("nombre")
  s2LoudspeakerPeak: 460,  // 15.35s ("altavoz")
  s3Crepusculo: 664,       // 22.13s ("crepúsculo en vez de noche")
  s3Bruma: 708,            // 23.60s ("bruma en vez de frío")
  s3ShoesCut: 765,         // 25.50s ("Ayer, el panadero...")
  s3WordPan: 816,          // 27.20s ("pan")
  s3EmptyShoes: 888,       // 29.60s ("solo quedaron sus zapatos")
  s4Counter90: 963,        // 32.10s ("tres meses")
  s4BarDrainStart: 1050,   // 35.00s ("el alcalde anunció...")
  s4SilenceHurts: 1194,    // 39.80s ("El silencio duele.")
  s5LoudspeakerRed: 1439,  // 47.97s ("el altavoz que ya se estaba encendiendo")
  s5TearNotebook: 1507,    // 50.23s ("y rompí mi libreta")
  s6TeQuiero: 1620,        // 54.02s ("te quiero")
  s6LightsMerge: 1758,     // 58.62s ("me respondió exactamente lo mismo")
  s7Question: 1994,        // 66.46s ("¿Tú qué palabra dirías?")
} as const;

export const PUEBLO_SUBTITLES: SubtitleChunk[] = [
  {
    "startMs": 99,
    "endMs": 1056,
    "words": [
      {
        "text": "En",
        "startMs": 99,
        "endMs": 271
      },
      {
        "text": "este",
        "startMs": 283,
        "endMs": 504
      },
      {
        "text": "pueblo,",
        "startMs": 516,
        "endMs": 896
      }
    ]
  },
  {
    "startMs": 1177,
    "endMs": 2759,
    "words": [
      {
        "text": "si",
        "startMs": 1177,
        "endMs": 1312
      },
      {
        "text": "dices",
        "startMs": 1324,
        "endMs": 1704
      },
      {
        "text": "la",
        "startMs": 1717,
        "endMs": 1803
      },
      {
        "text": "misma",
        "startMs": 1815,
        "endMs": 2170
      },
      {
        "text": "palabra",
        "startMs": 2182,
        "endMs": 2599
      }
    ]
  },
  {
    "startMs": 2611,
    "endMs": 3837,
    "words": [
      {
        "text": "que",
        "startMs": 2611,
        "endMs": 2746
      },
      {
        "text": "otra",
        "startMs": 2758,
        "endMs": 3003
      },
      {
        "text": "persona",
        "startMs": 3016,
        "endMs": 3457
      },
      {
        "text": "en",
        "startMs": 3469,
        "endMs": 3555
      },
      {
        "text": "el",
        "startMs": 3567,
        "endMs": 3677
      }
    ]
  },
  {
    "startMs": 3690,
    "endMs": 4475,
    "words": [
      {
        "text": "mismo",
        "startMs": 3690,
        "endMs": 4009
      },
      {
        "text": "día,",
        "startMs": 4021,
        "endMs": 4315
      }
    ]
  },
  {
    "startMs": 4621,
    "endMs": 5896,
    "words": [
      {
        "text": "los",
        "startMs": 4621,
        "endMs": 4768
      },
      {
        "text": "dos",
        "startMs": 4780,
        "endMs": 4964
      },
      {
        "text": "desaparecen.",
        "startMs": 4976,
        "endMs": 5736
      }
    ]
  },
  {
    "startMs": 6581,
    "endMs": 8101,
    "words": [
      {
        "text": "Por",
        "startMs": 6581,
        "endMs": 6753
      },
      {
        "text": "eso",
        "startMs": 6765,
        "endMs": 6973
      },
      {
        "text": "nadie",
        "startMs": 6985,
        "endMs": 7291
      },
      {
        "text": "dice",
        "startMs": 7304,
        "endMs": 7635
      },
      {
        "text": "hola,",
        "startMs": 7647,
        "endMs": 7941
      }
    ]
  },
  {
    "startMs": 8223,
    "endMs": 9021,
    "words": [
      {
        "text": "ni",
        "startMs": 8223,
        "endMs": 8333
      },
      {
        "text": "gracias,",
        "startMs": 8346,
        "endMs": 8861
      }
    ]
  },
  {
    "startMs": 9069,
    "endMs": 10773,
    "words": [
      {
        "text": "ni",
        "startMs": 9069,
        "endMs": 9216
      },
      {
        "text": "siquiera",
        "startMs": 9228,
        "endMs": 9657
      },
      {
        "text": "su",
        "startMs": 9669,
        "endMs": 9816
      },
      {
        "text": "propio",
        "startMs": 9828,
        "endMs": 10183
      },
      {
        "text": "nombre.",
        "startMs": 10196,
        "endMs": 10613
      }
    ]
  },
  {
    "startMs": 11458,
    "endMs": 12991,
    "words": [
      {
        "text": "Todos",
        "startMs": 11458,
        "endMs": 11752
      },
      {
        "text": "llevamos",
        "startMs": 11765,
        "endMs": 12182
      },
      {
        "text": "una",
        "startMs": 12194,
        "endMs": 12341
      },
      {
        "text": "libreta",
        "startMs": 12353,
        "endMs": 12745
      },
      {
        "text": "en",
        "startMs": 12757,
        "endMs": 12831
      }
    ]
  },
  {
    "startMs": 12843,
    "endMs": 14327,
    "words": [
      {
        "text": "el",
        "startMs": 12843,
        "endMs": 12966
      },
      {
        "text": "cuello",
        "startMs": 12978,
        "endMs": 13309
      },
      {
        "text": "y",
        "startMs": 13321,
        "endMs": 13395
      },
      {
        "text": "tachamos",
        "startMs": 13407,
        "endMs": 13885
      },
      {
        "text": "cada",
        "startMs": 13897,
        "endMs": 14167
      }
    ]
  },
  {
    "startMs": 14179,
    "endMs": 15516,
    "words": [
      {
        "text": "palabra",
        "startMs": 14179,
        "endMs": 14596
      },
      {
        "text": "que",
        "startMs": 14608,
        "endMs": 14743
      },
      {
        "text": "sale",
        "startMs": 14755,
        "endMs": 15098
      },
      {
        "text": "en",
        "startMs": 15110,
        "endMs": 15220
      },
      {
        "text": "el",
        "startMs": 15233,
        "endMs": 15356
      }
    ]
  },
  {
    "startMs": 15368,
    "endMs": 16508,
    "words": [
      {
        "text": "altavoz",
        "startMs": 15368,
        "endMs": 15797
      },
      {
        "text": "del",
        "startMs": 15809,
        "endMs": 15944
      },
      {
        "text": "pueblo.",
        "startMs": 15956,
        "endMs": 16348
      }
    ]
  },
  {
    "startMs": 17194,
    "endMs": 18825,
    "words": [
      {
        "text": "Los",
        "startMs": 17194,
        "endMs": 17402
      },
      {
        "text": "viejos",
        "startMs": 17414,
        "endMs": 17782
      },
      {
        "text": "hablan",
        "startMs": 17794,
        "endMs": 18051
      },
      {
        "text": "en",
        "startMs": 18064,
        "endMs": 18187
      },
      {
        "text": "códigos",
        "startMs": 18199,
        "endMs": 18665
      }
    ]
  },
  {
    "startMs": 18676,
    "endMs": 20062,
    "words": [
      {
        "text": "raros",
        "startMs": 18676,
        "endMs": 19007
      },
      {
        "text": "para",
        "startMs": 19020,
        "endMs": 19204
      },
      {
        "text": "sobrevivir.",
        "startMs": 19216,
        "endMs": 19902
      }
    ]
  },
  {
    "startMs": 20748,
    "endMs": 21900,
    "words": [
      {
        "text": "Mi",
        "startMs": 20748,
        "endMs": 20907
      },
      {
        "text": "mamá",
        "startMs": 20919,
        "endMs": 21164
      },
      {
        "text": "me",
        "startMs": 21176,
        "endMs": 21274
      },
      {
        "text": "enseñó",
        "startMs": 21287,
        "endMs": 21704
      },
      {
        "text": "a",
        "startMs": 21716,
        "endMs": 21740
      }
    ]
  },
  {
    "startMs": 21752,
    "endMs": 23298,
    "words": [
      {
        "text": "decir",
        "startMs": 21752,
        "endMs": 22120
      },
      {
        "text": "crepúsculo",
        "startMs": 22132,
        "endMs": 22745
      },
      {
        "text": "en",
        "startMs": 22757,
        "endMs": 22855
      },
      {
        "text": "vez",
        "startMs": 22868,
        "endMs": 23052
      },
      {
        "text": "de",
        "startMs": 23064,
        "endMs": 23138
      }
    ]
  },
  {
    "startMs": 23150,
    "endMs": 24424,
    "words": [
      {
        "text": "noche",
        "startMs": 23150,
        "endMs": 23493
      },
      {
        "text": "y",
        "startMs": 23505,
        "endMs": 23591
      },
      {
        "text": "bruma",
        "startMs": 23603,
        "endMs": 23909
      },
      {
        "text": "en",
        "startMs": 23922,
        "endMs": 24045
      },
      {
        "text": "vez",
        "startMs": 24056,
        "endMs": 24264
      }
    ]
  },
  {
    "startMs": 24277,
    "endMs": 24903,
    "words": [
      {
        "text": "de",
        "startMs": 24277,
        "endMs": 24363
      },
      {
        "text": "frío.",
        "startMs": 24375,
        "endMs": 24743
      }
    ]
  },
  {
    "startMs": 25588,
    "endMs": 26165,
    "words": [
      {
        "text": "Ayer,",
        "startMs": 25588,
        "endMs": 26005
      }
    ]
  },
  {
    "startMs": 26324,
    "endMs": 27722,
    "words": [
      {
        "text": "el",
        "startMs": 26324,
        "endMs": 26434
      },
      {
        "text": "panadero",
        "startMs": 26446,
        "endMs": 26875
      },
      {
        "text": "dijo",
        "startMs": 26887,
        "endMs": 27193
      },
      {
        "text": "pan",
        "startMs": 27206,
        "endMs": 27427
      },
      {
        "text": "al",
        "startMs": 27439,
        "endMs": 27562
      }
    ]
  },
  {
    "startMs": 27574,
    "endMs": 29106,
    "words": [
      {
        "text": "mismo",
        "startMs": 27574,
        "endMs": 27929
      },
      {
        "text": "tiempo",
        "startMs": 27941,
        "endMs": 28296
      },
      {
        "text": "que",
        "startMs": 28309,
        "endMs": 28432
      },
      {
        "text": "un",
        "startMs": 28444,
        "endMs": 28567
      },
      {
        "text": "niño…",
        "startMs": 28578,
        "endMs": 28946
      }
    ]
  },
  {
    "startMs": 29216,
    "endMs": 30968,
    "words": [
      {
        "text": "y",
        "startMs": 29216,
        "endMs": 29290
      },
      {
        "text": "solo",
        "startMs": 29301,
        "endMs": 29607
      },
      {
        "text": "quedaron",
        "startMs": 29620,
        "endMs": 30024
      },
      {
        "text": "sus",
        "startMs": 30037,
        "endMs": 30196
      },
      {
        "text": "zapatos.",
        "startMs": 30208,
        "endMs": 30808
      }
    ]
  },
  {
    "startMs": 31654,
    "endMs": 32991,
    "words": [
      {
        "text": "Yo",
        "startMs": 31654,
        "endMs": 31813
      },
      {
        "text": "llevo",
        "startMs": 31826,
        "endMs": 32083
      },
      {
        "text": "tres",
        "startMs": 32096,
        "endMs": 32353
      },
      {
        "text": "meses",
        "startMs": 32365,
        "endMs": 32671
      },
      {
        "text": "sin",
        "startMs": 32684,
        "endMs": 32831
      }
    ]
  },
  {
    "startMs": 32843,
    "endMs": 34694,
    "words": [
      {
        "text": "pronunciar",
        "startMs": 32843,
        "endMs": 33419
      },
      {
        "text": "ni",
        "startMs": 33431,
        "endMs": 33566
      },
      {
        "text": "una",
        "startMs": 33578,
        "endMs": 33774
      },
      {
        "text": "sola",
        "startMs": 33787,
        "endMs": 34081
      },
      {
        "text": "sílaba",
        "startMs": 34093,
        "endMs": 34534
      }
    ]
  },
  {
    "startMs": 34547,
    "endMs": 36104,
    "words": [
      {
        "text": "porque",
        "startMs": 34547,
        "endMs": 34841
      },
      {
        "text": "el",
        "startMs": 34853,
        "endMs": 34963
      },
      {
        "text": "alcalde",
        "startMs": 34976,
        "endMs": 35380
      },
      {
        "text": "anunció",
        "startMs": 35392,
        "endMs": 35809
      },
      {
        "text": "que",
        "startMs": 35821,
        "endMs": 35944
      }
    ]
  },
  {
    "startMs": 35956,
    "endMs": 37305,
    "words": [
      {
        "text": "ya",
        "startMs": 35956,
        "endMs": 36128
      },
      {
        "text": "casi",
        "startMs": 36140,
        "endMs": 36483
      },
      {
        "text": "se",
        "startMs": 36495,
        "endMs": 36630
      },
      {
        "text": "acaban",
        "startMs": 36642,
        "endMs": 36985
      },
      {
        "text": "las",
        "startMs": 36998,
        "endMs": 37145
      }
    ]
  },
  {
    "startMs": 37157,
    "endMs": 39106,
    "words": [
      {
        "text": "palabras",
        "startMs": 37157,
        "endMs": 37610
      },
      {
        "text": "fáciles",
        "startMs": 37623,
        "endMs": 38113
      },
      {
        "text": "del",
        "startMs": 38125,
        "endMs": 38248
      },
      {
        "text": "diccionario.",
        "startMs": 38260,
        "endMs": 38946
      }
    ]
  },
  {
    "startMs": 39792,
    "endMs": 41055,
    "words": [
      {
        "text": "El",
        "startMs": 39792,
        "endMs": 39988
      },
      {
        "text": "silencio",
        "startMs": 40000,
        "endMs": 40515
      },
      {
        "text": "duele.",
        "startMs": 40527,
        "endMs": 40895
      }
    ]
  },
  {
    "startMs": 41752,
    "endMs": 42991,
    "words": [
      {
        "text": "Esta",
        "startMs": 41752,
        "endMs": 42034
      },
      {
        "text": "mañana",
        "startMs": 42047,
        "endMs": 42464
      },
      {
        "text": "vi",
        "startMs": 42476,
        "endMs": 42635
      },
      {
        "text": "a",
        "startMs": 42647,
        "endMs": 42696
      },
      {
        "text": "la",
        "startMs": 42708,
        "endMs": 42831
      }
    ]
  },
  {
    "startMs": 42843,
    "endMs": 44363,
    "words": [
      {
        "text": "chica",
        "startMs": 42843,
        "endMs": 43174
      },
      {
        "text": "que",
        "startMs": 43186,
        "endMs": 43309
      },
      {
        "text": "me",
        "startMs": 43321,
        "endMs": 43407
      },
      {
        "text": "gusta",
        "startMs": 43419,
        "endMs": 43738
      },
      {
        "text": "sentada",
        "startMs": 43750,
        "endMs": 44203
      }
    ]
  },
  {
    "startMs": 44216,
    "endMs": 44891,
    "words": [
      {
        "text": "en",
        "startMs": 44216,
        "endMs": 44265
      },
      {
        "text": "la",
        "startMs": 44277,
        "endMs": 44351
      },
      {
        "text": "plaza,",
        "startMs": 44363,
        "endMs": 44731
      }
    ]
  },
  {
    "startMs": 44988,
    "endMs": 45932,
    "words": [
      {
        "text": "llorando",
        "startMs": 44988,
        "endMs": 45368
      },
      {
        "text": "sola.",
        "startMs": 45380,
        "endMs": 45772
      }
    ]
  },
  {
    "startMs": 46618,
    "endMs": 47415,
    "words": [
      {
        "text": "Me",
        "startMs": 46618,
        "endMs": 46777
      },
      {
        "text": "acerqué,",
        "startMs": 46789,
        "endMs": 47255
      }
    ]
  },
  {
    "startMs": 47574,
    "endMs": 48910,
    "words": [
      {
        "text": "miré",
        "startMs": 47574,
        "endMs": 47819
      },
      {
        "text": "el",
        "startMs": 47831,
        "endMs": 47954
      },
      {
        "text": "altavoz",
        "startMs": 47966,
        "endMs": 48432
      },
      {
        "text": "que",
        "startMs": 48444,
        "endMs": 48554
      },
      {
        "text": "ya",
        "startMs": 48566,
        "endMs": 48750
      }
    ]
  },
  {
    "startMs": 48762,
    "endMs": 50050,
    "words": [
      {
        "text": "se",
        "startMs": 48762,
        "endMs": 48885
      },
      {
        "text": "estaba",
        "startMs": 48897,
        "endMs": 49216
      },
      {
        "text": "encendiendo…",
        "startMs": 49228,
        "endMs": 49890
      }
    ]
  },
  {
    "startMs": 50123,
    "endMs": 51471,
    "words": [
      {
        "text": "y",
        "startMs": 50123,
        "endMs": 50221
      },
      {
        "text": "rompí",
        "startMs": 50233,
        "endMs": 50625
      },
      {
        "text": "mi",
        "startMs": 50637,
        "endMs": 50760
      },
      {
        "text": "libreta.",
        "startMs": 50772,
        "endMs": 51311
      }
    ]
  },
  {
    "startMs": 52157,
    "endMs": 53358,
    "words": [
      {
        "text": "La",
        "startMs": 52157,
        "endMs": 52316
      },
      {
        "text": "miré",
        "startMs": 52328,
        "endMs": 52573
      },
      {
        "text": "a",
        "startMs": 52586,
        "endMs": 52635
      },
      {
        "text": "los",
        "startMs": 52647,
        "endMs": 52843
      },
      {
        "text": "ojos",
        "startMs": 52855,
        "endMs": 53198
      }
    ]
  },
  {
    "startMs": 53211,
    "endMs": 53885,
    "words": [
      {
        "text": "y",
        "startMs": 53211,
        "endMs": 53260
      },
      {
        "text": "le",
        "startMs": 53272,
        "endMs": 53358
      },
      {
        "text": "dije:",
        "startMs": 53370,
        "endMs": 53725
      }
    ]
  },
  {
    "startMs": 54020,
    "endMs": 54682,
    "words": [
      {
        "text": "te",
        "startMs": 54020,
        "endMs": 54130
      },
      {
        "text": "quiero.",
        "startMs": 54142,
        "endMs": 54522
      }
    ]
  },
  {
    "startMs": 55368,
    "endMs": 56839,
    "words": [
      {
        "text": "Ella",
        "startMs": 55368,
        "endMs": 55625
      },
      {
        "text": "levantó",
        "startMs": 55637,
        "endMs": 56078
      },
      {
        "text": "la",
        "startMs": 56091,
        "endMs": 56189
      },
      {
        "text": "cabeza,",
        "startMs": 56201,
        "endMs": 56679
      }
    ]
  },
  {
    "startMs": 56949,
    "endMs": 58334,
    "words": [
      {
        "text": "sonrió",
        "startMs": 56949,
        "endMs": 57341
      },
      {
        "text": "entre",
        "startMs": 57353,
        "endMs": 57598
      },
      {
        "text": "lágrimas…",
        "startMs": 57610,
        "endMs": 58174
      }
    ]
  },
  {
    "startMs": 58419,
    "endMs": 60160,
    "words": [
      {
        "text": "y",
        "startMs": 58419,
        "endMs": 58480
      },
      {
        "text": "me",
        "startMs": 58493,
        "endMs": 58616
      },
      {
        "text": "respondió",
        "startMs": 58627,
        "endMs": 59117
      },
      {
        "text": "exactamente",
        "startMs": 59130,
        "endMs": 59890
      },
      {
        "text": "lo",
        "startMs": 59902,
        "endMs": 60000
      }
    ]
  },
  {
    "startMs": 60012,
    "endMs": 60564,
    "words": [
      {
        "text": "mismo.",
        "startMs": 60012,
        "endMs": 60404
      }
    ]
  },
  {
    "startMs": 61250,
    "endMs": 62342,
    "words": [
      {
        "text": "Por",
        "startMs": 61250,
        "endMs": 61422
      },
      {
        "text": "primera",
        "startMs": 61434,
        "endMs": 61777
      },
      {
        "text": "vez",
        "startMs": 61789,
        "endMs": 62010
      },
      {
        "text": "en",
        "startMs": 62022,
        "endMs": 62096
      },
      {
        "text": "la",
        "startMs": 62108,
        "endMs": 62182
      }
    ]
  },
  {
    "startMs": 62194,
    "endMs": 62844,
    "words": [
      {
        "text": "historia,",
        "startMs": 62194,
        "endMs": 62684
      }
    ]
  },
  {
    "startMs": 62953,
    "endMs": 64118,
    "words": [
      {
        "text": "a",
        "startMs": 62953,
        "endMs": 63063
      },
      {
        "text": "nadie",
        "startMs": 63076,
        "endMs": 63382
      },
      {
        "text": "en",
        "startMs": 63395,
        "endMs": 63481
      },
      {
        "text": "el",
        "startMs": 63493,
        "endMs": 63616
      },
      {
        "text": "pueblo",
        "startMs": 63627,
        "endMs": 63958
      }
    ]
  },
  {
    "startMs": 63971,
    "endMs": 65773,
    "words": [
      {
        "text": "le",
        "startMs": 63971,
        "endMs": 64069
      },
      {
        "text": "importó",
        "startMs": 64081,
        "endMs": 64547
      },
      {
        "text": "dónde",
        "startMs": 64559,
        "endMs": 64804
      },
      {
        "text": "aparecimos.",
        "startMs": 64816,
        "endMs": 65613
      }
    ]
  },
  {
    "startMs": 66458,
    "endMs": 67843,
    "words": [
      {
        "text": "¿Tú",
        "startMs": 66458,
        "endMs": 66568
      },
      {
        "text": "qué",
        "startMs": 66581,
        "endMs": 66704
      },
      {
        "text": "palabra",
        "startMs": 66716,
        "endMs": 67071
      },
      {
        "text": "dirías?",
        "startMs": 67083,
        "endMs": 67683
      }
    ]
  }
];
