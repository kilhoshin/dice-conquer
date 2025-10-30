// 게임 데이터 정의

// 세력 데이터
const FACTIONS = {
    oda: {
        id: 'oda',
        name: '오다 가문',
        nameJp: '織田氏',
        color: '#ff4444',
        startTerritories: ['owari', 'mino'],
        description: '오와리의 호걸. 천하통일을 노린다.'
    },
    tokugawa: {
        id: 'tokugawa',
        name: '도쿠가와 가문',
        nameJp: '徳川氏',
        color: '#44ff44',
        startTerritories: ['mikawa', 'totomi'],
        description: '미카와의 맹장. 충의의 무장.'
    },
    takeda: {
        id: 'takeda',
        name: '다케다 가문',
        nameJp: '武田氏',
        color: '#4444ff',
        startTerritories: ['kai', 'shinano'],
        description: '가이의 호랑이. 최강의 기마대를 보유.'
    },
    uesugi: {
        id: 'uesugi',
        name: '우에스기 가문',
        nameJp: '上杉氏',
        color: '#ff44ff',
        startTerritories: ['echigo', 'etchu'],
        description: '에치고의 용. 의를 중시하는 명장.'
    },
    mori: {
        id: 'mori',
        name: '모리 가문',
        nameJp: '毛利氏',
        color: '#ffaa44',
        startTerritories: ['aki', 'suo'],
        description: '서국의 맹주. 수군이 강력하다.'
    },
    hojo: {
        id: 'hojo',
        name: '호조 가문',
        nameJp: '北条氏',
        color: '#44ffff',
        startTerritories: ['sagami', 'musashi'],
        description: '관동의 패자. 견고한 성곽을 자랑.'
    }
};

// 리전 정의 (지방 단위)
const REGIONS = {
    kanto: {
        id: 'kanto',
        name: '관동',
        nameJp: '関東',
        territories: ['musashi', 'sagami', 'kozuke', 'shimotsuke']
    },
    chubu: {
        id: 'chubu',
        name: '중부',
        nameJp: '中部',
        territories: ['kai', 'shinano', 'echigo', 'etchu', 'mikawa', 'totomi', 'owari', 'mino']
    },
    kinki: {
        id: 'kinki',
        name: '긴키',
        nameJp: '近畿',
        territories: ['yamashiro', 'yamato', 'settsu', 'kawachi']
    },
    chugoku: {
        id: 'chugoku',
        name: '주고쿠',
        nameJp: '中国',
        territories: ['aki', 'suo', 'bingo', 'harima']
    },
    kyushu: {
        id: 'kyushu',
        name: '규슈',
        nameJp: '九州',
        territories: ['chikuzen', 'hizen', 'higo', 'bungo']
    }
};

// 영토 데이터
const TERRITORIES = {
    // 관동
    musashi: {
        id: 'musashi',
        name: '무사시',
        nameJp: '武蔵',
        region: 'kanto',
        neighbors: ['sagami', 'kozuke', 'shimotsuke'],
        position: { x: 650, y: 180 },
        owner: 'hojo',
        defenseNumbers: [2, 5]
    },
    sagami: {
        id: 'sagami',
        name: '사가미',
        nameJp: '相模',
        region: 'kanto',
        neighbors: ['musashi', 'kai'],
        position: { x: 620, y: 230 },
        owner: 'hojo',
        defenseNumbers: [3, 6]
    },
    kozuke: {
        id: 'kozuke',
        name: '코즈케',
        nameJp: '上野',
        region: 'kanto',
        neighbors: ['musashi', 'shimotsuke', 'shinano'],
        position: { x: 620, y: 130 },
        owner: null,
        defenseNumbers: [1]
    },
    shimotsuke: {
        id: 'shimotsuke',
        name: '시모츠케',
        nameJp: '下野',
        region: 'kanto',
        neighbors: ['musashi', 'kozuke'],
        position: { x: 680, y: 130 },
        owner: null,
        defenseNumbers: [4]
    },

    // 중부
    kai: {
        id: 'kai',
        name: '가이',
        nameJp: '甲斐',
        region: 'chubu',
        neighbors: ['sagami', 'shinano', 'totomi'],
        position: { x: 570, y: 250 },
        owner: 'takeda',
        defenseNumbers: [2, 4]
    },
    shinano: {
        id: 'shinano',
        name: '시나노',
        nameJp: '信濃',
        region: 'chubu',
        neighbors: ['kai', 'kozuke', 'echigo', 'etchu', 'mino'],
        position: { x: 550, y: 180 },
        owner: 'takeda',
        defenseNumbers: [1, 3, 5]
    },
    echigo: {
        id: 'echigo',
        name: '에치고',
        nameJp: '越後',
        region: 'chubu',
        neighbors: ['shinano', 'etchu'],
        position: { x: 540, y: 100 },
        owner: 'uesugi',
        defenseNumbers: [2, 6]
    },
    etchu: {
        id: 'etchu',
        name: '엣츄',
        nameJp: '越中',
        region: 'chubu',
        neighbors: ['echigo', 'shinano', 'mino'],
        position: { x: 490, y: 140 },
        owner: 'uesugi',
        defenseNumbers: [1, 4]
    },
    mikawa: {
        id: 'mikawa',
        name: '미카와',
        nameJp: '三河',
        region: 'chubu',
        neighbors: ['totomi', 'owari'],
        position: { x: 480, y: 280 },
        owner: 'tokugawa',
        defenseNumbers: [3, 5]
    },
    totomi: {
        id: 'totomi',
        name: '토토미',
        nameJp: '遠江',
        region: 'chubu',
        neighbors: ['kai', 'mikawa', 'owari'],
        position: { x: 520, y: 300 },
        owner: 'tokugawa',
        defenseNumbers: [2, 6]
    },
    owari: {
        id: 'owari',
        name: '오와리',
        nameJp: '尾張',
        region: 'chubu',
        neighbors: ['mikawa', 'totomi', 'mino', 'settsu'],
        position: { x: 440, y: 290 },
        owner: 'oda',
        defenseNumbers: [4, 5]
    },
    mino: {
        id: 'mino',
        name: '미노',
        nameJp: '美濃',
        region: 'chubu',
        neighbors: ['owari', 'shinano', 'etchu', 'settsu'],
        position: { x: 470, y: 230 },
        owner: 'oda',
        defenseNumbers: [1, 3, 6]
    },

    // 긴키
    yamashiro: {
        id: 'yamashiro',
        name: '야마시로',
        nameJp: '山城',
        region: 'kinki',
        neighbors: ['yamato', 'settsu'],
        position: { x: 380, y: 290 },
        owner: null,
        defenseNumbers: [2, 4, 6]
    },
    yamato: {
        id: 'yamato',
        name: '야마토',
        nameJp: '大和',
        region: 'kinki',
        neighbors: ['yamashiro', 'kawachi'],
        position: { x: 380, y: 330 },
        owner: null,
        defenseNumbers: [3, 5]
    },
    settsu: {
        id: 'settsu',
        name: '셋츠',
        nameJp: '摂津',
        region: 'kinki',
        neighbors: ['owari', 'mino', 'yamashiro', 'kawachi', 'harima'],
        position: { x: 360, y: 260 },
        owner: null,
        defenseNumbers: [1]
    },
    kawachi: {
        id: 'kawachi',
        name: '가와치',
        nameJp: '河内',
        region: 'kinki',
        neighbors: ['settsu', 'yamato', 'harima'],
        position: { x: 340, y: 310 },
        owner: null,
        defenseNumbers: [4]
    },

    // 주고쿠
    harima: {
        id: 'harima',
        name: '하리마',
        nameJp: '播磨',
        region: 'chugoku',
        neighbors: ['settsu', 'kawachi', 'bingo'],
        position: { x: 300, y: 280 },
        owner: null,
        defenseNumbers: [2, 5]
    },
    bingo: {
        id: 'bingo',
        name: '빙고',
        nameJp: '備後',
        region: 'chugoku',
        neighbors: ['harima', 'aki'],
        position: { x: 250, y: 290 },
        owner: null,
        defenseNumbers: [3]
    },
    aki: {
        id: 'aki',
        name: '아키',
        nameJp: '安芸',
        region: 'chugoku',
        neighbors: ['bingo', 'suo'],
        position: { x: 210, y: 300 },
        owner: 'mori',
        defenseNumbers: [1, 4, 6]
    },
    suo: {
        id: 'suo',
        name: '스오',
        nameJp: '周防',
        region: 'chugoku',
        neighbors: ['aki', 'chikuzen'],
        position: { x: 170, y: 320 },
        owner: 'mori',
        defenseNumbers: [2, 5]
    },

    // 규슈
    chikuzen: {
        id: 'chikuzen',
        name: '치쿠젠',
        nameJp: '筑前',
        region: 'kyushu',
        neighbors: ['suo', 'hizen', 'higo'],
        position: { x: 130, y: 380 },
        owner: null,
        defenseNumbers: [3, 6]
    },
    hizen: {
        id: 'hizen',
        name: '히젠',
        nameJp: '肥前',
        region: 'kyushu',
        neighbors: ['chikuzen', 'higo'],
        position: { x: 100, y: 420 },
        owner: null,
        defenseNumbers: [1, 4]
    },
    higo: {
        id: 'higo',
        name: '히고',
        nameJp: '肥後',
        region: 'kyushu',
        neighbors: ['chikuzen', 'hizen', 'bungo'],
        position: { x: 130, y: 450 },
        owner: null,
        defenseNumbers: [2]
    },
    bungo: {
        id: 'bungo',
        name: '분고',
        nameJp: '豊後',
        region: 'kyushu',
        neighbors: ['higo', 'chikuzen'],
        position: { x: 170, y: 410 },
        owner: null,
        defenseNumbers: [5]
    }
};

// 초기 게임 상태
const INITIAL_GAME_STATE = {
    turn: 1,
    phase: 'recruit', // 'recruit', 'attack', 'ai'
    currentPlayer: null,
    troops: 0,
    recruitDiceMax: 6, // 기본 주사위: 1-6
    completedRegions: [],
    eliminatedFactions: []
};
