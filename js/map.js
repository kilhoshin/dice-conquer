// 맵 렌더링 및 상호작용 관리

class GameMap {
    constructor(svgElement) {
        this.svg = svgElement;
        this.territories = {};
        this.selectedTerritory = null;
        this.provincesGeo = null;

        // 줌 & 팬 설정
        this.zoom = {
            scale: 1,
            translateX: 0,
            translateY: 0,
            minScale: 0.5,
            maxScale: 5
        };

        this.isPanning = false;
        this.startPan = { x: 0, y: 0 };
        this.hasDragged = false; // 드래그 여부 추적
        this.clickCallback = null; // 클릭 콜백 저장

        this.setupZoomAndPan();
        this.setupClickHandler(); // 클릭 핸들러 한 번만 등록
    }

    // 줌 & 팬 설정
    setupZoomAndPan() {
        // 마우스 휠로 줌
        this.svg.addEventListener('wheel', (e) => {
            e.preventDefault();

            const rect = this.svg.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const newScale = Math.max(this.zoom.minScale, Math.min(this.zoom.maxScale, this.zoom.scale * delta));

            // 마우스 포인터 위치 기준으로 줌
            const scaleFactor = newScale / this.zoom.scale;
            this.zoom.translateX = x - scaleFactor * (x - this.zoom.translateX);
            this.zoom.translateY = y - scaleFactor * (y - this.zoom.translateY);
            this.zoom.scale = newScale;

            this.applyTransform();
        }, { passive: false });

        // 드래그로 팬
        this.svg.addEventListener('mousedown', (e) => {
            if (e.button === 0) { // 좌클릭으로 팬 (Shift 불필요)
                this.startPan = { x: e.clientX, y: e.clientY };
                this.hasDragged = false; // 드래그 시작 시 리셋
                this.isPanning = true; // 일단 팬 가능 상태로 설정
                this.svg.style.cursor = 'grab';
            }
        });

        this.svg.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                const dx = e.clientX - this.startPan.x;
                const dy = e.clientY - this.startPan.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // 5px 이상 움직였을 때만 실제로 드래그로 간주
                if (distance > 5) {
                    this.hasDragged = true;
                    this.svg.style.cursor = 'grabbing';

                    this.zoom.translateX += dx;
                    this.zoom.translateY += dy;

                    this.startPan = { x: e.clientX, y: e.clientY };
                    this.applyTransform();
                    e.preventDefault();
                }
            }
        });

        this.svg.addEventListener('mouseup', () => {
            if (this.isPanning) {
                this.isPanning = false;
                this.svg.style.cursor = 'default';
            }
        });

        this.svg.addEventListener('mouseleave', () => {
            if (this.isPanning) {
                this.isPanning = false;
                this.svg.style.cursor = 'default';
            }
        });
    }

    // 변환 적용
    applyTransform() {
        const mapGroup = this.svg.querySelector('#mapGroup');
        if (mapGroup) {
            mapGroup.setAttribute('transform',
                `translate(${this.zoom.translateX}, ${this.zoom.translateY}) scale(${this.zoom.scale})`
            );
        }
    }

    // 줌 리셋
    resetZoom() {
        this.zoom.scale = 1;
        this.zoom.translateX = 0;
        this.zoom.translateY = 0;
        this.applyTransform();
    }

    // 줌 인
    zoomIn() {
        const newScale = Math.min(this.zoom.maxScale, this.zoom.scale * 1.2);
        const rect = this.svg.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const scaleFactor = newScale / this.zoom.scale;
        this.zoom.translateX = centerX - scaleFactor * (centerX - this.zoom.translateX);
        this.zoom.translateY = centerY - scaleFactor * (centerY - this.zoom.translateY);
        this.zoom.scale = newScale;

        this.applyTransform();
    }

    // 줌 아웃
    zoomOut() {
        const newScale = Math.max(this.zoom.minScale, this.zoom.scale * 0.8);
        const rect = this.svg.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const scaleFactor = newScale / this.zoom.scale;
        this.zoom.translateX = centerX - scaleFactor * (centerX - this.zoom.translateX);
        this.zoom.translateY = centerY - scaleFactor * (centerY - this.zoom.translateY);
        this.zoom.scale = newScale;

        this.applyTransform();
    }

    // 맵 초기화 및 렌더링
    render(territoriesData, factionsData, provincesGeo = null) {
        this.svg.innerHTML = ''; // 기존 내용 제거
        this.provincesGeo = provincesGeo;

        if (provincesGeo) {
            // viewBox 설정 - 2048x1536 (전체 화면)
            this.svg.setAttribute('viewBox', '0 0 2048 1536');

            // 1. 배경 이미지 추가 (고정 - SVG 직접 자식, 화면 꽉 차게)
            const background = document.createElementNS('http://www.w3.org/2000/svg', 'image');
            background.setAttribute('href', 'Resources/Sprites/background.png');
            background.setAttribute('x', '0');
            background.setAttribute('y', '0');
            background.setAttribute('width', '2048');
            background.setAttribute('height', '1536');
            background.setAttribute('preserveAspectRatio', 'none');
            background.id = 'backgroundImage';
            this.svg.appendChild(background);

            // 2. 맵 그룹 생성 (줌/팬 적용용 - colormap과 폴리곤만)
            const mapGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            mapGroup.id = 'mapGroup';
            this.svg.appendChild(mapGroup);

            // 실제 폴리곤 데이터로 렌더링
            this.renderPolygonMap(territoriesData, factionsData, mapGroup);
        } else {
            // 기본 원형 렌더링 (폴백)
            this.svg.setAttribute('viewBox', '0 0 800 600');
            const mapGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            mapGroup.id = 'mapGroup';
            this.svg.appendChild(mapGroup);
            this.renderCircleMap(territoriesData, factionsData, mapGroup);
        }

        // 초기 줌 리셋
        this.resetZoom();
    }

    // 폴리곤 기반 맵 렌더링
    renderPolygonMap(territoriesData, factionsData, mapGroup) {
        // 1. 컬러맵 이미지 추가 (맨 아래 - 움직임)
        // 2048x1152 비율 유지, 수직 중앙 정렬
        const yOffset = (1536 - 1152) / 2; // 192

        const colormap = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        colormap.setAttribute('href', 'Resources/Sprites/colormap.png');
        colormap.setAttribute('x', '0');
        colormap.setAttribute('y', yOffset.toString());
        colormap.setAttribute('width', '2048');
        colormap.setAttribute('height', '1152');
        colormap.setAttribute('preserveAspectRatio', 'none');
        colormap.setAttribute('opacity', '0.8');
        mapGroup.appendChild(colormap);

        // 2. 폴리곤들 추가 (맨 위)
        Object.values(territoriesData).forEach(territory => {
            const geoData = this.provincesGeo[territory.id];
            if (geoData && geoData.points) {
                this.createPolygonElement(territory, factionsData, geoData.points, mapGroup, yOffset);
            }
        });
    }

    // 원형 기반 맵 렌더링 (폴백)
    renderCircleMap(territoriesData, factionsData, mapGroup) {
        this.svg.setAttribute('viewBox', '0 0 800 600');

        Object.values(territoriesData).forEach(territory => {
            this.createCircleElement(territory, factionsData, mapGroup);
        });
    }

    // 폴리곤 영토 요소 생성
    createPolygonElement(territory, factionsData, points, mapGroup, yOffset = 0) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('data-territory', territory.id);

        // 폴리곤 생성
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');

        // 좌표 배열을 SVG 포인트 문자열로 변환 (yOffset 적용)
        const pointsStr = points.map(p => `${p[0]},${p[1] + yOffset}`).join(' ');
        polygon.setAttribute('points', pointsStr);
        polygon.classList.add('territory');
        polygon.setAttribute('data-territory-id', territory.id);

        // 영토 소유자에 따른 색상 설정
        if (territory.owner && factionsData[territory.owner]) {
            polygon.setAttribute('fill', factionsData[territory.owner].color);
            polygon.setAttribute('fill-opacity', '0.6'); // 반투명하게
        } else {
            polygon.setAttribute('fill', '#cccccc');
            polygon.setAttribute('fill-opacity', '0.3'); // 중립 지역은 더 투명하게
        }

        // 중심점 계산 (텍스트 배치용, yOffset 적용)
        const centroid = this.calculateCentroid(points);
        centroid.y += yOffset;

        // 영토 이름 텍스트
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', centroid.x);
        text.setAttribute('y', centroid.y - 8);
        text.classList.add('territory-label');
        text.textContent = territory.name;

        // 방어 숫자 표시
        const defenseText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        defenseText.setAttribute('x', centroid.x);
        defenseText.setAttribute('y', centroid.y + 8);
        defenseText.classList.add('defense-number');
        defenseText.textContent = territory.defenseNumbers.join(',');

        group.appendChild(polygon);
        group.appendChild(text);
        group.appendChild(defenseText);

        mapGroup.appendChild(group);
        this.territories[territory.id] = {
            element: group,
            polygon: polygon,
            data: territory,
            centroid: centroid,
            points: points
        };
    }

    // 원형 영토 요소 생성 (폴백)
    createCircleElement(territory, factionsData, mapGroup) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('data-territory', territory.id);

        // 영토 도형 (원으로 표현)
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', territory.position ? territory.position.x : 400);
        circle.setAttribute('cy', territory.position ? territory.position.y : 300);
        circle.setAttribute('r', '35');
        circle.classList.add('territory');
        circle.setAttribute('data-territory-id', territory.id);

        // 영토 소유자에 따른 색상 설정
        if (territory.owner && factionsData[territory.owner]) {
            circle.setAttribute('fill', factionsData[territory.owner].color);
        } else {
            circle.setAttribute('fill', '#cccccc');
        }

        // 영토 이름 텍스트
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', circle.getAttribute('cx'));
        text.setAttribute('y', parseFloat(circle.getAttribute('cy')) - 5);
        text.classList.add('territory-label');
        text.textContent = territory.name;

        // 방어 숫자 표시
        const defenseText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        defenseText.setAttribute('x', circle.getAttribute('cx'));
        defenseText.setAttribute('y', parseFloat(circle.getAttribute('cy')) + 10);
        defenseText.classList.add('defense-number');
        defenseText.textContent = territory.defenseNumbers.join(',');

        group.appendChild(circle);
        group.appendChild(text);
        group.appendChild(defenseText);

        mapGroup.appendChild(group);
        this.territories[territory.id] = {
            element: group,
            polygon: circle,
            data: territory
        };
    }

    // 폴리곤 중심점 계산
    calculateCentroid(points) {
        let sumX = 0, sumY = 0;
        points.forEach(p => {
            sumX += p[0];
            sumY += p[1];
        });
        return {
            x: sumX / points.length,
            y: sumY / points.length
        };
    }

    // 영토 색상 업데이트
    updateTerritoryOwner(territoryId, factionId, factionsData) {
        const territory = this.territories[territoryId];
        if (!territory) return;

        const color = factionId && factionsData[factionId]
            ? factionsData[factionId].color
            : '#cccccc';

        territory.polygon.setAttribute('fill', color);
        territory.data.owner = factionId;
    }

    // 영토 선택
    selectTerritory(territoryId) {
        // 이전 선택 해제
        if (this.selectedTerritory) {
            this.territories[this.selectedTerritory].polygon.classList.remove('selected');
        }

        // 새로운 선택
        if (territoryId && this.territories[territoryId]) {
            this.territories[territoryId].polygon.classList.add('selected');
            this.selectedTerritory = territoryId;
        } else {
            this.selectedTerritory = null;
        }
    }

    // 공격 가능한 영토 하이라이트
    highlightAttackable(territories) {
        // 모든 하이라이트 제거
        Object.values(this.territories).forEach(t => {
            t.polygon.classList.remove('attackable');
        });

        // 공격 가능한 영토 하이라이트
        territories.forEach(territoryId => {
            if (this.territories[territoryId]) {
                this.territories[territoryId].polygon.classList.add('attackable');
            }
        });
    }

    // 폴리곤 인접 관계 계산
    calculatePolygonNeighbors() {
        const territories = Object.keys(this.territories);
        const neighbors = {};

        // 각 영토의 이웃 찾기
        territories.forEach(territoryId => {
            const territory = this.territories[territoryId];
            if (!territory.points) return;

            neighbors[territoryId] = [];

            // 다른 모든 영토와 비교
            territories.forEach(otherId => {
                if (territoryId === otherId) return;

                const other = this.territories[otherId];
                if (!other.points) return;

                // 공유 경계 확인 (간단한 버전: 점이 겹치는지 확인)
                if (this.polygonsAreAdjacent(territory.points, other.points)) {
                    neighbors[territoryId].push(parseInt(otherId));
                }
            });
        });

        // 각 영토에 이웃 정보 저장
        Object.keys(neighbors).forEach(territoryId => {
            if (this.territories[territoryId]) {
                this.territories[territoryId].data.neighbors = neighbors[territoryId];
            }
        });

        return neighbors;
    }

    // 두 폴리곤이 인접한지 확인
    polygonsAreAdjacent(points1, points2) {
        // 간단한 방법: 점들이 충분히 가까운지 확인
        const threshold = 3; // 픽셀 거리

        for (let p1 of points1) {
            for (let p2 of points2) {
                const dist = Math.sqrt(
                    Math.pow(p1[0] - p2[0], 2) + Math.pow(p1[1] - p2[1], 2)
                );
                if (dist <= threshold) {
                    return true;
                }
            }
        }
        return false;
    }

    // 클릭 핸들러 한 번만 등록
    setupClickHandler() {
        this.svg.addEventListener('click', (e) => {
            // 드래그한 경우 클릭 무시
            if (this.hasDragged) {
                this.hasDragged = false;
                return;
            }

            // 콜백이 없으면 무시
            if (!this.clickCallback) return;

            // polygon 또는 circle 요소에서 territoryId 가져오기
            let territoryElement = e.target;

            if (territoryElement.classList.contains('territory')) {
                const territoryId = territoryElement.getAttribute('data-territory-id');
                if (territoryId) {
                    console.log('Territory clicked:', territoryId);
                    this.clickCallback(parseInt(territoryId));
                }
            } else if (territoryElement.classList.contains('territory-label') ||
                       territoryElement.classList.contains('defense-number')) {
                // 텍스트를 클릭한 경우 부모 그룹에서 찾기
                const group = territoryElement.closest('[data-territory]');
                if (group) {
                    const territoryId = group.getAttribute('data-territory');
                    if (territoryId) {
                        console.log('Territory clicked (via text):', territoryId);
                        this.clickCallback(parseInt(territoryId));
                    }
                }
            }
        });
    }

    // 영토 클릭 이벤트 콜백 설정 (중복 등록 방지)
    onTerritoryClick(callback) {
        this.clickCallback = callback;
    }

    // 영토 정보 가져오기
    getTerritoryData(territoryId) {
        return this.territories[territoryId] ? this.territories[territoryId].data : null;
    }

    // 인접 영토 목록 가져오기
    getNeighbors(territoryId) {
        const territory = this.getTerritoryData(territoryId);
        return territory ? territory.neighbors : [];
    }

    // 특정 세력이 소유한 모든 영토 가져오기
    getTerritoriesByOwner(factionId) {
        return Object.keys(this.territories).filter(
            id => this.territories[id].data.owner === factionId
        );
    }

    // 리전의 모든 영토가 하나의 세력에 속하는지 확인
    checkRegionComplete(regionData, factionId) {
        return regionData.territories.every(
            territoryId => this.territories[territoryId].data.owner === factionId
        );
    }
}
