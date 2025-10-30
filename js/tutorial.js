// 튜토리얼 매니저

class TutorialManager {
    constructor(game) {
        this.game = game;
        this.currentStep = 0;
        this.isActive = false;
        this.spotlightElement = null;

        // UI 요소
        this.overlay = document.getElementById('tutorialOverlay');
        this.tooltip = document.getElementById('tutorialTooltip');
        this.stepNumber = document.getElementById('tutorialStepNumber');
        this.totalSteps = document.getElementById('tutorialTotalSteps');
        this.title = document.getElementById('tutorialTitle');
        this.text = document.getElementById('tutorialText');
        this.nextBtn = document.getElementById('tutorialNextBtn');
        this.skipBtn = document.getElementById('tutorialSkipBtn');

        // Tutorial steps definition
        this.steps = [
            {
                title: 'Welcome to Dice Conquer!',
                text: 'This is a strategy game where you roll dice to recruit troops and attack adjacent enemy territories to unify all of Japan.<br><br>Win by conquering all territories or eliminating all enemies!',
                target: null,
                position: 'center',
                autoNext: false
            },
            {
                title: 'Recruit Troops',
                text: 'At the start of your turn, click the "Recruit Troops" button to roll the dice.<br><br>You will get troops equal to the dice result.<br><br><strong>Try clicking it now!</strong>',
                target: '#recruitBtn',
                position: 'right',
                autoNext: true,
                waitForAction: 'recruit'
            },
            {
                title: 'Check Your Troops',
                text: 'Great! You rolled the dice and recruited troops.<br><br>You can see your current troops in the "Troops" section on the left panel.',
                target: '#troopCount',
                position: 'right',
                autoNext: false
            },
            {
                title: 'Attack Territories',
                text: 'Now you can attack adjacent enemy territories.<br><br>The highlighted territories are attackable. Click on a territory to automatically roll dice and attack.<br><br>Each attack costs 1 troop.',
                target: '.map-container',
                position: 'left',
                autoNext: false
            },
            {
                title: 'Defense Numbers',
                text: 'Each territory has 1-2 defense numbers.<br><br>If your attack dice matches one of the defense numbers, you <strong>conquer</strong> it!<br><br>If not, you fail but still lose 1 troop.',
                target: '.territory-info-box',
                position: 'left',
                autoNext: false
            },
            {
                title: 'Region Bonus',
                text: 'When you conquer all territories in a region (same color), you get a <strong>Region Bonus</strong>!<br><br>This increases your max recruit dice for the next turn.<br><br>Example: Base 1-6 → +2 Bonus → 1-8',
                target: '#regionBonus',
                position: 'right',
                autoNext: false
            },
            {
                title: 'Map Controls',
                text: '<strong>Mouse Wheel:</strong> Zoom in/out<br><strong>Drag:</strong> Move map<br><br>You can also use the zoom buttons.<br><br>Feel free to explore the map!',
                target: '.zoom-controls',
                position: 'left',
                autoNext: false
            },
            {
                title: 'End Turn',
                text: 'When you\'ve used all troops or finished attacking, click "End Turn".<br><br>Then AI factions will take their turns, and your turn will come again.<br><br>Now start the game! Good luck!',
                target: '#endTurnBtn',
                position: 'right',
                autoNext: false
            }
        ];

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.nextBtn.addEventListener('click', () => this.nextStep());
        this.skipBtn.addEventListener('click', () => this.end());
    }

    start() {
        if (this.isActive) return;

        this.isActive = true;
        this.currentStep = 0;
        this.showStep(0);
    }

    showStep(stepIndex) {
        if (stepIndex >= this.steps.length) {
            this.end();
            return;
        }

        const step = this.steps[stepIndex];

        // 이전 스포트라이트 제거
        if (this.spotlightElement) {
            this.spotlightElement.classList.remove('tutorial-spotlight', 'tutorial-pulse');
        }

        // UI 업데이트
        this.stepNumber.textContent = stepIndex + 1;
        this.totalSteps.textContent = this.steps.length;
        this.title.textContent = step.title;
        this.text.innerHTML = step.text;

        // Change button text for last step
        if (stepIndex === this.steps.length - 1) {
            this.nextBtn.textContent = 'Finish';
        } else {
            this.nextBtn.textContent = step.autoNext ? 'Waiting...' : 'Next';
        }

        // 자동 진행 단계면 다음 버튼 비활성화
        this.nextBtn.disabled = step.autoNext;
        this.nextBtn.style.opacity = step.autoNext ? '0.5' : '1';
        this.nextBtn.style.cursor = step.autoNext ? 'not-allowed' : 'pointer';

        // 오버레이 표시
        this.overlay.classList.add('active');
        this.tooltip.style.display = 'block';

        // 대상 요소 하이라이트
        if (step.target) {
            const targetElement = document.querySelector(step.target);
            if (targetElement) {
                this.spotlightElement = targetElement;
                targetElement.classList.add('tutorial-spotlight', 'tutorial-pulse');
                this.positionTooltip(targetElement, step.position);
            }
        } else {
            // 중앙 배치
            this.tooltip.style.left = '50%';
            this.tooltip.style.top = '50%';
            this.tooltip.style.transform = 'translate(-50%, -50%)';
            this.tooltip.className = 'tutorial-tooltip';
        }

        // 액션 대기
        if (step.waitForAction) {
            this.waitForAction(step.waitForAction);
        }
    }

    positionTooltip(target, position) {
        const rect = target.getBoundingClientRect();
        const tooltipRect = this.tooltip.getBoundingClientRect();

        // 화살표 클래스 제거
        this.tooltip.classList.remove('arrow-top', 'arrow-bottom', 'arrow-left', 'arrow-right');

        const offset = 40; // 화살표 길이 + 여백

        switch(position) {
            case 'right':
                this.tooltip.style.left = (rect.right + offset) + 'px';
                this.tooltip.style.top = (rect.top + rect.height / 2 - tooltipRect.height / 2) + 'px';
                this.tooltip.style.transform = 'none';
                this.tooltip.classList.add('arrow-left');
                break;
            case 'left':
                this.tooltip.style.left = (rect.left - tooltipRect.width - offset) + 'px';
                this.tooltip.style.top = (rect.top + rect.height / 2 - tooltipRect.height / 2) + 'px';
                this.tooltip.style.transform = 'none';
                this.tooltip.classList.add('arrow-right');
                break;
            case 'top':
                this.tooltip.style.left = (rect.left + rect.width / 2 - tooltipRect.width / 2) + 'px';
                this.tooltip.style.top = (rect.top - tooltipRect.height - offset) + 'px';
                this.tooltip.style.transform = 'none';
                this.tooltip.classList.add('arrow-bottom');
                break;
            case 'bottom':
                this.tooltip.style.left = (rect.left + rect.width / 2 - tooltipRect.width / 2) + 'px';
                this.tooltip.style.top = (rect.bottom + offset) + 'px';
                this.tooltip.style.transform = 'none';
                this.tooltip.classList.add('arrow-top');
                break;
            default:
                this.tooltip.style.left = '50%';
                this.tooltip.style.top = '50%';
                this.tooltip.style.transform = 'translate(-50%, -50%)';
        }

        // 화면 밖으로 나가지 않도록 조정
        const updatedRect = this.tooltip.getBoundingClientRect();
        if (updatedRect.right > window.innerWidth) {
            this.tooltip.style.left = (window.innerWidth - updatedRect.width - 20) + 'px';
        }
        if (updatedRect.left < 0) {
            this.tooltip.style.left = '20px';
        }
        if (updatedRect.bottom > window.innerHeight) {
            this.tooltip.style.top = (window.innerHeight - updatedRect.height - 20) + 'px';
        }
        if (updatedRect.top < 0) {
            this.tooltip.style.top = '20px';
        }
    }

    waitForAction(action) {
        if (action === 'recruit') {
            // 징병 버튼 클릭 대기
            const checkRecruit = () => {
                if (this.game.gameState.phase === 'attack') {
                    // 징병 완료됨
                    setTimeout(() => this.nextStep(), 1000);
                } else {
                    setTimeout(checkRecruit, 100);
                }
            };
            checkRecruit();
        }
    }

    nextStep() {
        this.currentStep++;
        this.showStep(this.currentStep);
    }

    end() {
        this.isActive = false;

        // 스포트라이트 제거
        if (this.spotlightElement) {
            this.spotlightElement.classList.remove('tutorial-spotlight', 'tutorial-pulse');
            this.spotlightElement = null;
        }

        // UI 숨기기
        this.overlay.classList.remove('active');
        this.tooltip.style.display = 'none';

        // 첫 플레이 플래그 저장
        localStorage.setItem('diceConquerTutorialCompleted', 'true');
    }

    // 첫 플레이인지 확인
    static isFirstPlay() {
        return !localStorage.getItem('diceConquerTutorialCompleted');
    }
}
