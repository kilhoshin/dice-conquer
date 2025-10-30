// 메인 게임 로직

class DiceConquerGame {
    constructor() {
        this.map = null;
        this.gameState = null;
        this.playerFaction = null;
        this.aiPlayers = [];
        this.territories = null;
        this.factions = null;

        this.init();
    }

    // 게임 초기화
    init() {
        // 화면 요소 참조
        this.screens = {
            start: document.getElementById('startScreen'),
            scenario: document.getElementById('scenarioScreen'),
            faction: document.getElementById('factionScreen'),
            game: document.getElementById('gameScreen')
        };

        this.selectedScenario = 1;

        // 모달 참조
        this.modals = {
            dice: document.getElementById('diceModal'),
            battle: document.getElementById('battleModal'),
            gameOver: document.getElementById('gameOverModal'),
            factionConfirm: document.getElementById('factionConfirmModal')
        };

        // UI 요소 참조
        this.ui = {
            troopCount: document.getElementById('troopCount'),
            diceMax: document.getElementById('diceMax'),
            regionBonus: document.getElementById('regionBonus'),
            playerFaction: document.getElementById('playerFaction'),
            playerTerritories: document.getElementById('playerTerritories'),
            battleLog: document.getElementById('battleLog'),
            territoryInfo: document.getElementById('territoryInfo'),
            factionStatus: document.getElementById('factionStatus')
        };

        // 이벤트 리스너 등록
        this.setupEventListeners();

        // 저장된 게임 확인
        this.checkSavedGame();
    }

    // 이벤트 리스너 설정
    setupEventListeners() {
        // 시작 화면 버튼
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.showScenarioSelection();
        });

        document.getElementById('continueBtn').addEventListener('click', () => {
            this.loadGame();
        });

        document.getElementById('tutorialBtn').addEventListener('click', () => {
            this.startTutorial();
        });

        // 시나리오 선택 화면
        document.getElementById('backToMenuFromScenario').addEventListener('click', () => {
            this.showScreen('start');
        });

        // 세력 선택 화면
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            this.showScreen('scenario');
        });

        // 게임 화면 버튼
        document.getElementById('recruitBtn').addEventListener('click', () => {
            this.recruitTroops();
        });

        document.getElementById('endTurnBtn').addEventListener('click', () => {
            this.endPlayerTurn();
        });

        document.getElementById('saveGameBtn').addEventListener('click', () => {
            this.saveGame();
        });

        document.getElementById('quitGameBtn').addEventListener('click', () => {
            if (confirm('Quit game? (Progress will not be saved)')) {
                this.showScreen('start');
            }
        });

        // 줌 컨트롤 버튼
        document.getElementById('zoomInBtn').addEventListener('click', () => {
            if (this.map) {
                this.map.zoomIn();
            }
        });

        document.getElementById('zoomOutBtn').addEventListener('click', () => {
            if (this.map) {
                this.map.zoomOut();
            }
        });

        document.getElementById('zoomResetBtn').addEventListener('click', () => {
            if (this.map) {
                this.map.resetZoom();
            }
        });

        // 모달 닫기 버튼
        document.getElementById('closeDiceModal').addEventListener('click', () => {
            this.closeModal('dice');
        });

        document.getElementById('closeBattleModal').addEventListener('click', () => {
            this.closeModal('battle');
        });

        document.getElementById('backToMenuFromGame').addEventListener('click', () => {
            this.showScreen('start');
            this.closeModal('gameOver');
        });

        // 세력 확인 모달
        document.getElementById('factionConfirmYes').addEventListener('click', () => {
            this.confirmFactionSelection(true);
        });

        document.getElementById('factionConfirmNo').addEventListener('click', () => {
            this.confirmFactionSelection(false);
        });
    }

    // 저장된 게임 확인
    checkSavedGame() {
        const GAME_VERSION = '2.0'; // 주사위 1-6 업데이트
        const saved = localStorage.getItem('diceConquerSave');
        const continueBtn = document.getElementById('continueBtn');

        if (saved) {
            try {
                const saveData = JSON.parse(saved);
                // 버전이 맞지 않으면 저장 데이터 무효화
                if (!saveData.version || saveData.version !== GAME_VERSION) {
                    localStorage.removeItem('diceConquerSave');
                    continueBtn.style.display = 'none';
                    console.log('이전 버전의 저장 데이터가 삭제되었습니다.');
                } else {
                    continueBtn.style.display = 'block';
                }
            } catch (e) {
                localStorage.removeItem('diceConquerSave');
                continueBtn.style.display = 'none';
            }
        } else {
            continueBtn.style.display = 'none';
        }
    }

    // 화면 전환
    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        this.screens[screenName].classList.add('active');
    }

    // 시나리오 선택 화면 표시
    showScenarioSelection() {
        const scenarioList = document.getElementById('scenarioList');
        scenarioList.innerHTML = '';

        const scenarios = [
            { id: 1, name: "TOKUGAWA'S BIRTH", description: '1543' },
            { id: 2, name: 'OKEHAZAMA', description: '1560' },
            { id: 3, name: 'ODA, CONFLICT', description: '1570' },
            { id: 4, name: 'ODA, RISE TO POWER', description: '1575' },
            { id: 5, name: 'AH, HONNOJI', description: '1582' },
            { id: 6, name: 'AFTER HONNOJI', description: '1582' },
            { id: 7, name: 'HASHIBA ARISE', description: '1585' },
            { id: 8, name: 'SEKIGAHARA BATTLE', description: '1600' }
        ];

        scenarios.forEach(scenario => {
            const item = document.createElement('div');
            item.className = 'scenario-item';

            const imagePath = `Resources/UI/scenario${scenario.id}.png`;
            item.innerHTML = `
                <img src="${imagePath}"
                     alt="${scenario.name}"
                     onerror="this.style.display='none'">
            `;

            item.addEventListener('click', async () => {
                // 모든 아이템의 selected 클래스 제거
                document.querySelectorAll('.scenario-item').forEach(i => i.classList.remove('selected'));
                item.classList.add('selected');

                this.selectedScenario = scenario.id;
                await this.renderScenarioMap(scenario.id);
            });

            scenarioList.appendChild(item);
        });

        this.showScreen('scenario');
    }

    // 시나리오 맵 렌더링
    async renderScenarioMap(scenarioNumber) {
        this.showLoadingMessage('Loading scenario map...');

        try {
            // 데이터 로드
            const dataLoader = new DataLoader();
            await dataLoader.loadDefinitions();
            await dataLoader.loadAreas();
            await dataLoader.loadScenario(scenarioNumber);
            await dataLoader.loadProvincesGeo();

            this.scenarioData = {
                provinces: dataLoader.provinces,
                factions: dataLoader.factions,
                areas: dataLoader.areas,
                provincesGeo: dataLoader.provincesGeo
            };

            console.log('시나리오 데이터 로드 완료:', this.scenarioData);

            // 맵 렌더링
            const svgElement = document.getElementById('scenarioMap');
            if (!this.scenarioMap) {
                this.scenarioMap = new GameMap(svgElement);
            }

            this.scenarioMap.render(this.scenarioData.provinces, this.scenarioData.factions, this.scenarioData.provincesGeo);

            // 인접 관계 계산
            if (this.scenarioData.provincesGeo) {
                this.scenarioMap.calculatePolygonNeighbors();
            }

            // 맵 클릭 이벤트 설정
            this.scenarioMap.onTerritoryClick((territoryId) => {
                console.log('영토 클릭됨:', territoryId);
                const territory = this.scenarioData.provinces[territoryId];
                console.log('영토 정보:', territory);

                if (territory && territory.owner) {
                    console.log('세력 확인 모달 표시:', territory.owner);
                    this.showFactionConfirm(territory.owner);
                } else {
                    console.log('소유자가 없는 영토입니다.');
                }
            });

            // 타이틀 표시
            const title = document.getElementById('scenarioMapTitle');
            const scenarios = [
                "TOKUGAWA'S BIRTH 1543",
                'OKEHAZAMA 1560',
                'ODA, CONFLICT 1570',
                'ODA, RISE TO POWER 1575',
                'AH, HONNOJI 1582',
                'AFTER HONNOJI 1582',
                'HASHIBA ARISE 1585',
                'SEKIGAHARA BATTLE 1600'
            ];
            title.textContent = scenarios[scenarioNumber - 1];
            title.style.display = 'block';

            this.hideLoadingMessage();
        } catch (error) {
            console.error('시나리오 맵 로드 실패:', error);
            this.hideLoadingMessage();
            alert('Failed to load scenario map.');
        }
    }

    // 세력 확인 모달 표시
    showFactionConfirm(factionId) {
        console.log('showFactionConfirm 호출됨, factionId:', factionId);
        console.log('scenarioData.factions:', this.scenarioData.factions);

        const faction = this.scenarioData.factions[factionId];
        if (!faction) {
            console.error('세력을 찾을 수 없습니다:', factionId);
            return;
        }

        console.log('세력 정보:', faction);

        this.pendingFactionSelection = factionId;

        const message = document.getElementById('factionConfirmMessage');
        console.log('메시지 요소:', message);

        if (message) {
            message.textContent = `Start game as ${faction.name}?`;
            console.log('메시지 설정 완료:', message.textContent);
        } else {
            console.error('factionConfirmMessage 요소를 찾을 수 없습니다!');
        }

        console.log('모달 객체:', this.modals);
        console.log('factionConfirm 모달:', this.modals.factionConfirm);

        if (this.modals.factionConfirm) {
            console.log('모달에 active 클래스 추가 시도');
            this.modals.factionConfirm.classList.add('active');
            console.log('모달 클래스 목록:', this.modals.factionConfirm.classList);
            console.log('모달 display 스타일:', window.getComputedStyle(this.modals.factionConfirm).display);
        } else {
            console.error('factionConfirm 모달을 찾을 수 없습니다!');
        }
    }

    // 세력 확인 결과 처리
    confirmFactionSelection(confirmed) {
        this.closeModal('factionConfirm');

        if (confirmed && this.pendingFactionSelection) {
            // 게임 시작
            this.startNewGame(this.pendingFactionSelection, this.selectedScenario);
        }

        this.pendingFactionSelection = null;
    }

    // 세력 선택 화면 표시
    async showFactionSelection(scenarioNumber = null) {
        if (scenarioNumber === null) {
            scenarioNumber = this.selectedScenario;
        }
        this.showLoadingMessage('Loading factions...');

        // 시나리오 데이터 로드
        const dataLoader = new DataLoader();
        await dataLoader.loadDefinitions();
        await dataLoader.loadAreas();
        await dataLoader.loadScenario(scenarioNumber);

        const factionList = document.getElementById('factionList');
        factionList.innerHTML = '';

        Object.values(dataLoader.factions).forEach(faction => {
            const card = document.createElement('div');
            card.className = 'faction-card';
            card.style.borderColor = faction.color;

            card.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                    <img src="${faction.portrait}"
                         style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid ${faction.color};"
                         onerror="this.style.display='none'">
                    <div>
                        <h3 style="margin: 0;">${faction.name}</h3>
                        <p style="color: ${faction.color}; font-weight: bold; margin: 0;">${faction.id}</p>
                    </div>
                </div>
                <p><strong>Starting Territories:</strong> ${faction.startProvinces.length}</p>
            `;
            card.addEventListener('click', () => {
                this.startNewGame(faction.id, scenarioNumber);
            });
            factionList.appendChild(card);
        });

        this.showScreen('faction');
        this.hideLoadingMessage();
    }

    // 새 게임 시작 (실제 데이터 로드)
    async startNewGame(factionId, scenarioNumber = 1) {
        this.showLoadingMessage('Loading game data...');

        // DataLoader로 실제 데이터 로드
        const dataLoader = new DataLoader();
        const gameData = await dataLoader.loadAll(scenarioNumber);

        this.playerFaction = factionId;
        this.territories = gameData.provinces;
        this.factions = gameData.factions;
        this.areas = gameData.areas;
        this.provincesGeo = gameData.provincesGeo;

        // 게임 상태 초기화
        this.gameState = {
            turn: 1,
            phase: 'recruit',
            troops: 0,
            recruitDiceMax: 6, // 기본 주사위: 1-6
            completedRegions: [],
            scenarioNumber: scenarioNumber
        };

        // AI 플레이어 생성
        this.aiPlayers = [];
        Object.keys(this.factions).forEach(factionKey => {
            if (factionKey !== this.playerFaction) {
                this.aiPlayers.push(new AIPlayer(factionKey, this));
            }
        });

        // 맵 생성 및 렌더링
        const svgElement = document.getElementById('gameMap');
        this.map = new GameMap(svgElement);
        this.map.render(this.territories, this.factions, this.provincesGeo);

        // 인접 관계 계산 (폴리곤 기반)
        if (this.provincesGeo) {
            this.map.calculatePolygonNeighbors();
        }

        // 맵 클릭 이벤트 설정
        this.map.onTerritoryClick((territoryId) => {
            this.onTerritoryClicked(territoryId);
        });

        // 초기 주사위 MAX 계산 (시작 시 완전 점령한 지역이 있을 경우 대비)
        this.gameState.recruitDiceMax = this.recalculateRecruitDiceMax(this.playerFaction);
        console.log(`게임 시작: recruitDiceMax = ${this.gameState.recruitDiceMax}`);

        // UI 업데이트
        this.updateUI();

        // 게임 화면 표시
        this.showScreen('game');
        this.hideLoadingMessage();

        this.addLog(`Starting game as ${this.factions[this.playerFaction].name}!`, 'success');
    }

    // 로딩 메시지 표시
    showLoadingMessage(message) {
        // 기존 로딩 메시지가 있으면 먼저 제거
        this.hideLoadingMessage();

        // 간단한 로딩 표시
        const loading = document.createElement('div');
        loading.id = 'loadingMessage';
        loading.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            z-index: 9999;
            font-size: 18px;
        `;
        loading.textContent = message;
        document.body.appendChild(loading);
    }

    // 로딩 메시지 숨기기
    hideLoadingMessage() {
        const loading = document.getElementById('loadingMessage');
        if (loading) {
            loading.remove();
        }
    }

    // 영토 클릭 처리
    onTerritoryClicked(territoryId) {
        const territory = this.map.getTerritoryData(territoryId);

        // 영토 정보 표시
        this.showTerritoryInfo(territory);

        // 공격 페이즈에서만 공격 가능
        if (this.gameState.phase === 'attack' && this.gameState.troops > 0) {
            // 적 영토이고 인접한 경우에만 공격
            if (territory.owner !== this.playerFaction && this.isAdjacentToPlayer(territoryId)) {
                this.attackTerritory(territory);
            }
        }
    }

    // Show Territory Info
    showTerritoryInfo(territory) {
        const ownerName = territory.owner
            ? this.factions[territory.owner].name
            : 'Neutral';

        const areaName = territory.area || 'Unknown';

        this.ui.territoryInfo.innerHTML = `
            <p><strong>Territory:</strong> ${territory.name}</p>
            <p><strong>Owner:</strong> ${ownerName}</p>
            <p><strong>Defense:</strong> ${territory.defenseNumbers.join(', ')}</p>
            <p><strong>Region:</strong> ${areaName}</p>
        `;
    }

    // 플레이어와 인접한 영토인지 확인
    isAdjacentToPlayer(territoryId) {
        const playerTerritories = this.map.getTerritoriesByOwner(this.playerFaction);
        for (const playerTerritoryId of playerTerritories) {
            const territory = this.territories[playerTerritoryId];
            if (territory && territory.neighbors && territory.neighbors.includes(parseInt(territoryId))) {
                return true;
            }
        }
        return false;
    }

    // Recruit Troops
    recruitTroops() {
        if (this.gameState.phase !== 'recruit') {
            alert('You can only recruit at the start of your turn!');
            return;
        }

        // Recalculate max recruit dice based on controlled regions
        this.gameState.recruitDiceMax = this.recalculateRecruitDiceMax(this.playerFaction);
        this.updateUI();

        // Roll dice
        const dice = Math.floor(Math.random() * this.gameState.recruitDiceMax) + 1;
        this.gameState.troops = dice;
        this.gameState.phase = 'attack';

        // Show dice result modal
        this.showDiceResult(dice, `Recruited ${dice} troops! (Dice: 1-${this.gameState.recruitDiceMax})`);

        this.addLog(`Recruited: ${dice} troops (Dice: 1-${this.gameState.recruitDiceMax})`, 'success');
        this.updateUI();
        this.highlightAttackableTerritories();
    }

    // 공격 가능한 영토 하이라이트
    highlightAttackableTerritories() {
        const playerTerritories = this.map.getTerritoriesByOwner(this.playerFaction);
        const attackable = new Set();

        playerTerritories.forEach(territoryId => {
            const territory = this.territories[territoryId];
            if (!territory || !territory.neighbors) return;

            territory.neighbors.forEach(neighborId => {
                const neighbor = this.territories[neighborId];
                if (neighbor && neighbor.owner !== this.playerFaction) {
                    attackable.add(neighborId);
                }
            });
        });

        this.map.highlightAttackable(Array.from(attackable));
    }

    // Attack Territory
    attackTerritory(territory) {
        if (this.gameState.troops <= 0) {
            alert('Not enough troops!');
            return;
        }

        // Always consume 1 troop
        this.gameState.troops--;

        // Roll dice
        const dice = Math.floor(Math.random() * 6) + 1;

        // Determine attack result
        if (territory.defenseNumbers.includes(dice)) {
            // Attack successful
            this.map.updateTerritoryOwner(territory.id, this.playerFaction, this.factions);

            // Update territories data
            if (this.territories[territory.id]) {
                this.territories[territory.id].owner = this.playerFaction;
            }

            this.showBattleResult(territory, dice, true);
            this.addLog(`${territory.name} conquered! (Dice: ${dice}, Troops -1)`, 'success');
            this.checkRegionBonus();
            this.checkVictory();
            this.highlightAttackableTerritories();
        } else {
            // Attack failed
            this.showBattleResult(territory, dice, false);
            this.addLog(
                `${territory.name} attack failed (Dice: ${dice}, Defense: ${territory.defenseNumbers.join(',')}, Troops -1)`,
                'failure'
            );
        }

        // Remove highlight when out of troops
        if (this.gameState.troops <= 0) {
            this.map.highlightAttackable([]);
        }

        this.updateUI();
    }

    // 특정 세력의 주사위 MAX 재계산 (매 턴 시작 시 호출)
    recalculateRecruitDiceMax(factionId) {
        if (!this.areas) return 6;

        let diceMax = 6; // 기본값

        // 현재 완전 점령한 모든 지역의 보너스 합산
        Object.values(this.areas).forEach(area => {
            const allOwned = area.provinces.every(provinceId => {
                const territory = this.territories[provinceId];
                return territory && territory.owner === factionId;
            });

            if (allOwned) {
                diceMax += area.bonusPoints || 0;
            }
        });

        return diceMax;
    }

    // 리전 보너스 확인 (새로 점령 시 로그 출력용)
    checkRegionBonus() {
        if (!this.areas) return;

        Object.values(this.areas).forEach(area => {
            // 영토 ID로 변환해서 확인
            const allOwned = area.provinces.every(provinceId => {
                const territory = this.territories[provinceId];
                return territory && territory.owner === this.playerFaction;
            });

            if (allOwned && !this.gameState.completedRegions.includes(area.name)) {
                this.gameState.completedRegions.push(area.name);

                // area.csv의 Point 값만큼 증가
                const bonusPoints = area.bonusPoints || 1;

                this.addLog(
                    `${area.name} region conquered! Recruit dice +${bonusPoints}`,
                    'success'
                );
            } else if (!allOwned && this.gameState.completedRegions.includes(area.name)) {
                // 지역을 잃어버린 경우
                const index = this.gameState.completedRegions.indexOf(area.name);
                if (index > -1) {
                    this.gameState.completedRegions.splice(index, 1);
                }
            }
        });

        // 실제 주사위 MAX 재계산
        this.gameState.recruitDiceMax = this.recalculateRecruitDiceMax(this.playerFaction);
    }

    // 승리 조건 확인
    checkVictory() {
        const allTerritories = Object.keys(this.territories);
        const playerTerritories = this.map.getTerritoriesByOwner(this.playerFaction);

        if (playerTerritories.length === allTerritories.length) {
            this.showGameOver(true);
        }
    }

    // 플레이어 턴 종료
    async endPlayerTurn() {
        this.gameState.phase = 'ai';
        this.gameState.troops = 0;
        this.map.highlightAttackable([]);
        this.updateUI();

        this.addLog('=== AI Turn Started ===', 'ai');

        // AI 턴 실행
        for (const ai of this.aiPlayers) {
            // AI가 영토를 가지고 있는 경우에만 턴 실행
            const aiTerritories = this.map.getTerritoriesByOwner(ai.factionId);
            if (aiTerritories.length > 0) {
                await ai.executeTurn();
                this.updateUI();
            }
        }

        // AI 패배 확인
        this.checkAIElimination();

        // 플레이어 패배 확인
        const playerTerritories = this.map.getTerritoriesByOwner(this.playerFaction);
        if (playerTerritories.length === 0) {
            this.showGameOver(false);
            return;
        }

        // 다음 턴 시작
        this.gameState.turn++;
        this.gameState.phase = 'recruit';

        // 플레이어 턴 시작 시 주사위 MAX 재계산 (UI 표시용)
        this.gameState.recruitDiceMax = this.recalculateRecruitDiceMax(this.playerFaction);

        this.addLog(`=== Turn ${this.gameState.turn} Started ===`, 'success');
        this.updateUI();
    }

    // AI 제거 확인
    checkAIElimination() {
        this.aiPlayers = this.aiPlayers.filter(ai => {
            const territories = this.map.getTerritoriesByOwner(ai.factionId);
            if (territories.length === 0) {
                this.addLog(`${this.factions[ai.factionId].name} eliminated!`, 'failure');
                return false;
            }
            return true;
        });
    }

    // UI 업데이트
    updateUI() {
        if (!this.gameState) return; // gameState가 없으면 업데이트 안 함

        // 상태 정보
        this.ui.troopCount.textContent = this.gameState.troops;
        this.ui.diceMax.textContent = `1-${this.gameState.recruitDiceMax}`;
        this.ui.regionBonus.textContent = this.gameState.completedRegions.length;

        console.log(`UI 업데이트: recruitDiceMax = ${this.gameState.recruitDiceMax}`);

        // Player info
        const playerTerritories = this.map.getTerritoriesByOwner(this.playerFaction);
        this.ui.playerFaction.textContent = this.factions[this.playerFaction].name;
        this.ui.playerTerritories.textContent = `Territories: ${playerTerritories.length}/${Object.keys(this.territories).length}`;

        // 플레이어 초상화
        const portrait = document.getElementById('playerPortrait');
        if (portrait && this.factions[this.playerFaction].portrait) {
            portrait.src = this.factions[this.playerFaction].portrait;
            portrait.style.display = 'block';
        }

        // 버튼 상태
        const recruitBtn = document.getElementById('recruitBtn');
        const endTurnBtn = document.getElementById('endTurnBtn');

        recruitBtn.disabled = this.gameState.phase !== 'recruit';
        endTurnBtn.disabled = this.gameState.phase === 'ai';

        // 세력 현황
        this.updateFactionStatus();
    }

    // 세력 현황 업데이트
    updateFactionStatus() {
        this.ui.factionStatus.innerHTML = '';

        Object.values(this.factions).forEach(faction => {
            const territories = this.map.getTerritoriesByOwner(faction.id);
            const item = document.createElement('div');
            item.className = 'faction-status-item';
            if (territories.length === 0) {
                item.classList.add('eliminated');
            }

            item.innerHTML = `
                <h4 style="color: ${faction.color};">${faction.name}</h4>
                <p>Territories: ${territories.length}</p>
                <p>${territories.length === 0 ? 'Eliminated' : ''}</p>
            `;

            this.ui.factionStatus.appendChild(item);
        });
    }

    // 전투 로그 추가
    addLog(message, type = 'normal') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.textContent = message;
        this.ui.battleLog.appendChild(entry);
        this.ui.battleLog.scrollTop = this.ui.battleLog.scrollHeight;
    }

    // 주사위 결과 모달 표시
    showDiceResult(dice, message) {
        document.getElementById('diceResult').textContent = dice;
        document.getElementById('diceMessage').textContent = message;
        this.modals.dice.classList.add('active');
    }

    // Show Battle Result Modal
    showBattleResult(territory, dice, success) {
        const battleInfo = document.getElementById('battleInfo');
        battleInfo.innerHTML = `
            <p><strong>Target:</strong> ${territory.name}</p>
            <p><strong>Defense:</strong> ${territory.defenseNumbers.join(', ')}</p>
        `;

        document.getElementById('battleDiceResult').textContent = dice;

        const message = success
            ? `Victory! ${territory.name} conquered!`
            : `Defeat! Lost 1 troop. (Remaining: ${this.gameState.troops})`;

        document.getElementById('battleMessage').textContent = message;
        document.getElementById('battleMessage').style.color = success ? '#28a745' : '#dc3545';

        this.modals.battle.classList.add('active');
    }

    // Show Game Over Modal
    showGameOver(victory) {
        const title = document.getElementById('gameOverTitle');
        const message = document.getElementById('gameOverMessage');

        if (victory) {
            title.textContent = 'Total Victory!';
            title.style.color = '#28a745';
            message.textContent = `Congratulations! ${this.factions[this.playerFaction].name} unified all territories! (Turn ${this.gameState.turn})`;
        } else {
            title.textContent = 'Defeat...';
            title.style.color = '#dc3545';
            message.textContent = `${this.factions[this.playerFaction].name} has been eliminated...`;
        }

        this.modals.gameOver.classList.add('active');
    }

    // 모달 닫기
    closeModal(modalName) {
        this.modals[modalName].classList.remove('active');
    }

    // 게임 저장
    saveGame() {
        const GAME_VERSION = '2.0'; // 주사위 1-6 업데이트
        const saveData = {
            version: GAME_VERSION,
            playerFaction: this.playerFaction,
            territories: this.territories,
            gameState: this.gameState,
            factions: this.factions,
            areas: this.areas,
            timestamp: Date.now()
        };

        localStorage.setItem('diceConquerSave', JSON.stringify(saveData));
        alert('Game saved!');
        this.checkSavedGame();
    }

    // Load Game
    async loadGame() {
        const saved = localStorage.getItem('diceConquerSave');
        if (!saved) {
            alert('No saved game found!');
            return;
        }

        try {
            this.showLoadingMessage('Loading saved game...');

            const GAME_VERSION = '2.0'; // 주사위 1-6 업데이트
            const saveData = JSON.parse(saved);

            // Version check
            if (!saveData.version || saveData.version !== GAME_VERSION) {
                localStorage.removeItem('diceConquerSave');
                alert('Saved game is from an older version. Please start a new game.');
                this.hideLoadingMessage();
                this.checkSavedGame();
                return;
            }

            this.playerFaction = saveData.playerFaction;
            this.territories = saveData.territories;
            this.gameState = saveData.gameState;
            this.factions = saveData.factions;
            this.areas = saveData.areas || {};

            // 로드 시에도 주사위 MAX 재계산
            this.gameState.recruitDiceMax = this.recalculateRecruitDiceMax(this.playerFaction);

            // provinces_data.json 다시 로드
            const dataLoader = new DataLoader();
            await dataLoader.loadProvincesGeo();
            this.provincesGeo = dataLoader.provincesGeo;

            // AI 플레이어 재생성
            this.aiPlayers = [];
            Object.keys(this.factions).forEach(factionKey => {
                if (factionKey !== this.playerFaction) {
                    this.aiPlayers.push(new AIPlayer(factionKey, this));
                }
            });

            // 맵 재생성
            const svgElement = document.getElementById('gameMap');
            this.map = new GameMap(svgElement);
            this.map.render(this.territories, this.factions, this.provincesGeo);

            // 인접 관계 재계산
            if (this.provincesGeo) {
                this.map.calculatePolygonNeighbors();
            }

            this.map.onTerritoryClick((territoryId) => {
                this.onTerritoryClicked(territoryId);
            });

            this.updateUI();
            this.showScreen('game');
            this.hideLoadingMessage();

            this.addLog('Game loaded successfully!', 'success');
        } catch (error) {
            this.hideLoadingMessage();
            alert('Failed to load game!');
            console.error(error);
        }
    }

    // 지연 함수 (AI 턴 시각화용)
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // 튜토리얼 시작
    async startTutorial() {
        this.showLoadingMessage('Preparing tutorial...');

        try {
            // 먼저 시나리오 1 데이터를 로드하여 세력 목록 확인
            const dataLoader = new DataLoader();
            await dataLoader.loadDefinitions();
            await dataLoader.loadAreas();
            await dataLoader.loadScenario(1);

            // 첫 번째 세력 선택
            const firstFaction = Object.keys(dataLoader.factions)[0];

            // 튜토리얼용 새 게임 시작
            await this.startNewGame(firstFaction, 1);

            // 튜토리얼 매니저 생성 및 시작
            if (!this.tutorialManager) {
                this.tutorialManager = new TutorialManager(this);
            }
            this.tutorialManager.start();
        } catch (error) {
            this.hideLoadingMessage();
            alert('Failed to start tutorial!');
            console.error(error);
        }
    }
}


// 게임 시작
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new DiceConquerGame();
});
