// CSV 및 JSON 데이터 로더

class DataLoader {
    constructor() {
        this.provinces = {};
        this.areas = {};
        this.factions = {};
        this.provincesGeo = null;
    }

    // CSV 파싱 유틸리티
    parseCSV(text) {
        const lines = text.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/→/g, ''));
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].replace(/^\s*\d+→/, ''); // 줄 번호 제거
            const values = line.split(',').map(v => v.trim());

            if (values.length >= headers.length) {
                const row = {};
                headers.forEach((header, index) => {
                    row[header] = values[index];
                });
                data.push(row);
            }
        }

        return data;
    }

    // definition.csv 로드 (영토 정의)
    async loadDefinitions() {
        try {
            const response = await fetch('Resources/definition.csv');
            const text = await response.text();
            const lines = text.trim().split('\n');

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].replace(/^\s*\d+→/, '');
                const parts = line.split(';');

                if (parts.length >= 5) {
                    const id = parseInt(parts[0]);
                    const r = parseInt(parts[1]);
                    const g = parseInt(parts[2]);
                    const b = parseInt(parts[3]);
                    const name = parts[4].trim();

                    this.provinces[id] = {
                        id: id,
                        name: name,
                        color: `rgb(${r},${g},${b})`,
                        r: r,
                        g: g,
                        b: b,
                        owner: null,
                        defenseNumbers: []
                    };
                }
            }

            console.log('Loaded definitions:', Object.keys(this.provinces).length);
            return true;
        } catch (error) {
            console.error('Error loading definitions:', error);
            return false;
        }
    }

    // area.csv 로드 (지역 정보)
    async loadAreas() {
        try {
            const response = await fetch('Resources/area.csv');
            const text = await response.text();
            const lines = text.trim().split('\n');

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].replace(/^\s*\d+→/, '');
                const parts = line.split(',');

                if (parts.length >= 3) {
                    const areaName = parts[0].trim();
                    const provinceId = parseInt(parts[1]);
                    const point = parseInt(parts[2]);

                    if (!this.areas[areaName]) {
                        this.areas[areaName] = {
                            name: areaName,
                            provinces: [],
                            bonusPoints: point
                        };
                    }

                    this.areas[areaName].provinces.push(provinceId);

                    // 영토에 지역 정보 추가
                    if (this.provinces[provinceId]) {
                        this.provinces[provinceId].area = areaName;
                        this.provinces[provinceId].points = point;
                    }
                }
            }

            console.log('Loaded areas:', Object.keys(this.areas).length);
            return true;
        } catch (error) {
            console.error('Error loading areas:', error);
            return false;
        }
    }

    // scenario.csv 로드 (시나리오 데이터)
    async loadScenario(scenarioNumber = 1) {
        try {
            const response = await fetch(`Resources/Scenarios/scenario${scenarioNumber}.csv`);
            const text = await response.text();
            const lines = text.trim().split('\n');

            this.factions = {};

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].replace(/^\s*\d+→/, '');
                const parts = line.split(',');

                if (parts.length >= 5) {
                    const clanName = parts[0].trim();
                    const provincesStr = parts[1].trim();
                    const r = parseInt(parts[2]);
                    const g = parseInt(parts[3]);
                    const b = parseInt(parts[4]);

                    // 세미콜론으로 구분된 영토 번호들
                    const provinceIds = provincesStr.split(';').map(id => parseInt(id.trim()));

                    this.factions[clanName] = {
                        id: clanName,
                        name: clanName,
                        color: `rgb(${r},${g},${b})`,
                        startProvinces: provinceIds,
                        portrait: `Resources/Portraits/${clanName.toLowerCase()}.png`
                    };

                    // 각 영토에 소유자 설정
                    provinceIds.forEach(provinceId => {
                        if (this.provinces[provinceId]) {
                            this.provinces[provinceId].owner = clanName;
                        }
                    });
                }
            }

            console.log('Loaded scenario:', Object.keys(this.factions).length, 'factions');
            return true;
        } catch (error) {
            console.error('Error loading scenario:', error);
            return false;
        }
    }

    // provinces_data.json 로드 (지도 폴리곤 데이터)
    async loadProvincesGeo() {
        try {
            const response = await fetch('Resources/provinces_data.json');
            this.provincesGeo = await response.json();
            console.log('Loaded provinces geometry');
            return true;
        } catch (error) {
            console.error('Error loading provinces geometry:', error);
            return false;
        }
    }

    // 방어 숫자 무작위 생성
    generateDefenseNumbers() {
        const provinceIds = Object.keys(this.provinces);

        // 무작위로 5개 영토를 선택하여 방어수 1개만 부여
        const shuffled = [...provinceIds].sort(() => Math.random() - 0.5);
        const singleDefenseIds = new Set(shuffled.slice(0, 5));

        Object.values(this.provinces).forEach(province => {
            const defenseNumbers = [];

            // 이 영토가 방어수 1개 그룹에 속하는지 확인
            const count = singleDefenseIds.has(province.id.toString()) ? 1 : 2;

            // 중복 없이 1-6 사이의 숫자를 count개만큼 선택
            const available = [1, 2, 3, 4, 5, 6];
            for (let i = 0; i < count; i++) {
                const index = Math.floor(Math.random() * available.length);
                defenseNumbers.push(available[index]);
                available.splice(index, 1);
            }

            province.defenseNumbers = defenseNumbers.sort((a, b) => a - b);
        });
    }

    // 모든 데이터 로드
    async loadAll(scenarioNumber = 1) {
        await this.loadDefinitions();
        await this.loadAreas();
        await this.loadScenario(scenarioNumber);
        await this.loadProvincesGeo();
        this.generateDefenseNumbers();
        // 인접 관계는 map.js의 calculatePolygonNeighbors()에서 계산

        console.log('All game data loaded');

        return {
            provinces: this.provinces,
            areas: this.areas,
            factions: this.factions,
            provincesGeo: this.provincesGeo
        };
    }
}
