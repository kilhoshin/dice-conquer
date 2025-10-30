// AI 로직

class AIPlayer {
    constructor(factionId, game) {
        this.factionId = factionId;
        this.game = game;
    }

    // AI 턴 실행
    async executeTurn() {
        const troops = await this.recruitPhase();
        await this.attackPhase(troops);
    }

    // 징병 페이즈
    async recruitPhase() {
        // AI 징병 주사위 MAX 재계산 (game의 recalculateRecruitDiceMax 사용)
        const diceMax = this.game.recalculateRecruitDiceMax(this.factionId);

        // 주사위 굴리기
        const dice = Math.floor(Math.random() * diceMax) + 1;
        const troops = dice;

        const factionName = this.game.factions[this.factionId]
            ? this.game.factions[this.factionId].name
            : this.factionId;
        this.game.addLog(`${factionName}: Recruited ${troops} troops (Dice: 1-${diceMax})`, 'ai');

        await this.game.delay(500);

        return troops;
    }

    // 공격 페이즈
    async attackPhase(troops) {
        let remainingTroops = troops;

        // 공격 가능한 영토 목록 생성
        const myTerritories = this.game.map.getTerritoriesByOwner(this.factionId);
        const attackTargets = this.findAttackTargets(myTerritories);

        const factionName = this.game.factions[this.factionId]
            ? this.game.factions[this.factionId].name
            : this.factionId;

        if (attackTargets.length === 0) {
            this.game.addLog(`${factionName}: No attackable territories`, 'ai');
            return;
        }

        // 병력이 있는 동안 공격 계속 (최대 10번)
        let attackCount = 0;
        while (remainingTroops > 0 && attackTargets.length > 0 && attackCount < 10) {
            // 공격 대상 선택 (전략적으로)
            const target = this.selectBestTarget(attackTargets);
            if (!target) break;

            // 무조건 병력 -1
            remainingTroops--;

            // 공격 실행
            const success = await this.attackTerritory(target);

            if (success) {
                // 성공 시 새로운 공격 대상 추가
                const myNewTerritories = this.game.map.getTerritoriesByOwner(this.factionId);
                const newTargets = this.findAttackTargets(myNewTerritories);

                // 기존 목록 업데이트
                attackTargets.length = 0;
                attackTargets.push(...newTargets);
            }

            // 실패한 대상은 목록에서 제거
            const targetIndex = attackTargets.findIndex(t => t.id === target.id);
            if (targetIndex !== -1) {
                attackTargets.splice(targetIndex, 1);
            }

            attackCount++;
            await this.game.delay(600);

            // 병력이 다 떨어지면 종료
            if (remainingTroops <= 0) break;
        }

        this.game.addLog(`${factionName}: Turn ended (${attackCount} attacks)`, 'ai');
    }

    // 공격 가능한 영토 찾기
    findAttackTargets(myTerritories) {
        const targets = [];
        const seen = new Set();

        myTerritories.forEach(territoryId => {
            const territory = this.game.territories[territoryId];
            if (!territory || !territory.neighbors) return;

            territory.neighbors.forEach(neighborId => {
                const neighborData = this.game.territories[neighborId];
                if (neighborData && neighborData.owner !== this.factionId && !seen.has(neighborId)) {
                    targets.push(neighborData);
                    seen.add(neighborId);
                }
            });
        });

        return targets;
    }

    // 최적의 공격 대상 선택
    selectBestTarget(targets) {
        if (targets.length === 0) return null;

        // 전략: 방어 숫자가 적은 것을 우선 공격
        // 추가로: 적 플레이어 영토를 우선 공격
        targets.sort((a, b) => {
            // 플레이어 영토를 우선 공격
            if (a.owner === this.game.playerFaction && b.owner !== this.game.playerFaction) {
                return -1;
            }
            if (b.owner === this.game.playerFaction && a.owner !== this.game.playerFaction) {
                return 1;
            }

            // 방어 숫자가 적은 것 우선
            return a.defenseNumbers.length - b.defenseNumbers.length;
        });

        return targets[0];
    }

    // 영토 공격
    async attackTerritory(target) {
        const dice = Math.floor(Math.random() * 6) + 1;

        const factionName = this.game.factions[this.factionId]
            ? this.game.factions[this.factionId].name
            : this.factionId;

        this.game.addLog(
            `${factionName} -> ${target.name} attacking (Dice: ${dice})`,
            'ai'
        );

        if (target.defenseNumbers.includes(dice)) {
            // 공격 성공
            this.game.map.updateTerritoryOwner(target.id, this.factionId, this.game.factions);
            this.game.addLog(`${target.name} conquered!`, 'success');

            // territories 데이터도 업데이트
            if (this.game.territories[target.id]) {
                this.game.territories[target.id].owner = this.factionId;
            }

            this.game.updateUI();
            return true;
        } else {
            // 공격 실패
            this.game.addLog(`${target.name} attack failed (Defense: ${target.defenseNumbers.join(',')})`, 'failure');
            return false;
        }
    }

    // 완료한 리전 보너스 합계 계산
    countCompletedRegionBonus() {
        if (!this.game.areas) return 0;

        let bonusTotal = 0;
        Object.values(this.game.areas).forEach(area => {
            // 영토 ID로 변환해서 확인
            const allOwned = area.provinces.every(provinceId => {
                const territory = this.game.territories[provinceId];
                return territory && territory.owner === this.factionId;
            });

            if (allOwned) {
                bonusTotal += area.bonusPoints || 0;
            }
        });
        return bonusTotal;
    }
}
