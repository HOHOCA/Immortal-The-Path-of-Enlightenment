// 游戏核心逻辑
// 凡人阶段操作配置
const MORTAL_ACTION_CONFIG = {
    work: { cooldown: 30, maxPerDay: 5 },      // 工作：30秒冷却，每天5次
    study: { cooldown: 60, maxPerDay: 3 },     // 学习：60秒冷却，每天3次
    exercise: { cooldown: 45, maxPerDay: 3 },  // 锻炼：45秒冷却，每天3次
    explore: { cooldown: 90, maxPerDay: 2 }    // 探索：90秒冷却，每天2次
};

class Game {
    constructor() {
        this.state = null;
        this.gameLoop = null;
        this.eventQueue = [];
        this.isPaused = false;
        this.lastStoryCheck = 0;
        this.saveTimer = null;
        
        this.init();
    }
    
    // 初始化游戏
    init() {
        this.loadGameState();
        this.setupEventListeners();
        
        // 检查是否是首次游戏：存档中没有游戏开始时间
        // 注意：loadGameState() 如果没有存档或加载失败，会使用初始状态（gameStartTime为null）
        if (!this.state.gameStartTime) {
            this.showStartScreen();
        } else {
            // 有存档且已开始游戏，直接启动游戏
            this.startGame();
        }
    }
    
    // 显示启动界面
    showStartScreen() {
        const startScreen = document.getElementById('startScreen');
        const gameContainer = document.getElementById('gameContainer');
        startScreen.style.display = 'flex';
        gameContainer.style.display = 'none';
        
        // 显示世界观文字
        const worldViewText = document.getElementById('worldViewText');
        const worldText = `在遥远的古代，天地间灵气充沛，修仙者如云。\n\n然而，随着时间流逝，天地灵气逐渐稀薄，修仙之路变得艰难。\n\n你，一个来自凡间的普通人，因机缘巧合踏上了这条充满未知的修仙之路。\n\n前方的路充满挑战，但也充满机遇。\n\n你的选择，将决定你的命运...`;
        
        this.typeWriter(worldViewText, worldText, () => {
            document.getElementById('startGameBtn').style.display = 'block';
        });
    }
    
    // 打字机效果
    typeWriter(element, text, callback) {
        element.textContent = '';
        let index = 0;
        const speed = 50;
        
        const type = () => {
            if (index < text.length) {
                element.textContent += text.charAt(index);
                index++;
                setTimeout(type, speed);
            } else if (callback) {
                callback();
            }
        };
        
        type();
    }
    
    // 开始游戏
    startGame() {
        const startScreen = document.getElementById('startScreen');
        const gameContainer = document.getElementById('gameContainer');
        startScreen.style.display = 'none';
        gameContainer.style.display = 'flex';
        
        // 先更新UI，确保游戏界面完全加载
        this.updateUI();
        
        // 确保gameStartTime存在（用于延迟首次主线剧情和存档判断）
        if (!this.state.gameStartTime) {
            this.state.gameStartTime = Date.now();
            this.saveGameState(); // 立即保存，确保刷新后能识别为已开始游戏
        }
        
        // 检查是否是凡人阶段
        if (this.state.isMortal && this.state.mortalStage < 5) {
            // 凡人阶段，启动游戏循环（事件会自动触发）
            setTimeout(() => {
                this.startGameLoop();
            }, 300);
        } else if (!this.state.orientation) {
            // 如果还没有选择修行取向，延迟显示选择界面
            setTimeout(() => {
                this.showOrientationSelection();
            }, 300);
        } else {
            // 延迟启动游戏循环，避免立即触发事件
            setTimeout(() => {
                this.startGameLoop();
            }, 1000);
        }
    }
    
    // 显示修行取向选择
    showOrientationSelection() {
        this.pauseGame();
        const overlay = document.getElementById('eventOverlay');
        const typeIndicator = document.getElementById('eventTypeIndicator');
        const title = document.getElementById('eventTitle');
        const text = document.getElementById('eventText');
        const choices = document.getElementById('eventChoices');
        
        typeIndicator.className = 'event-type-indicator orientation';
        title.textContent = '选择你的修行之路';
        text.textContent = '你感受到天地灵气，决定专注于某个方向的修炼。\n\n这将影响你未来的修炼速度和可能遇到的机缘。';
        choices.innerHTML = '';
        
        const orientations = [
            { id: 'steady', name: '稳健修炼', desc: '修为增长速度正常，解锁稳健相关剧情', icon: '🛡️' },
            { id: 'magic', name: '偏法术', desc: '修为稍慢，但解锁法术相关剧情', icon: '🔮' },
            { id: 'body', name: '偏体魄', desc: '修为稍慢，但解锁体魄相关剧情', icon: '💪' }
        ];
        
        orientations.forEach(ori => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.innerHTML = `<strong>${ori.icon} ${ori.name}</strong><br>${ori.desc}`;
            btn.onclick = () => this.selectOrientation(ori.id);
            choices.appendChild(btn);
        });
        
        overlay.style.display = 'flex';
    }
    
    // 触发凡人阶段主要事件（作为阶段完成标志）
    triggerMortalStageEvent() {
        if (!this.state.isMortal || this.state.mortalStage >= 5) {
            return;
        }
        
        const stage = this.state.mortalStage;
        let branch = null;
        
        // 获取阶段2的选择分支（从mortalChoices中获取）
        if (stage >= 3 && this.state.mortalChoices.stage2Branch) {
            branch = this.state.mortalChoices.stage2Branch;
        }
        
        const event = getMortalEvent(stage, branch, this.state.mortalChoices);
        if (event) {
            // 将主要阶段事件添加到事件队列，而不是立即显示
            this.addToEventQueue(event, 'mortal');
        }
    }
    
    // 检查并触发凡人阶段主要事件（如果还没有完成）
    checkMortalMainStageEvent() {
        if (!this.state.isMortal || this.state.mortalStage >= 5) {
            return;
        }
        
        const stage = this.state.mortalStage;
        const mainEventIds = {
            1: 'mortal_001',
            2: 'mortal_002',
            3: ['mortal_003a', 'mortal_003b', 'mortal_003c', 'mortal_003d'],
            4: 'mortal_004'
        };
        
        // 检查当前阶段的主要事件是否已完成
        const mainEventId = mainEventIds[stage];
        let isCompleted = false;
        
        if (Array.isArray(mainEventId)) {
            // 阶段3有多个分支，检查是否完成其中一个
            isCompleted = mainEventId.some(id => 
                this.state.mortalEventsCompleted && this.state.mortalEventsCompleted.includes(id)
            );
        } else {
            isCompleted = this.state.mortalEventsCompleted && 
                         this.state.mortalEventsCompleted.includes(mainEventId);
        }
        
        // 如果主要事件未完成，且事件进度值达到一定阈值，触发主要事件
        if (!isCompleted && this.state.mortalEventProgress >= 50) {
            // 有一定概率触发主要事件（避免立即触发）
            if (Math.random() < 0.3) { // 30%概率
                this.triggerMortalStageEvent();
            }
        }
    }
    
    // 显示凡人阶段事件
    showMortalEvent(event) {
        this.pauseGame(); // 暂停游戏，等待玩家选择
        
        const overlay = document.getElementById('eventOverlay');
        const typeIndicator = document.getElementById('eventTypeIndicator');
        const title = document.getElementById('eventTitle');
        const text = document.getElementById('eventText');
        const choices = document.getElementById('eventChoices');
        
        typeIndicator.className = 'event-type-indicator mortal';
        title.textContent = event.title || '凡人阶段';
        text.textContent = event.text;
        choices.innerHTML = '';
        
        event.choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = `${String.fromCharCode(65 + index)}. ${choice.text}`;
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                try {
                    this.handleMortalChoice(choice, event);
                } catch (error) {
                    console.error('处理凡人阶段选择时出错:', error);
                    // 即使出错也要关闭事件弹窗并恢复游戏
                    this.hideEventOverlay();
                }
            };
            choices.appendChild(btn);
        });
        
        overlay.style.display = 'flex';
    }
    
    // 处理凡人阶段选择（已废弃，改用handleChoice统一处理）
    handleMortalChoice(choice, event) {
        // 使用统一的handleChoice方法处理
        this.handleChoice(choice, event, 'mortal');
    }
    
    // 触发"初入仙途"主线剧情
    triggerEnterImmortalStory() {
        const mainNode = getMainStoryNode('main_001');
        if (mainNode) {
            this.pauseGame();
            this.showEvent(mainNode, 'main');
        }
    }
    
    // 执行凡人阶段日常活动
    performMortalAction(actionType) {
        if (!this.state.isMortal) return;
        
        const stage = this.state.mortalStage;
        if (stage >= 5) return; // 已完成所有阶段
        
        // 检查冷却时间和次数限制
        if (!this.checkMortalActionAvailable(actionType)) {
            return;
        }
        
        const rewards = [];
        
        switch (actionType) {
            case 'work':
                // 工作：获得灵石和声望（优化后奖励提升）
                this.state.spiritStone = (this.state.spiritStone || 0) + 20;
                this.state.reputation = (this.state.reputation || 0) + 3;
                rewards.push({ type: 'attribute', name: '灵石', value: 20 });
                rewards.push({ type: 'attribute', name: '声望', value: 3 });
                break;
            case 'study':
                // 学习：提升法术（优化后奖励提升）
                const oldMagic = this.state.magic || 0;
                this.updateAttribute('magic', 5);
                const newMagic = this.state.magic || 0;
                if (newMagic > oldMagic) {
                    rewards.push({ type: 'attribute', name: '法术', value: newMagic - oldMagic });
                }
                break;
            case 'exercise':
                // 锻炼：增强体魄（优化后奖励提升）
                const oldBody = this.state.body || 0;
                this.updateAttribute('body', 5);
                const newBody = this.state.body || 0;
                if (newBody > oldBody) {
                    rewards.push({ type: 'attribute', name: '体魄', value: newBody - oldBody });
                }
                break;
        }
        
        // 增加阶段进度（优化后进度提升）
        this.increaseMortalStageProgress(stage, 10);
        
        // 显示奖励提示
        if (rewards.length > 0) {
            this.showRewardNotifications(rewards);
        }
        
        // 更新冷却时间和次数
        this.updateMortalActionCooldownAndCount(actionType);
        
        // 更新操作统计
        this.updateMortalActionStats(actionType, rewards);
        
        // 检查随机事件触发（10%概率）
        if (Math.random() < 0.1) {
            this.triggerMortalActionRandomEvent(actionType, stage);
        }
        
        // 检查连续操作特殊奖励
        this.checkMortalActionComboReward(actionType);
        
        // 更新UI和保存
        this.updateUI();
        this.updateMortalActionButtons();
        this.saveGameState();
    }
    
    // 检查操作是否可用（冷却时间和次数限制）
    checkMortalActionAvailable(actionType) {
        const config = MORTAL_ACTION_CONFIG[actionType];
        if (!config) return false;
        
        // 重置每日次数（如果跨天了）
        this.resetMortalActionCountsIfNeeded();
        
        // 检查冷却时间
        if (!this.state.mortalActionCooldowns) {
            this.state.mortalActionCooldowns = {};
        }
        const cooldownEnd = this.state.mortalActionCooldowns[actionType] || 0;
        const now = Date.now();
        if (now < cooldownEnd) {
            // 还在冷却中
            return false;
        }
        
        // 检查次数限制
        if (!this.state.mortalActionCounts) {
            this.state.mortalActionCounts = {};
        }
        const currentCount = this.state.mortalActionCounts[actionType] || 0;
        if (currentCount >= config.maxPerDay) {
            // 次数已用完
            return false;
        }
        
        return true;
    }
    
    // 更新操作的冷却时间和次数
    updateMortalActionCooldownAndCount(actionType) {
        const config = MORTAL_ACTION_CONFIG[actionType];
        if (!config) return;
        
        // 更新冷却时间
        if (!this.state.mortalActionCooldowns) {
            this.state.mortalActionCooldowns = {};
        }
        this.state.mortalActionCooldowns[actionType] = Date.now() + config.cooldown * 1000;
        
        // 更新次数
        if (!this.state.mortalActionCounts) {
            this.state.mortalActionCounts = {};
        }
        this.state.mortalActionCounts[actionType] = (this.state.mortalActionCounts[actionType] || 0) + 1;
    }
    
    // 触发操作随机事件
    triggerMortalActionRandomEvent(actionType, stage) {
        const eventTemplates = {
            work: [
                { text: '你在工作中遇到了一个贵人，他给了你一些建议。', rewards: [{ type: 'attribute', name: '声望', value: 5 }] },
                { text: '你完成了一项重要的工作，获得了额外的报酬。', rewards: [{ type: 'attribute', name: '灵石', value: 30 }] }
            ],
            study: [
                { text: '你在学习中突然领悟到了新的知识，感觉自己的见识提升了。', rewards: [{ type: 'attribute', name: '法术', value: 3 }] },
                { text: '你读到了一本珍贵的古籍，获得了新的启发。', rewards: [{ type: 'attribute', name: '法术', value: 5 }, { type: 'attribute', name: '机缘', value: 2 }] }
            ],
            exercise: [
                { text: '你在锻炼中突破了身体的极限，感觉体魄更加强健了。', rewards: [{ type: 'attribute', name: '体魄', value: 3 }] },
                { text: '你在锻炼中领悟到了武道的真谛，意志更加坚定了。', rewards: [{ type: 'attribute', name: '体魄', value: 5 }, { type: 'attribute', name: '声望', value: 2 }] }
            ]
        };
        
        const templates = eventTemplates[actionType];
        if (!templates || templates.length === 0) return;
        
        const randomEvent = templates[Math.floor(Math.random() * templates.length)];
        
        // 显示随机事件提示
        setTimeout(() => {
            const rewards = [];
            randomEvent.rewards.forEach(reward => {
                if (reward.type === 'attribute') {
                    const oldValue = this.state[reward.name === '灵石' ? 'spiritStone' : 
                                        reward.name === '声望' ? 'reputation' : 
                                        reward.name === '法术' ? 'magic' : 
                                        reward.name === '体魄' ? 'body' : 'luck'] || 0;
                    
                    if (reward.name === '灵石') {
                        this.state.spiritStone = (this.state.spiritStone || 0) + reward.value;
                    } else if (reward.name === '声望') {
                        this.state.reputation = (this.state.reputation || 0) + reward.value;
                    } else if (reward.name === '法术') {
                        this.updateAttribute('magic', reward.value);
                    } else if (reward.name === '体魄') {
                        this.updateAttribute('body', reward.value);
                    } else if (reward.name === '机缘') {
                        this.updateAttribute('luck', reward.value);
                    }
                    
                    rewards.push(reward);
                }
            });
            
            if (rewards.length > 0) {
                this.showRewardNotifications(rewards);
            }
            
            // 显示事件文本提示
            const notification = document.createElement('div');
            notification.className = 'reward-notification random-event';
            notification.innerHTML = `<span class="reward-icon">✨</span><span class="reward-text">${randomEvent.text}</span>`;
            
            const container = document.getElementById('rewardNotifications');
            if (container) {
                container.appendChild(notification);
                
                setTimeout(() => {
                    notification.classList.add('show');
                }, 10);
                
                setTimeout(() => {
                    notification.classList.add('hide');
                    setTimeout(() => {
                        if (notification.parentNode) {
                            notification.parentNode.removeChild(notification);
                        }
                    }, 300);
                }, 3000);
            }
        }, 500);
    }
    
    // 检查连续操作特殊奖励
    checkMortalActionComboReward(actionType) {
        const stats = this.state.mortalActionStats && this.state.mortalActionStats[actionType];
        if (!stats || stats.count < 3) return;
        
        // 每3次操作触发一次特殊奖励
        if (stats.count % 3 === 0) {
            const comboRewards = [];
            const actionRewards = {
                work: [{ type: 'attribute', name: '灵石', value: 50 }, { type: 'attribute', name: '声望', value: 5 }],
                study: [{ type: 'attribute', name: '法术', value: 10 }],
                exercise: [{ type: 'attribute', name: '体魄', value: 10 }],
                explore: [{ type: 'attribute', name: '机缘', value: 5 }]
            };
            
            const rewards = actionRewards[actionType];
            if (rewards) {
                rewards.forEach(reward => {
                    if (reward.type === 'attribute') {
                        if (reward.name === '灵石') {
                            this.state.spiritStone = (this.state.spiritStone || 0) + reward.value;
                        } else if (reward.name === '声望') {
                            this.state.reputation = (this.state.reputation || 0) + reward.value;
                        } else if (reward.name === '法术') {
                            this.updateAttribute('magic', reward.value);
                        } else if (reward.name === '体魄') {
                            this.updateAttribute('body', reward.value);
                        } else if (reward.name === '机缘') {
                            this.updateAttribute('luck', reward.value);
                        }
                        comboRewards.push(reward);
                    }
                });
                
                if (comboRewards.length > 0) {
                    // 显示连续操作奖励提示
                    setTimeout(() => {
                        const notification = document.createElement('div');
                        notification.className = 'reward-notification combo-reward';
                        notification.innerHTML = `<span class="reward-icon">🎁</span><span class="reward-text">连续${stats.count}次${actionType === 'work' ? '工作' : actionType === 'study' ? '学习' : actionType === 'exercise' ? '锻炼' : '探索'}！获得额外奖励！</span>`;
                        
                        const container = document.getElementById('rewardNotifications');
                        if (container) {
                            container.appendChild(notification);
                            
                            setTimeout(() => {
                                notification.classList.add('show');
                            }, 10);
                            
                            setTimeout(() => {
                                notification.classList.add('hide');
                                setTimeout(() => {
                                    if (notification.parentNode) {
                                        notification.parentNode.removeChild(notification);
                                    }
                                }, 300);
                            }, 3000);
                        }
                        
                        this.showRewardNotifications(comboRewards);
                    }, 500);
                }
            }
        }
    }
    
    // 更新操作统计
    updateMortalActionStats(actionType, rewards) {
        if (!this.state.mortalActionStats) {
            this.state.mortalActionStats = {};
        }
        
        if (!this.state.mortalActionStats[actionType]) {
            this.state.mortalActionStats[actionType] = {
                count: 0,
                totalRewards: {}
            };
        }
        
        const stats = this.state.mortalActionStats[actionType];
        stats.count++;
        
        // 累计奖励
        rewards.forEach(reward => {
            if (reward.type === 'attribute') {
                if (!stats.totalRewards[reward.name]) {
                    stats.totalRewards[reward.name] = 0;
                }
                stats.totalRewards[reward.name] += reward.value;
            }
        });
    }
    
    // 重置每日次数（如果跨天了）
    resetMortalActionCountsIfNeeded() {
        if (!this.state.mortalActionLastReset) {
            this.state.mortalActionLastReset = Date.now();
            return;
        }
        
        const now = Date.now();
        const lastReset = this.state.mortalActionLastReset;
        const oneDay = 24 * 60 * 60 * 1000; // 一天的毫秒数
        
        // 检查是否跨天了
        const lastResetDate = new Date(lastReset);
        const nowDate = new Date(now);
        
        if (lastResetDate.getDate() !== nowDate.getDate() || 
            lastResetDate.getMonth() !== nowDate.getMonth() || 
            lastResetDate.getFullYear() !== nowDate.getFullYear()) {
            // 跨天了，重置次数和统计
            this.state.mortalActionCounts = {};
            this.state.mortalActionStats = {};
            this.state.mortalActionLastReset = now;
        }
    }
    
    // 执行凡人阶段探索
    performMortalExplore() {
        if (!this.state.isMortal) return;
        
        const stage = this.state.mortalStage;
        if (stage >= 5) return; // 已完成所有阶段
        
        // 检查冷却时间和次数限制
        if (!this.checkMortalActionAvailable('explore')) {
            return;
        }
        
        // 随机获得奖励（优化后事件触发概率提升到50%）
        const rewards = [];
        const random = Math.random();
        
        if (random < 0.2) {
            // 20%概率获得灵石
            const amount = Math.floor(Math.random() * 20) + 5;
            this.state.spiritStone = (this.state.spiritStone || 0) + amount;
            rewards.push({ type: 'attribute', name: '灵石', value: amount });
        } else if (random < 0.4) {
            // 20%概率获得机缘
            const amount = Math.floor(Math.random() * 3) + 1;
            this.state.luck = (this.state.luck || 0) + amount;
            rewards.push({ type: 'attribute', name: '机缘', value: amount });
        } else if (random < 0.5) {
            // 10%概率获得属性
            const attrType = ['spirit', 'body', 'magic'][Math.floor(Math.random() * 3)];
            const attrNames = { spirit: '灵气', body: '体魄', magic: '法术' };
            const oldValue = this.state[attrType] || 0;
            this.updateAttribute(attrType, 1);
            const newValue = this.state[attrType] || 0;
            if (newValue > oldValue) {
                rewards.push({ type: 'attribute', name: attrNames[attrType], value: newValue - oldValue });
            }
        } else {
            // 50%概率触发普通事件（优化后概率提升）
            const event = getRandomMortalEvent(stage);
            if (event) {
                this.addToEventQueue(event, 'mortal_normal');
            }
        }
        
        // 增加阶段进度（探索增加更多进度，优化后提升）
        this.increaseMortalStageProgress(stage, 15);
        
        // 显示奖励提示
        if (rewards.length > 0) {
            this.showRewardNotifications(rewards);
        }
        
        // 更新冷却时间和次数
        this.updateMortalActionCooldownAndCount('explore');
        
        // 更新操作统计
        this.updateMortalActionStats('explore', rewards);
        
        // 探索已经有50%概率触发事件，不需要额外随机事件
        
        // 检查连续操作特殊奖励
        this.checkMortalActionComboReward('explore');
        
        // 更新UI和保存
        this.updateUI();
        this.updateMortalActionButtons();
        this.saveGameState();
    }
    
    // 更新凡人阶段操作按钮的显示（冷却时间、剩余次数）
    updateMortalActionButtons() {
        if (!this.state.isMortal) return;
        
        // 重置每日次数（如果跨天了）
        this.resetMortalActionCountsIfNeeded();
        
        const now = Date.now();
        
        // 更新日常活动按钮（工作、学习、锻炼）
        ['work', 'study', 'exercise'].forEach(actionType => {
            const btn = document.querySelector(`.mortal-action-btn[data-action="${actionType}"]`);
            if (!btn) return;
            
            const config = MORTAL_ACTION_CONFIG[actionType];
            if (!config) return;
            
            // 获取冷却时间和次数
            const cooldownEnd = (this.state.mortalActionCooldowns && this.state.mortalActionCooldowns[actionType]) || 0;
            const currentCount = (this.state.mortalActionCounts && this.state.mortalActionCounts[actionType]) || 0;
            const remainingCount = config.maxPerDay - currentCount;
            
            // 计算剩余冷却时间
            const remainingCooldown = Math.max(0, Math.ceil((cooldownEnd - now) / 1000));
            
            // 检查是否可用
            const isAvailable = remainingCooldown === 0 && remainingCount > 0;
            
            // 更新按钮状态
            if (isAvailable) {
                btn.disabled = false;
                btn.classList.remove('cooldown', 'disabled');
                // 显示剩余次数和累计信息
                const desc = btn.querySelector('.action-desc');
                if (desc) {
                    const actionNames = { work: '工作', study: '学习', exercise: '锻炼' };
                    let descText = `剩余${remainingCount}次`;
                    
                    // 显示累计信息
                    const stats = this.state.mortalActionStats && this.state.mortalActionStats[actionType];
                    if (stats && stats.count > 0) {
                        const rewardTexts = [];
                        Object.keys(stats.totalRewards).forEach(name => {
                            const value = stats.totalRewards[name];
                            if (value > 0) {
                                rewardTexts.push(`${name}+${value}`);
                            }
                        });
                        if (rewardTexts.length > 0) {
                            descText += ` | 今日${stats.count}次: ${rewardTexts.join(', ')}`;
                        }
                    }
                    
                    desc.textContent = descText;
                }
            } else {
                btn.disabled = true;
                if (remainingCooldown > 0) {
                    btn.classList.add('cooldown');
                    // 显示冷却时间
                    const desc = btn.querySelector('.action-desc');
                    if (desc) {
                        desc.textContent = `冷却中: ${remainingCooldown}秒`;
                    }
                } else if (remainingCount === 0) {
                    btn.classList.add('disabled');
                    const desc = btn.querySelector('.action-desc');
                    if (desc) {
                        desc.textContent = '今日次数已用完';
                    }
                }
            }
        });
        
        // 更新探索按钮
        const exploreBtn = document.getElementById('mortalExploreBtn');
        if (exploreBtn) {
            const config = MORTAL_ACTION_CONFIG.explore;
            const cooldownEnd = (this.state.mortalActionCooldowns && this.state.mortalActionCooldowns.explore) || 0;
            const currentCount = (this.state.mortalActionCounts && this.state.mortalActionCounts.explore) || 0;
            const remainingCount = config.maxPerDay - currentCount;
            const remainingCooldown = Math.max(0, Math.ceil((cooldownEnd - now) / 1000));
            const isAvailable = remainingCooldown === 0 && remainingCount > 0;
            
            if (isAvailable) {
                exploreBtn.disabled = false;
                exploreBtn.classList.remove('cooldown', 'disabled');
                const desc = exploreBtn.querySelector('.action-desc');
                if (desc) {
                    let descText = `剩余${remainingCount}次`;
                    
                    // 显示累计信息
                    const stats = this.state.mortalActionStats && this.state.mortalActionStats.explore;
                    if (stats && stats.count > 0) {
                        const rewardTexts = [];
                        Object.keys(stats.totalRewards).forEach(name => {
                            const value = stats.totalRewards[name];
                            if (value > 0) {
                                rewardTexts.push(`${name}+${value}`);
                            }
                        });
                        if (rewardTexts.length > 0) {
                            descText += ` | 今日${stats.count}次: ${rewardTexts.join(', ')}`;
                        }
                    }
                    
                    desc.textContent = descText;
                }
            } else {
                exploreBtn.disabled = true;
                if (remainingCooldown > 0) {
                    exploreBtn.classList.add('cooldown');
                    const desc = exploreBtn.querySelector('.action-desc');
                    if (desc) {
                        desc.textContent = `冷却中: ${remainingCooldown}秒`;
                    }
                } else if (remainingCount === 0) {
                    exploreBtn.classList.add('disabled');
                    const desc = exploreBtn.querySelector('.action-desc');
                    if (desc) {
                        desc.textContent = '今日次数已用完';
                    }
                }
            }
        }
    }
    
    // 检查凡人阶段进度里程碑
    checkMortalStageMilestones(stage, oldProgress, newProgress) {
        if (!this.state.mortalStageMilestones) {
            this.state.mortalStageMilestones = {};
        }
        
        const stageKey = `stage${stage}`;
        if (!this.state.mortalStageMilestones[stageKey]) {
            this.state.mortalStageMilestones[stageKey] = [];
        }
        const triggeredMilestones = this.state.mortalStageMilestones[stageKey];
        
        // 检查25%里程碑（阶段内小事件）
        if (oldProgress < 25 && newProgress >= 25 && !triggeredMilestones.includes(25)) {
            triggeredMilestones.push(25);
            this.triggerMortalStageMilestone(stage, 25);
        }
        
        // 检查50%里程碑（小事件 + 少量属性奖励）
        if (oldProgress < 50 && newProgress >= 50 && !triggeredMilestones.includes(50)) {
            triggeredMilestones.push(50);
            this.triggerMortalStageMilestone(stage, 50);
        }
        
        // 检查75%里程碑（额外属性奖励 + 提示）
        if (oldProgress < 75 && newProgress >= 75 && !triggeredMilestones.includes(75)) {
            triggeredMilestones.push(75);
            this.triggerMortalStageMilestone(stage, 75);
        }
    }
    
    // 触发凡人阶段里程碑
    triggerMortalStageMilestone(stage, milestone) {
        if (milestone === 25) {
            // 25%：触发阶段内小事件
            const event = getRandomMortalEvent(stage);
            if (event) {
                // 标记为里程碑事件
                event.isMilestone = true;
                event.milestonePercent = 25;
                this.addToEventQueue(event, 'mortal_milestone');
            }
        } else if (milestone === 50) {
            // 50%：触发小事件 + 少量属性奖励
            const event = getRandomMortalEvent(stage);
            if (event) {
                event.isMilestone = true;
                event.milestonePercent = 50;
                this.addToEventQueue(event, 'mortal_milestone');
            }
            
            // 给予少量属性奖励
            const rewards = [];
            const attrType = ['spirit', 'body', 'magic'][Math.floor(Math.random() * 3)];
            const attrNames = { spirit: '灵气', body: '体魄', magic: '法术' };
            const oldValue = this.state[attrType] || 0;
            this.updateAttribute(attrType, 3);
            const newValue = this.state[attrType] || 0;
            if (newValue > oldValue) {
                rewards.push({ type: 'attribute', name: attrNames[attrType], value: newValue - oldValue });
            }
            if (rewards.length > 0) {
                this.showRewardNotifications(rewards);
            }
        } else if (milestone === 75) {
            // 75%：获得额外属性奖励 + 提示
            const rewards = [];
            
            // 随机获得2-3种属性奖励
            const attrTypes = ['spirit', 'body', 'magic'];
            const selectedAttrs = [];
            for (let i = 0; i < 2; i++) {
                const randomAttr = attrTypes[Math.floor(Math.random() * attrTypes.length)];
                if (!selectedAttrs.includes(randomAttr)) {
                    selectedAttrs.push(randomAttr);
                }
            }
            
            selectedAttrs.forEach(attrType => {
                const attrNames = { spirit: '灵气', body: '体魄', magic: '法术' };
                const oldValue = this.state[attrType] || 0;
                this.updateAttribute(attrType, 5);
                const newValue = this.state[attrType] || 0;
                if (newValue > oldValue) {
                    rewards.push({ type: 'attribute', name: attrNames[attrType], value: newValue - oldValue });
                }
            });
            
            if (rewards.length > 0) {
                this.showRewardNotifications(rewards);
            }
            
            // 显示里程碑提示
            this.showMilestoneNotification(stage, 75);
        }
        
        this.updateUI();
        this.saveGameState();
    }
    
    // 显示里程碑提示
    showMilestoneNotification(stage, milestone) {
        const messages = {
            50: '🎉 达到阶段进度50%！获得额外奖励！',
            75: '🎉 达到阶段进度75%！获得丰厚奖励！'
        };
        
        const message = messages[milestone];
        if (message) {
            // 直接显示里程碑消息（使用alert或创建特殊提示）
            setTimeout(() => {
                const notification = document.createElement('div');
                notification.className = 'reward-notification milestone';
                notification.innerHTML = `<span class="reward-icon">🎉</span><span class="reward-text">${message}</span>`;
                
                const container = document.getElementById('rewardNotifications');
                if (container) {
                    container.appendChild(notification);
                    
                    setTimeout(() => {
                        notification.classList.add('show');
                    }, 10);
                    
                    setTimeout(() => {
                        notification.classList.add('hide');
                        setTimeout(() => {
                            if (notification.parentNode) {
                                notification.parentNode.removeChild(notification);
                            }
                        }, 300);
                    }, 3000);
                }
            }, 500);
        }
    }
    
    // 增加凡人阶段进度
    increaseMortalStageProgress(stage, amount) {
        if (!this.state.mortalStageProgress) {
            this.state.mortalStageProgress = {};
        }
        
        const stageKey = `stage${stage}`;
        if (!this.state.mortalStageProgress[stageKey]) {
            this.state.mortalStageProgress[stageKey] = 0;
        }
        
        const maxProgress = 100;
        const oldProgress = this.state.mortalStageProgress[stageKey];
        this.state.mortalStageProgress[stageKey] = Math.min(
            this.state.mortalStageProgress[stageKey] + amount,
            maxProgress
        );
        const newProgress = this.state.mortalStageProgress[stageKey];
        
        // 检查里程碑（25%、50%、75%）
        this.checkMortalStageMilestones(stage, oldProgress, newProgress);
        
        // 立即更新当前阶段的进度条UI
        this.updateMortalStageProgressUI(stage);
        
        // 检查是否达到触发主要阶段事件的进度（100）
        if (this.state.mortalStageProgress[stageKey] >= maxProgress) {
            // 检查主要阶段事件是否已完成
            const mainEventIds = {
                1: 'mortal_001',
                2: 'mortal_002',
                3: ['mortal_003a', 'mortal_003b', 'mortal_003c', 'mortal_003d'],
                4: 'mortal_004'
            };
            
            const mainEventId = mainEventIds[stage];
            let isCompleted = false;
            
            if (Array.isArray(mainEventId)) {
                isCompleted = mainEventId.some(id => 
                    this.state.mortalEventsCompleted && this.state.mortalEventsCompleted.includes(id)
                );
            } else {
                isCompleted = this.state.mortalEventsCompleted && 
                             this.state.mortalEventsCompleted.includes(mainEventId);
            }
            
            // 如果主要阶段事件未完成，触发它
            if (!isCompleted) {
                this.triggerMortalStageEvent();
            }
        }
    }
    
    // 执行修仙阶段主动操作
    performImmortalAction(actionType) {
        if (this.state.isMortal) return;
        
        const costs = {
            build: 100,
            plant: 50,
            hunt: 30
        };
        
        const cost = costs[actionType];
        if (!cost) return;
        
        // 检查资源是否足够
        if ((this.state.spiritStone || 0) < cost) {
            alert(`灵石不足！需要 ${cost} 灵石`);
            return;
        }
        
        // 消耗资源
        this.state.spiritStone = (this.state.spiritStone || 0) - cost;
        
        const rewards = [];
        
        switch (actionType) {
            case 'build':
                // 建造建筑：获得灵石
                const buildGain = 50;
                this.state.spiritStone = (this.state.spiritStone || 0) + buildGain;
                rewards.push({ type: 'attribute', name: '灵石', value: buildGain - cost });
                break;
            case 'plant':
                // 种植灵草：提升灵气
                const oldSpirit = this.state.spirit || 0;
                this.updateAttribute('spirit', 20);
                const newSpirit = this.state.spirit || 0;
                if (newSpirit > oldSpirit) {
                    rewards.push({ type: 'attribute', name: '灵气', value: newSpirit - oldSpirit });
                }
                rewards.push({ type: 'attribute', name: '灵石', value: -cost });
                break;
            case 'hunt':
                // 狩猎灵兽：提升体魄
                const oldBody = this.state.body || 0;
                this.updateAttribute('body', 10);
                const newBody = this.state.body || 0;
                if (newBody > oldBody) {
                    rewards.push({ type: 'attribute', name: '体魄', value: newBody - oldBody });
                }
                rewards.push({ type: 'attribute', name: '灵石', value: -cost });
                break;
        }
        
        // 显示奖励提示
        if (rewards.length > 0) {
            this.showRewardNotifications(rewards);
        }
        
        // 更新UI和保存
        this.updateUI();
        this.saveGameState();
    }
    
    // 选择修行取向
    selectOrientation(orientationId) {
        const orientationMap = {
            'steady': { name: '稳健倾向', tag: 'steady_orientation' },
            'magic': { name: '法术倾向', tag: 'magic_orientation' },
            'body': { name: '体魄倾向', tag: 'body_orientation' }
        };
        
        const orientation = orientationMap[orientationId];
        this.state.orientation = orientationId;
        this.addTag(orientation.tag, 1);
        
        // 记录游戏开始时间，用于延迟首次主线剧情触发
        if (!this.state.gameStartTime) {
            this.state.gameStartTime = Date.now();
        }
        
        this.hideEventOverlay();
        this.updateUI();
        
        // 延迟启动游戏循环，让玩家有时间看到游戏界面
        setTimeout(() => {
            this.startGameLoop();
        }, 2000); // 延迟2秒，让玩家看到游戏界面
        
        this.saveGameState();
    }
    
    // 加载游戏状态
    loadGameState() {
        const saved = localStorage.getItem('immortalGameState');
        if (saved) {
            try {
                this.state = JSON.parse(saved);
                // 恢复时间戳
                if (this.state.lastUpdateTime) {
                    this.state.lastUpdateTime = parseInt(this.state.lastUpdateTime);
                }
                // 兼容旧存档：如果没有isMortal字段，默认为false（已是修仙者）
                if (this.state.isMortal === undefined) {
                    this.state.isMortal = false;
                    this.state.mortalStage = 5; // 凡人阶段已完成
                }
                // 兼容旧存档：如果没有mortalChoices字段，初始化为空对象
                if (!this.state.mortalChoices) {
                    this.state.mortalChoices = {};
                }
                if (!this.state.mortalEventsCompleted) {
                    this.state.mortalEventsCompleted = [];
                }
                if (!this.state.mortalEventProgress) {
                    this.state.mortalEventProgress = 0;
                }
                if (!this.state.mortalEventsList) {
                    this.state.mortalEventsList = [];
                }
                if (!this.state.mortalStageProgress) {
                    this.state.mortalStageProgress = {};
                }
            } catch (e) {
                console.error('加载存档失败:', e);
                this.state = this.getInitialState();
            }
        } else {
            this.state = this.getInitialState();
        }
    }
    
    // 获取初始状态
    getInitialState() {
        return {
            // 基础属性
            cultivation: 0,
            realm: 'qi_refining_1',
            mainStoryProgress: 0,
            mainStoryCurrentNode: 'main_001',
            
            // 凡人阶段相关
            isMortal: true,
            mortalStage: 1, // 1-4: 阶段1-4, 5: 全部完成
            mortalEventsCompleted: [],
            mortalChoices: {}, // 记录各阶段的选择
            mortalEventProgress: 0, // 凡人阶段事件进度值
            mortalEventsList: [], // 凡人阶段事件列表
            mortalStageProgress: {}, // 每个阶段的进度值 {stage1: 0, stage2: 0, ...}
            mortalStageMilestones: {}, // 每个阶段已触发的里程碑 {stage1: [25, 50, 75], ...}
            // 操作冷却时间和次数限制
            mortalActionCooldowns: {}, // {work: 0, study: 0, exercise: 0, explore: 0} - 冷却结束时间戳
            mortalActionCounts: {}, // {work: 0, study: 0, exercise: 0, explore: 0} - 今日已使用次数
            mortalActionLastReset: null, // 上次重置次数的时间（用于每天重置）
            mortalActionStats: {}, // {work: {count: 0, totalRewards: {spiritStone: 0, reputation: 0}}, ...} - 今日操作统计
            
            // 8个属性
            spirit: 100,
            body: 50,
            magic: 50,
            luck: 10,
            favor: 0,
            reputation: 0,
            spiritStone: 0,
            
            // 标签
            tags: [],
            
            // 修行取向
            orientation: null,
            
            // 事件相关
            eventProgress: 0,
            lastUpdateTime: Date.now(),
            
            // 剧情相关
            completedChains: [],
            sideStoryCooldowns: {},
            
            // 历史记录
            history: [],
            
            // 世界阶段
            worldStage: {
                spiritLevel: 1.0
            },
            
            // 游戏开始时间（用于延迟首次主线剧情触发）
            gameStartTime: null,
            
            // 成就相关
            achievements: [], // 已获得的成就ID列表
            achievementProgress: {}, // 成就进度数据
            achievementTime: {} // 成就获得时间
        };
    }
    
    // 开始游戏循环
    startGameLoop() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        this.gameLoop = setInterval(() => {
            if (!this.isPaused) {
                this.updateGame();
                // 更新操作按钮的冷却时间显示
                if (this.state.isMortal) {
                    this.updateMortalActionButtons();
                }
            }
        }, 1000); // 每秒更新一次
    }
    
    // 更新游戏
    updateGame() {
        const now = Date.now();
        const timeDiff = (now - this.state.lastUpdateTime) / 1000; // 秒
        
        if (this.state.isMortal) {
            // 凡人阶段：更新凡人阶段事件进度值
            this.updateMortalEventProgress(timeDiff);
            
            // 更新凡人阶段进度条（自动增长）
            this.updateMortalStageProgress(timeDiff);
            
            // 处理事件队列
            this.processEventQueue();
        } else {
            // 修仙阶段
            // 1. 更新修为
            this.updateCultivation(timeDiff);
            
            // 2. 更新普通事件进度值
            this.updateEventProgress(timeDiff);
            
            // 3. 检查剧情触发（每10秒检查一次）
            if (now - this.lastStoryCheck >= 10000) {
                this.checkStoryTriggers();
                this.lastStoryCheck = now;
            }
            
            // 4. 处理事件队列
            this.processEventQueue();
        }
        
        // 5. 更新世界阶段
        this.updateWorldStage(timeDiff);
        
        // 6. 检查成就（每10秒检查一次）
        if (now - (this.lastAchievementCheck || 0) >= 10000) {
            this.checkAchievements();
            this.lastAchievementCheck = now;
        }
        
        // 7. 更新UI
        this.updateUI();
        
        // 8. 保存游戏状态（防抖）
        this.debounceSave();
        
        this.state.lastUpdateTime = now;
    }
    
    // 检查成就
    checkAchievements() {
        if (!ACHIEVEMENTS_DATA) return;
        
        ACHIEVEMENTS_DATA.forEach(achievement => {
            // 如果已经获得，跳过
            if (this.state.achievements && this.state.achievements.includes(achievement.id)) {
                return;
            }
            
            // 检查成就条件
            if (checkAchievementCondition(achievement, this.state)) {
                this.unlockAchievement(achievement);
            }
        });
    }
    
    // 解锁成就
    unlockAchievement(achievement) {
        if (!this.state.achievements) {
            this.state.achievements = [];
        }
        
        // 如果已经获得，跳过
        if (this.state.achievements.includes(achievement.id)) {
            return;
        }
        
        // 添加到已获得列表
        this.state.achievements.push(achievement.id);
        
        // 记录获得时间
        if (!this.state.achievementTime) {
            this.state.achievementTime = {};
        }
        this.state.achievementTime[achievement.id] = Date.now();
        
        // 应用奖励
        if (achievement.reward) {
            if (achievement.reward.type === 'tag') {
                this.addTag(achievement.reward.value, 1);
            }
        }
        
        // 显示成就通知
        this.showAchievementNotification(achievement);
        
        // 保存状态
        this.saveGameState();
    }
    
    // 显示成就通知
    showAchievementNotification(achievement) {
        const container = document.getElementById('rewardNotifications');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = 'reward-notification achievement-notification';
        
        notification.innerHTML = `
            <span class="reward-icon">🏆</span>
            <span class="reward-text">获得成就: ${achievement.name}</span>
        `;
        
        container.appendChild(notification);
        
        // 触发动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // 自动移除
        setTimeout(() => {
            notification.classList.add('hide');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000); // 成就通知显示3秒
    }
    
    // 更新凡人阶段事件进度值
    updateMortalEventProgress(timeDiff) {
        if (!this.state.mortalEventProgress) {
            this.state.mortalEventProgress = 0;
        }
        
        this.state.mortalEventProgress += 0.1 * timeDiff;
        
        // 检查是否需要触发主要阶段事件
        this.checkMortalMainStageEvent();
        
        if (this.state.mortalEventProgress >= 100) {
            this.state.mortalEventProgress = 0;
            // 优先触发主要阶段事件（如果未完成）
            const stage = this.state.mortalStage;
            const mainEventIds = {
                1: 'mortal_001',
                2: 'mortal_002',
                3: ['mortal_003a', 'mortal_003b', 'mortal_003c', 'mortal_003d'],
                4: 'mortal_004'
            };
            
            const mainEventId = mainEventIds[stage];
            let isCompleted = false;
            
            if (Array.isArray(mainEventId)) {
                isCompleted = mainEventId.some(id => 
                    this.state.mortalEventsCompleted && this.state.mortalEventsCompleted.includes(id)
                );
            } else {
                isCompleted = this.state.mortalEventsCompleted && 
                             this.state.mortalEventsCompleted.includes(mainEventId);
            }
            
            if (!isCompleted) {
                // 主要事件未完成，触发主要事件
                this.triggerMortalStageEvent();
            } else {
                // 主要事件已完成，触发普通事件
                this.triggerMortalNormalEvent();
            }
        }
    }
    
    // 更新凡人阶段进度条（自动增长）
    updateMortalStageProgress(timeDiff) {
        if (!this.state.isMortal || this.state.mortalStage >= 5) {
            return;
        }
        
        const stage = this.state.mortalStage;
        if (!this.state.mortalStageProgress) {
            this.state.mortalStageProgress = {};
        }
        
        const stageKey = `stage${stage}`;
        if (!this.state.mortalStageProgress[stageKey]) {
            this.state.mortalStageProgress[stageKey] = 0;
        }
        
        // 自动增长：1.0点/秒（优化后提升速度）
        const autoGain = 1.0 * timeDiff;
        this.state.mortalStageProgress[stageKey] += autoGain;
        
        // 检查是否达到上限（100）
        const maxProgress = 100;
        if (this.state.mortalStageProgress[stageKey] >= maxProgress) {
            this.state.mortalStageProgress[stageKey] = maxProgress;
            
            // 检查主要阶段事件是否已完成
            const mainEventIds = {
                1: 'mortal_001',
                2: 'mortal_002',
                3: ['mortal_003a', 'mortal_003b', 'mortal_003c', 'mortal_003d'],
                4: 'mortal_004'
            };
            
            const mainEventId = mainEventIds[stage];
            let isCompleted = false;
            
            if (Array.isArray(mainEventId)) {
                isCompleted = mainEventId.some(id => 
                    this.state.mortalEventsCompleted && this.state.mortalEventsCompleted.includes(id)
                );
            } else {
                isCompleted = this.state.mortalEventsCompleted && 
                             this.state.mortalEventsCompleted.includes(mainEventId);
            }
            
            // 如果主要阶段事件未完成，触发它
            if (!isCompleted) {
                this.triggerMortalStageEvent();
            }
        }
        
        // 立即更新当前阶段的进度条UI
        this.updateMortalStageProgressUI(stage);
    }
    
    // 更新凡人阶段进度条UI
    updateMortalStageProgressUI(stage, forcedProgress = null) {
        const maxProgress = 100;
        let progress = 0;
        let percent = 0;
        
        if (forcedProgress !== null) {
            // 强制设置进度值（用于已完成或未开始阶段）
            progress = forcedProgress;
            percent = (progress / maxProgress) * 100;
        } else {
            // 使用实际进度值
            if (!this.state.mortalStageProgress) {
                return;
            }
            
            const stageKey = `stage${stage}`;
            progress = this.state.mortalStageProgress[stageKey] || 0;
            percent = Math.min((progress / maxProgress) * 100, 100);
        }
        
        // 更新进度条显示
        const valueEl = document.getElementById(`mortalStageProgressValue${stage}`);
        const fillEl = document.getElementById(`mortalStageProgressFill${stage}`);
        const percentEl = document.getElementById(`mortalStageProgressPercent${stage}`);
        
        if (valueEl) valueEl.textContent = Math.floor(progress);
        if (fillEl) fillEl.style.width = `${percent}%`;
        if (percentEl) percentEl.textContent = `${percent.toFixed(1)}%`;
    }
    
    // 触发凡人阶段普通事件
    triggerMortalNormalEvent() {
        if (!this.state.isMortal || this.state.mortalStage >= 5) {
            return;
        }
        
        const stage = this.state.mortalStage;
        const event = getRandomMortalEvent(stage);
        
        if (event) {
            this.addToEventQueue(event, 'mortal_normal');
        }
    }
    
    // 更新修为
    updateCultivation(timeDiff) {
        const realmData = getRealmData(this.state.realm);
        const baseSpeed = 1.0; // 基础速度 1点/秒
        
        // 灵气修正
        const spiritModifier = 0.8 + (this.state.spirit / realmData.attributeLimits.spirit) * 0.7;
        
        // 取向修正
        const orientationModifier = this.state.orientation === 'steady' ? 1.0 : 0.9;
        
        // 世界阶段修正
        const worldModifier = this.state.worldStage.spiritLevel;
        
        const speed = baseSpeed * spiritModifier * orientationModifier * worldModifier;
        const gain = speed * timeDiff;
        
        this.state.cultivation += gain;
        
        // 检查是否达到上限
        if (this.state.cultivation >= realmData.cultivationMax) {
            this.state.cultivation = realmData.cultivationMax;
            this.showBreakthroughButton();
        } else {
            this.hideBreakthroughButton();
        }
    }
    
    // 更新普通事件进度值
    updateEventProgress(timeDiff) {
        this.state.eventProgress += 0.1 * timeDiff;
        
        if (this.state.eventProgress >= 100) {
            this.state.eventProgress = 0;
            this.triggerNormalEvent();
        }
    }
    
    // 触发普通事件
    triggerNormalEvent() {
        const event = getRandomEvent();
        this.addToEventQueue(event, 'normal');
    }
    
    // 检查剧情触发
    checkStoryTriggers() {
        // 如果是首次游戏，且游戏开始时间少于30秒，不触发主线剧情（给玩家时间熟悉界面）
        if (this.state.gameStartTime) {
            const gameStartTime = parseInt(this.state.gameStartTime);
            const timeSinceStart = Date.now() - gameStartTime;
            if (timeSinceStart < 30000) { // 游戏开始后30秒内不触发主线
                return;
            }
        }
        
        // 检查主线
        const mainNode = getMainStoryNode(this.state.mainStoryCurrentNode);
        if (mainNode && this.checkNodeConditions(mainNode)) {
            this.addToEventQueue(mainNode, 'main');
        }
        
        // 检查自由剧情
        const sideNodes = getAvailableSideStoryNodes(this.state);
        if (sideNodes.length > 0) {
            const randomNode = sideNodes[Math.floor(Math.random() * sideNodes.length)];
            this.addToEventQueue(randomNode, 'side');
        }
    }
    
    // 检查节点条件
    checkNodeConditions(node) {
        const conditions = node.conditions || {};
        
        // 检查境界
        if (conditions.realm && this.state.realm !== conditions.realm) {
            return false;
        }
        
        // 检查标签
        if (conditions.tags) {
            for (const tagReq of conditions.tags) {
                const playerTag = this.state.tags.find(t => t.name === tagReq.name);
                if (!playerTag || playerTag.strength < tagReq.strength) {
                    return false;
                }
            }
        }
        
        // 检查修为
        if (conditions.cultivation && this.state.cultivation < conditions.cultivation.min) {
            return false;
        }
        
        // 检查属性
        if (conditions.favor !== undefined && this.state.favor < conditions.favor.min) {
            return false;
        }
        
        return true;
    }
    
    // 添加到事件队列
    addToEventQueue(event, type) {
        // 按优先级插入
        let insertIndex = this.eventQueue.length;
        
        if (type === 'main') {
            // 主线优先级最高，插入到最前面
            insertIndex = 0;
        } else if (type === 'side') {
            // 自由剧情插入到主线之后
            const mainIndex = this.eventQueue.findIndex(e => e.type === 'main');
            insertIndex = mainIndex >= 0 ? mainIndex + 1 : 0;
        } else if (type === 'mortal') {
            // 凡人阶段主要事件优先级较高，插入到主线之后
            const mainIndex = this.eventQueue.findIndex(e => e.type === 'main');
            insertIndex = mainIndex >= 0 ? mainIndex + 1 : 0;
        }
        // normal 和 mortal_normal 事件优先级最低，插入到最后
        
        this.eventQueue.splice(insertIndex, 0, { event, type });
    }
    
    // 处理事件队列
    processEventQueue() {
        if (this.eventQueue.length > 0 && !this.isPaused) {
            const { event, type } = this.eventQueue.shift();
            this.showEvent(event, type);
        }
    }
    
    // 显示事件
    showEvent(event, type) {
        this.pauseGame();
        
        const overlay = document.getElementById('eventOverlay');
        const typeIndicator = document.getElementById('eventTypeIndicator');
        const title = document.getElementById('eventTitle');
        const text = document.getElementById('eventText');
        const choices = document.getElementById('eventChoices');
        
        // 设置类型指示器
        if (type === 'orientation') {
            typeIndicator.className = 'event-type-indicator orientation';
        } else if (type === 'normal' || type === 'mortal_normal') {
            typeIndicator.className = 'event-type-indicator normal';
        } else if (type === 'mortal') {
            typeIndicator.className = 'event-type-indicator mortal';
        } else {
            typeIndicator.className = 'event-type-indicator story';
        }
        
        title.textContent = event.title || '事件';
        text.textContent = event.text;
        choices.innerHTML = '';
        
        event.choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.textContent = `${String.fromCharCode(65 + index)}. ${choice.text}`;
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                try {
                    this.handleChoice(choice, event, type);
                } catch (error) {
                    console.error('处理选择时出错:', error);
                    // 即使出错也要关闭事件弹窗
                    this.hideEventOverlay();
                }
            };
            choices.appendChild(btn);
        });
        
        overlay.style.display = 'flex';
    }
    
    // 处理选择
    handleChoice(choice, event, type) {
        // 如果是"初入仙途"主线剧情，需要特殊处理
        if (type === 'main' && event.id === 'main_001') {
            // 踏入修仙
            this.state.isMortal = false;
            this.state.realm = 'qi_refining_1';
            this.state.cultivation = 0; // 修为从0开始
        }
        
        // 处理凡人阶段普通事件
        if (type === 'mortal_normal') {
            // 添加到事件列表
            this.addToMortalEventsList(event, choice);
        }
        
        // 处理凡人阶段主要事件（检查是否是阶段完成事件）
        if (type === 'mortal' && event.stage) {
            // 记录选择
            const stageKey = `stage${event.stage}`;
            if (!this.state.mortalChoices) {
                this.state.mortalChoices = {};
            }
            this.state.mortalChoices[stageKey] = choice.text;
            
            // 如果是阶段2，记录分支信息
            if (event.stage === 2 && choice.branch) {
                this.state.mortalChoices.stage2Branch = choice.branch;
            }
            
            // 标记事件完成
            if (!this.state.mortalEventsCompleted) {
                this.state.mortalEventsCompleted = [];
            }
            if (!this.state.mortalEventsCompleted.includes(event.id)) {
                this.state.mortalEventsCompleted.push(event.id);
            }
            
            // 检查是否是主要阶段事件（通过检查ID）
            const isMainStageEvent = this.checkIfMainStageEvent(event);
            if (isMainStageEvent) {
                // 完成当前阶段，进入下一阶段
                if (this.state.mortalStage < 4) {
                    this.state.mortalStage = event.stage + 1;
                } else {
                    // 阶段4完成，触发"初入仙途"
                    this.state.mortalStage = 5;
                }
            }
            
            // 添加到事件列表
            this.addToMortalEventsList(event, choice);
        }
        
        // 应用效果并获取奖励信息
        let rewards = [];
        if (choice.effects) {
            rewards = this.applyEffects(choice.effects);
        }
        
        // 显示奖励提示
        if (rewards.length > 0) {
            this.showRewardNotifications(rewards);
        }
        
        // 记录历史（仅剧情事件和凡人阶段事件）
        if (type === 'main' || type === 'side' || type === 'mortal' || type === 'mortal_normal') {
            this.addToHistory({
                type: type,
                title: event.title || '事件',
                text: event.text,
                choice: choice.text,
                effects: choice.effects,
                time: new Date().toLocaleString('zh-CN')
            });
        }
        
        // 处理凡人阶段主要事件完成后的逻辑
        if (type === 'mortal' && this.state.mortalStage >= 5) {
            // 所有阶段完成，触发"初入仙途"
            this.hideEventOverlay();
            this.updateUI();
            this.saveGameState();
            
            setTimeout(() => {
                this.triggerEnterImmortalStory();
            }, 1000);
            return;
        }
        
        // 处理剧情链
        if (type === 'side' && choice.nextNode) {
            // 更新剧情链状态
            const chainId = event.chainId;
            if (choice.nextNode === null) {
                // 链完成
                if (!this.state.completedChains) {
                    this.state.completedChains = [];
                }
                if (!this.state.completedChains.includes(chainId)) {
                    this.state.completedChains.push(chainId);
                }
            }
        }
        
        // 处理主线进度
        if (type === 'main') {
            const nextNode = getNextMainStoryNode(event.id);
            if (nextNode) {
                this.state.mainStoryCurrentNode = nextNode.id;
                this.state.mainStoryProgress++;
            }
            
            // 检查剧情类成就
            this.checkAchievementsImmediate();
            
            // 如果是"初入仙途"，完成后触发修行取向选择
            if (event.id === 'main_001') {
                this.hideEventOverlay();
                this.updateUI();
                this.saveGameState();
                
                // 延迟触发修行取向选择
                setTimeout(() => {
                    this.showOrientationSelection();
                }, 500);
                return;
            }
        }
        
        // 处理冷却时间
        if (type === 'side') {
            if (!this.state.sideStoryCooldowns) {
                this.state.sideStoryCooldowns = {};
            }
            this.state.sideStoryCooldowns[event.id] = Date.now();
        }
        
        this.hideEventOverlay();
        this.updateUI();
        this.saveGameState();
    }
    
    // 应用效果
    applyEffects(effects) {
        const rewards = []; // 记录获得的奖励，用于显示提示
        
        // 属性名称映射
        const attributeNames = {
            cultivation: '修为',
            spirit: '灵气',
            body: '体魄',
            magic: '法术',
            luck: '机缘',
            favor: '门派好感度',
            reputation: '声望',
            spiritStone: '灵石'
        };
        
        // 记录属性变化前的值
        const oldValues = {};
        const attributes = ['cultivation', 'spirit', 'body', 'magic', 'luck', 'favor', 'reputation', 'spiritStone'];
        attributes.forEach(attr => {
            oldValues[attr] = this.state[attr] || 0;
        });
        
        // 标签
        if (effects.tags) {
            effects.tags.forEach(tag => {
                this.addTag(tag.name, tag.strength || 1);
                rewards.push({
                    type: 'tag',
                    name: tag.name,
                    strength: tag.strength || 1
                });
            });
        }
        
        // 属性
        attributes.forEach(attr => {
            if (effects[attr] !== undefined && effects[attr] !== 0) {
                this.updateAttribute(attr, effects[attr]);
                const change = (this.state[attr] || 0) - oldValues[attr];
                
                if (change !== 0) {
                    rewards.push({
                        type: 'attribute',
                        name: attributeNames[attr],
                        value: change
                    });
                }
            }
        });
        
        // 返回奖励信息，用于显示提示
        return rewards;
    }
    
    // 添加标签
    addTag(tagName, strength = 1) {
        const existingTag = this.state.tags.find(t => t.name === tagName);
        if (existingTag) {
            existingTag.strength = Math.min(existingTag.strength + strength, 10);
        } else {
            this.state.tags.push({ name: tagName, strength: Math.min(strength, 10) });
        }
    }
    
    // 更新属性
    updateAttribute(attr, value) {
        let limits = {};
        
        // 凡人阶段使用凡人阶段的属性上限
        if (this.state.isMortal) {
            limits = {
                spirit: 120,
                body: 80,
                magic: 80
            };
        } else {
            const realmData = getRealmData(this.state.realm);
            limits = realmData.attributeLimits || {};
        }
        
        this.state[attr] += value;
        
        // 检查上限
        if (limits[attr] && this.state[attr] > limits[attr]) {
            this.state[attr] = limits[attr];
        }
        
        // 确保不为负
        if (this.state[attr] < 0) {
            this.state[attr] = 0;
        }
    }
    
    // 隐藏事件覆盖层
    hideEventOverlay() {
        const overlay = document.getElementById('eventOverlay');
        if (overlay) {
            overlay.style.display = 'none';
            this.resumeGame();
            console.log('Event overlay hidden');
        } else {
            console.warn('Event overlay element not found');
        }
    }
    
    // 暂停游戏
    pauseGame() {
        this.isPaused = true;
    }
    
    // 恢复游戏
    resumeGame() {
        this.isPaused = false;
    }
    
    // 更新世界阶段
    updateWorldStage(timeDiff) {
        // 灵气缓慢提升
        this.state.worldStage.spiritLevel += 0.00001 * timeDiff;
        if (this.state.worldStage.spiritLevel > 1.5) {
            this.state.worldStage.spiritLevel = 1.5;
        }
    }
    
    // 检查成就（立即检查，用于关键事件）
    checkAchievementsImmediate() {
        if (!ACHIEVEMENTS_DATA) return;
        
        ACHIEVEMENTS_DATA.forEach(achievement => {
            if (this.state.achievements && this.state.achievements.includes(achievement.id)) {
                return;
            }
            
            if (checkAchievementCondition(achievement, this.state)) {
                this.unlockAchievement(achievement);
            }
        });
    }
    
    // 手动点击增长修为
    clickCultivation() {
        // 凡人阶段不能点击增长修为
        if (this.state.isMortal) {
            return;
        }
        
        const realmData = getRealmData(this.state.realm);
        
        // 基础修为值（根据境界）
        let baseGain = 10; // 基础10点
        if (realmData.cultivationMax <= 1000) {
            baseGain = 5; // 炼气期前期
        } else if (realmData.cultivationMax <= 10000) {
            baseGain = 10; // 炼气期后期
        } else if (realmData.cultivationMax <= 100000) {
            baseGain = 20; // 筑基期
        } else if (realmData.cultivationMax <= 1000000) {
            baseGain = 50; // 金丹期
        } else {
            baseGain = 100; // 元婴期及以上
        }
        
        // 灵气修正（灵气越高，点击获得越多）
        const spiritModifier = 1 + (this.state.spirit / realmData.attributeLimits.spirit) * 0.5;
        
        // 体魄修正（体魄越高，点击获得越多）
        const bodyModifier = 1 + (this.state.body / realmData.attributeLimits.body) * 0.3;
        
        // 法术修正（法术越高，点击获得越多）
        const magicModifier = 1 + (this.state.magic / realmData.attributeLimits.magic) * 0.3;
        
        // 计算最终获得值
        const gain = Math.floor(baseGain * spiritModifier * bodyModifier * magicModifier);
        
        // 增加修为
        this.state.cultivation += gain;
        
        // 检查是否达到上限
        if (this.state.cultivation >= realmData.cultivationMax) {
            this.state.cultivation = realmData.cultivationMax;
            this.showBreakthroughButton();
        } else {
            this.hideBreakthroughButton();
        }
        
        // 记录点击次数（用于成就系统）
        if (!this.state.clickCultivationCount) {
            this.state.clickCultivationCount = 0;
        }
        this.state.clickCultivationCount++;
        
        // 检查点击类成就
        this.checkAchievementsImmediate();
        
        // 更新UI
        this.updateUI();
        
        // 显示获得提示（可选，短暂显示）
        this.showClickGainTip(gain);
        
        // 保存状态
        this.saveGameState();
    }
    
    // 显示点击获得提示
    showClickGainTip(gain) {
        const tip = document.getElementById('clickCultivationTip');
        if (tip) {
            const originalText = tip.textContent;
            tip.textContent = `+${gain} 修为`;
            tip.style.color = '#6a8b6a';
            tip.style.fontWeight = 'bold';
            
            setTimeout(() => {
                tip.textContent = originalText;
                tip.style.color = '';
                tip.style.fontWeight = '';
            }, 1000);
        }
    }
    
    // 显示奖励提示
    showRewardNotifications(rewards) {
        const container = document.getElementById('rewardNotifications');
        if (!container) return;
        
        rewards.forEach((reward, index) => {
            setTimeout(() => {
                const notification = document.createElement('div');
                notification.className = 'reward-notification';
                
                let text = '';
                let icon = '';
                
                if (reward.type === 'tag') {
                    icon = '🏷️';
                    text = `获得标签: ${reward.name}`;
                    if (reward.strength > 1) {
                        text += ` (强度+${reward.strength})`;
                    }
                } else if (reward.type === 'attribute') {
                    const sign = reward.value > 0 ? '+' : '';
                    icon = reward.value > 0 ? '⬆️' : '⬇️';
                    text = `${reward.name}: ${sign}${reward.value}`;
                }
                
                notification.innerHTML = `<span class="reward-icon">${icon}</span><span class="reward-text">${text}</span>`;
                
                container.appendChild(notification);
                
                // 触发动画
                setTimeout(() => {
                    notification.classList.add('show');
                }, 10);
                
                // 自动移除
                setTimeout(() => {
                    notification.classList.add('hide');
                    setTimeout(() => {
                        if (notification.parentNode) {
                            notification.parentNode.removeChild(notification);
                        }
                    }, 300);
                }, 2000);
            }, index * 100); // 每个提示间隔100ms
        });
    }
    
    // 显示突破按钮
    showBreakthroughButton() {
        const btn = document.getElementById('breakthroughBtn');
        if (btn) {
            btn.style.display = 'block';
        }
    }
    
    // 隐藏突破按钮
    hideBreakthroughButton() {
        const btn = document.getElementById('breakthroughBtn');
        if (btn) {
            btn.style.display = 'none';
        }
    }
    
    // 尝试突破
    attemptBreakthrough() {
        const realmData = getRealmData(this.state.realm);
        const nextRealm = getNextRealm(this.state.realm);
        
        if (!nextRealm) {
            alert('你已达到最高境界！');
            return;
        }
        
        // 计算成功率
        let successRate = 0.9; // 基础90%
        
        // 体魄修正
        const bodyModifier = this.state.body / realmData.attributeLimits.body;
        successRate += bodyModifier * 0.1;
        
        // 负面标签修正
        const innerDemon = this.state.tags.find(t => t.name === '心魔滋生');
        if (innerDemon) {
            successRate -= innerDemon.strength * 0.05;
        }
        
        successRate = Math.min(successRate, 1.0);
        successRate = Math.max(successRate, 0.1);
        
        const success = Math.random() < successRate;
        
        if (success) {
            // 突破成功
            this.state.realm = nextRealm.id;
            this.state.cultivation = 0;
            
            // 清除部分负面标签
            this.state.tags = this.state.tags.filter(t => {
                const tagData = TAGS_DATA.find(td => td.name === t.name);
                return !tagData || tagData.type !== 'negative' || Math.random() > 0.3;
            });
            
            // 检查境界类成就
            this.checkAchievementsImmediate();
            
            alert(`突破成功！你已进入${nextRealm.name}！`);
            this.hideBreakthroughButton();
        } else {
            alert('突破失败，继续努力修炼吧！');
        }
        
        this.updateUI();
        this.saveGameState();
    }
    
    // 更新UI
    updateUI() {
        // 凡人阶段特殊处理
        if (this.state.isMortal) {
            // 显示凡人阶段面板，隐藏修仙阶段面板
            const mortalSection = document.getElementById('mortalSection');
            const realmSection = document.querySelector('.realm-section');
            const immortalActionsSection = document.getElementById('immortalActionsSection');
            if (mortalSection) mortalSection.style.display = 'block';
            if (realmSection) realmSection.style.display = 'none';
            if (immortalActionsSection) immortalActionsSection.style.display = 'none';
            
            // 更新凡人阶段进度显示
            this.updateMortalProgress();
            
            // 更新操作按钮显示
            this.updateMortalActionButtons();
            
            // 更新属性面板
            document.getElementById('attrCultivation').textContent = '0';
            document.getElementById('attrRealm').textContent = '凡人';
            document.getElementById('attrMainStory').textContent = `${this.state.mainStoryProgress}/20`;
            document.getElementById('attrSpirit').textContent = `${Math.floor(this.state.spirit)}/120`;
            document.getElementById('attrBody').textContent = `${Math.floor(this.state.body)}/80`;
            document.getElementById('attrMagic').textContent = `${Math.floor(this.state.magic)}/80`;
            document.getElementById('attrLuck').textContent = Math.floor(this.state.luck);
            document.getElementById('attrFavor').textContent = Math.floor(this.state.favor);
            document.getElementById('attrReputation').textContent = Math.floor(this.state.reputation);
            document.getElementById('attrSpiritStone').textContent = Math.floor(this.state.spiritStone);
            
            // 更新境界信息
            document.getElementById('currentRealm').textContent = '凡人';
            document.getElementById('realmDesc').textContent = '尚未踏入仙途';
            
            // 隐藏修为进度条或显示特殊提示
            const cultivationBarContainer = document.querySelector('.cultivation-bar-container');
            if (cultivationBarContainer) {
                cultivationBarContainer.style.display = 'none';
            }
            const cultivationSpeed = document.querySelector('.cultivation-speed');
            if (cultivationSpeed) {
                cultivationSpeed.style.display = 'none';
            }
            
            // 更新修行取向（凡人阶段未选择）
            document.getElementById('currentOrientation').textContent = '未选择';
            
            // 更新标签
            this.updateTagsDisplay();
            
            // 更新凡人阶段事件列表
            this.updateMortalEventsList();
            
            // 更新历史
            this.updateHistoryDisplay();
            
            return;
        }
        
        // 修仙阶段：隐藏凡人阶段面板，显示修仙阶段面板
        const mortalSection = document.getElementById('mortalSection');
        const realmSection = document.querySelector('.realm-section');
        const immortalActionsSection = document.getElementById('immortalActionsSection');
        if (mortalSection) mortalSection.style.display = 'none';
        if (realmSection) realmSection.style.display = 'block';
        if (immortalActionsSection) immortalActionsSection.style.display = 'block';
        
        // 修仙阶段的正常UI更新
        const realmData = getRealmData(this.state.realm);
        
        // 显示修为进度条
        const cultivationBarContainer = document.querySelector('.cultivation-bar-container');
        if (cultivationBarContainer) {
            cultivationBarContainer.style.display = 'block';
        }
        const cultivationSpeed = document.querySelector('.cultivation-speed');
        if (cultivationSpeed) {
            cultivationSpeed.style.display = 'block';
        }
        
        // 更新属性面板
        document.getElementById('attrCultivation').textContent = Math.floor(this.state.cultivation).toLocaleString();
        document.getElementById('attrRealm').textContent = realmData.name;
        document.getElementById('attrMainStory').textContent = `${this.state.mainStoryProgress}/20`;
        document.getElementById('attrSpirit').textContent = `${Math.floor(this.state.spirit)}/${realmData.attributeLimits.spirit || '∞'}`;
        document.getElementById('attrBody').textContent = `${Math.floor(this.state.body)}/${realmData.attributeLimits.body || '∞'}`;
        document.getElementById('attrMagic').textContent = `${Math.floor(this.state.magic)}/${realmData.attributeLimits.magic || '∞'}`;
        document.getElementById('attrLuck').textContent = Math.floor(this.state.luck);
        document.getElementById('attrFavor').textContent = Math.floor(this.state.favor);
        document.getElementById('attrReputation').textContent = Math.floor(this.state.reputation);
        document.getElementById('attrSpiritStone').textContent = Math.floor(this.state.spiritStone);
        
        // 更新境界信息
        document.getElementById('currentRealm').textContent = realmData.name;
        document.getElementById('realmDesc').textContent = realmData.desc;
        
        // 更新修为进度
        const percent = (this.state.cultivation / realmData.cultivationMax) * 100;
        document.getElementById('cultivationValue').textContent = Math.floor(this.state.cultivation).toLocaleString();
        document.getElementById('cultivationMax').textContent = realmData.cultivationMax.toLocaleString();
        document.getElementById('cultivationFill').style.width = `${percent}%`;
        document.getElementById('cultivationPercent').textContent = `${percent.toFixed(1)}%`;
        
        // 更新修为速度
        const baseSpeed = 1.0;
        const spiritModifier = 0.8 + (this.state.spirit / realmData.attributeLimits.spirit) * 0.7;
        const orientationModifier = this.state.orientation === 'steady' ? 1.0 : 0.9;
        const worldModifier = this.state.worldStage.spiritLevel;
        const speed = baseSpeed * spiritModifier * orientationModifier * worldModifier;
        document.getElementById('cultivationSpeed').textContent = speed.toFixed(2);
        
        // 更新修行取向
        const orientationMap = {
            'steady': '🛡️ 稳健修炼',
            'magic': '🔮 偏法术',
            'body': '💪 偏体魄'
        };
        document.getElementById('currentOrientation').textContent = 
            this.state.orientation ? orientationMap[this.state.orientation] : '未选择';
        
        // 更新手动点击按钮显示（凡人阶段隐藏）
        const clickBtn = document.getElementById('clickCultivationBtn');
        if (clickBtn) {
            clickBtn.style.display = this.state.isMortal ? 'none' : 'flex';
        }
        
        // 更新标签
        this.updateTagsDisplay();
        
        // 更新历史
        this.updateHistoryDisplay();
        
        // 更新成就显示
        this.updateAchievementsDisplay();
    }
    
    // 更新成就显示
    updateAchievementsDisplay() {
        const container = document.getElementById('achievementsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (!ACHIEVEMENTS_DATA || ACHIEVEMENTS_DATA.length === 0) {
            container.innerHTML = '<p class="no-achievements">暂无成就数据</p>';
            return;
        }
        
        const achieved = this.state.achievements || [];
        const total = ACHIEVEMENTS_DATA.length;
        const achievedCount = achieved.length;
        
        // 更新统计
        const countEl = document.getElementById('achievementsCount');
        const totalEl = document.getElementById('achievementsTotal');
        const percentEl = document.getElementById('achievementsPercent');
        if (countEl) countEl.textContent = achievedCount;
        if (totalEl) totalEl.textContent = total;
        if (percentEl) percentEl.textContent = total > 0 ? `${((achievedCount / total) * 100).toFixed(1)}%` : '0%';
        
        // 显示成就列表
        ACHIEVEMENTS_DATA.forEach(achievement => {
            const isUnlocked = achieved.includes(achievement.id);
            const achievementEl = document.createElement('div');
            achievementEl.className = `achievement-item ${isUnlocked ? 'unlocked' : 'locked'}`;
            
            const time = isUnlocked && this.state.achievementTime && this.state.achievementTime[achievement.id] ?
                new Date(this.state.achievementTime[achievement.id]).toLocaleString('zh-CN') : '';
            
            achievementEl.innerHTML = `
                <div class="achievement-name">${isUnlocked ? '✅' : '🔒'} ${achievement.name}</div>
                <div class="achievement-description">${achievement.description}</div>
                ${isUnlocked && time ? `<div class="achievement-time">获得时间: ${time}</div>` : ''}
            `;
            
            container.appendChild(achievementEl);
        });
    }
    
    // 更新标签显示
    updateTagsDisplay() {
        const container = document.getElementById('tagsContainer');
        container.innerHTML = '';
        
        if (this.state.tags.length === 0) {
            container.innerHTML = '<p class="no-tags">暂无标签</p>';
            // 确保容器默认显示
            container.style.display = 'block';
            return;
        }
        
        // 分离正面和负面标签
        const positiveTags = [];
        const negativeTags = [];
        
        this.state.tags.forEach(tag => {
            const tagData = TAGS_DATA.find(t => t.name === tag.name);
            const isNegative = tagData && tagData.type === 'negative';
            if (isNegative) {
                negativeTags.push(tag);
            } else {
                positiveTags.push(tag);
            }
        });
        
        // 默认显示数量：正面标签优先，最多显示5个（正面+负面）
        const defaultShowCount = 5;
        const allTags = [...positiveTags, ...negativeTags];
        const shouldShowAll = allTags.length <= defaultShowCount;
        
        // 创建标签元素
        allTags.forEach((tag, index) => {
            const tagData = TAGS_DATA.find(t => t.name === tag.name);
            const isNegative = tagData && tagData.type === 'negative';
            
            const tagEl = document.createElement('div');
            tagEl.className = `tag-item ${isNegative ? 'negative' : ''}`;
            
            // 默认隐藏超出数量的标签
            if (!shouldShowAll && index >= defaultShowCount) {
                tagEl.style.display = 'none';
                tagEl.classList.add('tag-hidden');
            }
            
            const stars = '⭐'.repeat(tag.strength) + '☆'.repeat(10 - tag.strength);
            tagEl.innerHTML = `
                <span class="tag-name">${tag.name}</span>
                <span class="tag-stars">${stars}</span>
                <span class="tag-strength">(${tag.strength}/10)</span>
            `;
            
            container.appendChild(tagEl);
        });
        
        // 如果标签数量超过默认显示数量，添加展开/收起按钮
        if (!shouldShowAll) {
            const toggleBtn = document.getElementById('toggleTags');
            if (toggleBtn) {
                toggleBtn.textContent = '展开';
                toggleBtn.style.display = 'block';
            }
        } else {
            const toggleBtn = document.getElementById('toggleTags');
            if (toggleBtn) {
                toggleBtn.style.display = 'none';
            }
        }
        
        // 确保容器默认显示
        container.style.display = 'block';
    }
    
    // 检查是否是主要阶段事件
    checkIfMainStageEvent(event) {
        // 主要阶段事件的ID格式：mortal_001, mortal_002, mortal_003a/b/c/d, mortal_004
        if (event.id) {
            // 阶段1-2-4的主要事件
            if (event.id === 'mortal_001' || event.id === 'mortal_002' || event.id === 'mortal_004') {
                return true;
            }
            // 阶段3的主要事件（有分支）
            if (event.id.startsWith('mortal_003')) {
                return true;
            }
        }
        return false;
    }
    
    // 添加到凡人阶段事件列表
    addToMortalEventsList(event, choice) {
        if (!this.state.mortalEventsList) {
            this.state.mortalEventsList = [];
        }
        
        // 只保留最近10条记录
        if (this.state.mortalEventsList.length >= 10) {
            this.state.mortalEventsList.shift();
        }
        
        this.state.mortalEventsList.push({
            id: event.id,
            text: event.text,
            choice: choice.text,
            time: new Date().toLocaleString('zh-CN')
        });
        
        // 更新UI显示
        this.updateMortalEventsList();
    }
    
    // 更新凡人阶段事件列表显示
    updateMortalEventsList() {
        const container = document.getElementById('mortalEventsContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (!this.state.mortalEventsList || this.state.mortalEventsList.length === 0) {
            container.innerHTML = '<p class="no-events">等待事件触发...</p>';
            return;
        }
        
        // 显示最近的事件（倒序）
        this.state.mortalEventsList.slice().reverse().forEach(item => {
            const eventEl = document.createElement('div');
            eventEl.className = 'mortal-event-item';
            eventEl.innerHTML = `
                <div class="mortal-event-text">${item.text}</div>
                <div class="mortal-event-choice">选择: ${item.choice}</div>
                <div class="mortal-event-time">${item.time}</div>
            `;
            container.appendChild(eventEl);
        });
    }
    
    // 更新凡人阶段进度显示
    updateMortalProgress() {
        const stage = this.state.mortalStage || 1;
        
        // 更新所有阶段的进度条UI
        for (let i = 1; i <= 4; i++) {
            if (i < stage) {
                // 已完成阶段，显示100%
                this.updateMortalStageProgressUI(i, 100);
            } else if (i === stage) {
                // 当前阶段，显示实际进度
                this.updateMortalStageProgressUI(i);
            } else {
                // 未开始阶段，显示0%
                this.updateMortalStageProgressUI(i, 0);
            }
        }
        
        // 更新阶段状态显示
        const steps = document.querySelectorAll('.mortal-step');
        steps.forEach((step, index) => {
            const stepStage = index + 1;
            const stepStatus = step.querySelector('.mortal-step-status');
            
            if (stepStage < stage) {
                // 已完成阶段
                step.classList.add('completed');
                step.classList.remove('active');
                if (stepStatus) stepStatus.textContent = '已完成';
            } else if (stepStage === stage) {
                // 当前阶段
                step.classList.add('active');
                step.classList.remove('completed');
                if (stepStatus) stepStatus.textContent = '进行中';
            } else {
                // 未开始阶段
                step.classList.remove('active', 'completed');
                if (stepStatus) stepStatus.textContent = '待开始';
            }
        });
        
        // 更新提示文字
        const tipEl = document.getElementById('mortalStageTip');
        if (tipEl) {
            if (stage >= 5) {
                tipEl.textContent = '所有阶段已完成，即将踏入修仙';
            } else {
                tipEl.textContent = `完成阶段${stage}的事件以继续，或通过日常活动和探索加快进度`;
            }
        }
        
        // 更新阶段描述
        const stageDescEl = document.getElementById('mortalStageDesc');
        if (stageDescEl) {
            const stageNames = {
                1: '阶段1：出身背景',
                2: '阶段2：成长方向',
                3: '阶段3：深入学习',
                4: '阶段4：获得机缘',
                5: '所有阶段已完成'
            };
            
            const stageDescs = {
                1: '选择你的出身背景，这将影响你未来的道路',
                2: '选择你的成长方向，决定你的人生轨迹',
                3: '深入学习你选择的道路，不断提升自己',
                4: '获得踏入修仙之路的机缘，开启全新旅程',
                5: '所有阶段已完成，即将踏入修仙'
            };
            
            stageDescEl.textContent = stageDescs[stage] || stageNames[stage] || '初始凡人阶段';
        }
    }
    
    // 更新历史显示
    updateHistoryDisplay() {
        const container = document.getElementById('historyContainer');
        container.innerHTML = '';
        
        if (this.state.history.length === 0) {
            container.innerHTML = '<p class="no-history">暂无历史记录</p>';
            return;
        }
        
        this.state.history.slice().reverse().forEach(item => {
            const historyEl = document.createElement('div');
            historyEl.className = 'history-item';
            
            let effectsHtml = '';
            if (item.effects) {
                if (item.effects.tags) {
                    item.effects.tags.forEach(tag => {
                        effectsHtml += `<div class="effect-item effect-positive">+ 标签: ${tag.name} (${tag.strength})</div>`;
                    });
                }
                const attrs = ['cultivation', 'spirit', 'body', 'magic', 'luck', 'favor', 'reputation', 'spiritStone'];
                attrs.forEach(attr => {
                    if (item.effects[attr] !== undefined && item.effects[attr] !== 0) {
                        const sign = item.effects[attr] > 0 ? '+' : '';
                        effectsHtml += `<div class="effect-item effect-positive">${sign}${item.effects[attr]} ${attr}</div>`;
                    }
                });
            }
            
            historyEl.innerHTML = `
                <div class="history-title">${item.title}</div>
                <div class="history-time">${item.time}</div>
                <div class="history-choice">选择: ${item.choice}</div>
                ${effectsHtml ? `<div class="history-effects">${effectsHtml}</div>` : ''}
            `;
            
            container.appendChild(historyEl);
        });
    }
    
    // 添加到历史
    addToHistory(item) {
        if (!this.state.history) {
            this.state.history = [];
        }
        this.state.history.push(item);
    }
    
    // 设置事件监听
    setupEventListeners() {
        // 开始游戏按钮
        document.getElementById('startGameBtn').onclick = () => {
            this.startGame();
        };
        
        // 页签切换（支持点击图标或文字）
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.onclick = (e) => {
                // 如果点击的是图标或文字，获取父元素的data-tab
                const tabBtn = e.target.closest('.tab-btn');
                const tab = tabBtn ? tabBtn.dataset.tab : e.target.dataset.tab;
                if (tab) {
                    this.switchTab(tab);
                }
            };
        });
        
        // 标签展开/收起
        document.getElementById('toggleTags').onclick = () => {
            const container = document.getElementById('tagsContainer');
            const btn = document.getElementById('toggleTags');
            const hiddenTags = container.querySelectorAll('.tag-hidden');
            
            if (hiddenTags.length > 0) {
                // 有隐藏的标签，展开它们
                hiddenTags.forEach(tag => {
                    tag.style.display = 'flex';
                });
                btn.textContent = '收起';
            } else {
                // 所有标签都显示了，收起超出默认数量的
                const allTags = container.querySelectorAll('.tag-item');
                const defaultShowCount = 5;
                allTags.forEach((tag, index) => {
                    if (index >= defaultShowCount) {
                        tag.style.display = 'none';
                        tag.classList.add('tag-hidden');
                    }
                });
                btn.textContent = '展开';
            }
        };
        
        // 手动点击增长修为按钮
        document.getElementById('clickCultivationBtn').onclick = () => {
            this.clickCultivation();
        };
        
        // 突破按钮
        document.getElementById('breakthroughBtn').onclick = () => {
            this.attemptBreakthrough();
        };
        
        // 凡人阶段日常活动按钮
        document.querySelectorAll('.mortal-action-btn').forEach(btn => {
            btn.onclick = () => {
                const action = btn.getAttribute('data-action');
                this.performMortalAction(action);
            };
        });
        
        // 凡人阶段探索按钮
        document.getElementById('mortalExploreBtn').onclick = () => {
            this.performMortalExplore();
        };
        
        // 修仙阶段主动操作按钮
        document.getElementById('buildBtn').onclick = () => {
            this.performImmortalAction('build');
        };
        document.getElementById('plantBtn').onclick = () => {
            this.performImmortalAction('plant');
        };
        document.getElementById('huntBtn').onclick = () => {
            this.performImmortalAction('hunt');
        };
        
        // 导出存档
        document.getElementById('exportBtn').onclick = () => {
            this.exportSave();
        };
        
        // 导入存档
        document.getElementById('importBtn').onclick = () => {
            document.getElementById('importFile').click();
        };
        
        document.getElementById('importFile').onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        this.importSave(data);
                    } catch (err) {
                        alert('导入失败：文件格式错误');
                    }
                };
                reader.readAsText(file);
            }
        };
        
        // 重置游戏
        document.getElementById('resetBtn').onclick = () => {
            if (confirm('确定要重置游戏吗？所有进度将丢失！')) {
                this.resetGame();
            }
        };
        
        // 移动端交互功能
        this.setupMobileInteractions();
    }
    
    // 设置移动端交互
    setupMobileInteractions() {
        // 延迟执行，确保DOM完全加载
        setTimeout(() => {
            // 属性面板折叠/展开
            const toggleAttributesBtn = document.getElementById('toggleAttributesBtn');
            const attributesPanel = document.getElementById('attributesPanel');
            if (toggleAttributesBtn && attributesPanel) {
                toggleAttributesBtn.onclick = () => {
                    attributesPanel.classList.toggle('collapsed');
                };
            }
            
            // 页签导航滚动指示器
            const tabsNavContainer = document.querySelector('.tabs-nav-container');
            const scrollIndicatorLeft = document.getElementById('scrollIndicatorLeft');
            const scrollIndicatorRight = document.getElementById('scrollIndicatorRight');
            
            if (tabsNavContainer && scrollIndicatorLeft && scrollIndicatorRight) {
                const updateScrollIndicators = () => {
                    const { scrollLeft, scrollWidth, clientWidth } = tabsNavContainer;
                    scrollIndicatorLeft.style.opacity = scrollLeft > 10 ? '1' : '0';
                    scrollIndicatorRight.style.opacity = scrollLeft < scrollWidth - clientWidth - 10 ? '1' : '0';
                };
                
                tabsNavContainer.addEventListener('scroll', updateScrollIndicators);
                window.addEventListener('resize', updateScrollIndicators);
                updateScrollIndicators(); // 初始检查
            }
            
            // 移动端汉堡菜单（可选功能）
            const mobileMenuBtn = document.getElementById('mobileMenuBtn');
            const tabsNav = document.querySelector('.tabs-nav');
            if (mobileMenuBtn && tabsNav) {
                mobileMenuBtn.onclick = () => {
                    tabsNav.classList.toggle('menu-open');
                };
                
                // 点击页签后关闭菜单
                document.querySelectorAll('.tab-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (window.innerWidth <= 768) {
                            tabsNav.classList.remove('menu-open');
                        }
                    });
                });
            }
            
            // 内容区域滚动指示器
            const contentArea = document.querySelector('.content-area');
            if (contentArea) {
                const updateContentScrollIndicators = () => {
                    const { scrollTop, scrollHeight, clientHeight } = contentArea;
                    if (scrollTop < 10) {
                        contentArea.classList.add('scroll-top');
                    } else {
                        contentArea.classList.remove('scroll-top');
                    }
                    
                    if (scrollTop > scrollHeight - clientHeight - 10) {
                        contentArea.classList.add('scroll-bottom');
                    } else {
                        contentArea.classList.remove('scroll-bottom');
                    }
                };
                
                contentArea.addEventListener('scroll', updateContentScrollIndicators);
                window.addEventListener('resize', updateContentScrollIndicators);
                updateContentScrollIndicators(); // 初始检查
            }
            
            // 触摸优化：增加点击区域
            if ('ontouchstart' in window) {
                document.querySelectorAll('button, .tab-btn, .attribute-item').forEach(el => {
                    el.style.minHeight = '44px';
                    el.style.touchAction = 'manipulation';
                });
            }
        }, 100);
    }
    
    // 切换页签
    switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}Tab`).classList.add('active');
        
        // 如果切换到成就页签，立即检查成就
        if (tab === 'achievements') {
            this.checkAchievementsImmediate();
        }
        
        this.updateUI();
    }
    
    // 导出存档
    exportSave() {
        const dataStr = JSON.stringify(this.state, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `immortal_save_${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }
    
    // 导入存档
    importSave(data) {
        // 停止旧的游戏循环
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // 导入数据
        this.state = data;
        this.state.lastUpdateTime = Date.now();
        
        // 更新UI
        this.updateUI();
        
        // 保存状态
        this.saveGameState();
        
        // 根据游戏状态重新启动游戏循环
        if (this.state.orientation) {
            // 如果已有修行取向，启动游戏循环
            setTimeout(() => {
                this.startGameLoop();
            }, 300);
        } else if (this.state.isMortal && this.state.mortalStage < 5) {
            // 如果是凡人阶段，启动游戏循环
            setTimeout(() => {
                this.startGameLoop();
            }, 300);
        }
        
        alert('导入成功！');
    }
    
    // 重置游戏
    resetGame() {
        // 停止游戏循环
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // 清除localStorage
        localStorage.removeItem('immortalGameState');
        
        // 重置状态
        this.state = this.getInitialState();
        this.eventQueue = [];
        this.isPaused = false;
        this.lastStoryCheck = 0;
        this.lastAchievementCheck = 0;
        
        // 显示启动界面
        this.showStartScreen();
    }
    
    // 防抖保存
    debounceSave() {
        if (this.saveTimer) {
            clearTimeout(this.saveTimer);
        }
        this.saveTimer = setTimeout(() => {
            this.saveGameState();
        }, 500);
    }
    
    // 保存游戏状态
    saveGameState() {
        try {
            localStorage.setItem('immortalGameState', JSON.stringify(this.state));
        } catch (e) {
            console.error('保存失败:', e);
        }
    }
}

// 启动游戏
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});
