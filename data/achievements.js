// 成就配置数据

const ACHIEVEMENTS_DATA = [
    // 进度类成就
    {
        id: 'achieve_001',
        name: '初窥门径',
        description: '达到炼气期一层',
        type: 'progress',
        category: 'realm',
        hidden: false,
        condition: {
            type: 'realm',
            value: 'qi_refining_1'
        },
        reward: {
            type: 'tag',
            value: '成就·初窥门径'
        }
    },
    {
        id: 'achieve_002',
        name: '筑基有成',
        description: '达到筑基期一层',
        type: 'progress',
        category: 'realm',
        hidden: false,
        condition: {
            type: 'realm',
            value: 'foundation_1'
        },
        reward: {
            type: 'tag',
            value: '成就·筑基有成'
        }
    },
    {
        id: 'achieve_003',
        name: '金丹大道',
        description: '达到金丹期一层',
        type: 'progress',
        category: 'realm',
        hidden: false,
        condition: {
            type: 'realm',
            value: 'golden_core_1'
        },
        reward: {
            type: 'tag',
            value: '成就·金丹大道'
        }
    },
    {
        id: 'achieve_004',
        name: '元婴老祖',
        description: '达到元婴期一层',
        type: 'progress',
        category: 'realm',
        hidden: false,
        condition: {
            type: 'realm',
            value: 'infant_soul_1'
        },
        reward: {
            type: 'tag',
            value: '成就·元婴老祖'
        }
    },
    {
        id: 'achieve_005',
        name: '化神尊者',
        description: '达到化神期一层',
        type: 'progress',
        category: 'realm',
        hidden: false,
        condition: {
            type: 'realm',
            value: 'deity_transformation_1'
        },
        reward: {
            type: 'tag',
            value: '成就·化神尊者'
        }
    },
    
    // 剧情类成就
    {
        id: 'achieve_101',
        name: '初入仙途',
        description: '完成"初入仙途"主线剧情',
        type: 'story',
        category: 'main',
        hidden: false,
        condition: {
            type: 'story_completed',
            value: 'main_001'
        },
        reward: {
            type: 'tag',
            value: '成就·初入仙途'
        }
    },
    {
        id: 'achieve_102',
        name: '剧情探索者',
        description: '完成10个剧情节点',
        type: 'story',
        category: 'progress',
        hidden: false,
        condition: {
            type: 'story_count',
            value: 10
        },
        reward: {
            type: 'tag',
            value: '成就·剧情探索者'
        }
    },
    
    // 标签类成就
    {
        id: 'achieve_201',
        name: '稳健修士',
        description: '获得标签[稳健]且强度>=5',
        type: 'tag',
        category: 'tag',
        hidden: false,
        condition: {
            type: 'tag_strength',
            tag: '稳健倾向',
            minStrength: 5
        },
        reward: {
            type: 'tag',
            value: '成就·稳健修士'
        }
    },
    
    // 探索类成就
    {
        id: 'achieve_301',
        name: '见多识广',
        description: '触发50个不同的事件',
        type: 'explore',
        category: 'event',
        hidden: false,
        condition: {
            type: 'event_count',
            value: 50
        },
        reward: {
            type: 'tag',
            value: '成就·见多识广'
        }
    },
    
    // 点击类成就
    {
        id: 'achieve_401',
        name: '勤修不辍',
        description: '手动点击修炼100次',
        type: 'progress',
        category: 'click',
        hidden: false,
        condition: {
            type: 'click_count',
            value: 100
        },
        reward: {
            type: 'tag',
            value: '成就·勤修不辍'
        }
    },
    {
        id: 'achieve_402',
        name: '修炼狂人',
        description: '手动点击修炼1000次',
        type: 'progress',
        category: 'click',
        hidden: false,
        condition: {
            type: 'click_count',
            value: 1000
        },
        reward: {
            type: 'tag',
            value: '成就·修炼狂人'
        }
    }
];

// 获取成就数据
function getAchievement(achievementId) {
    return ACHIEVEMENTS_DATA.find(a => a.id === achievementId);
}

// 获取所有成就
function getAllAchievements() {
    return ACHIEVEMENTS_DATA;
}

// 检查成就条件
function checkAchievementCondition(achievement, playerState) {
    const condition = achievement.condition;
    
    if (condition.type === 'realm') {
        return playerState.realm === condition.value;
    }
    
    if (condition.type === 'story_completed') {
        // 检查历史记录中是否有该剧情
        if (playerState.history) {
            return playerState.history.some(h => 
                (h.type === 'main' || h.type === 'side') && 
                h.title && h.title.includes(condition.value.replace('main_', ''))
            );
        }
        return false;
    }
    
    if (condition.type === 'story_count') {
        const storyCount = playerState.history ? 
            playerState.history.filter(h => h.type === 'main' || h.type === 'side').length : 0;
        return storyCount >= condition.value;
    }
    
    if (condition.type === 'tag_strength') {
        const tag = playerState.tags.find(t => t.name === condition.tag);
        return tag && tag.strength >= condition.minStrength;
    }
    
    if (condition.type === 'event_count') {
        const eventCount = playerState.history ? playerState.history.length : 0;
        return eventCount >= condition.value;
    }
    
    if (condition.type === 'click_count') {
        return (playerState.clickCultivationCount || 0) >= condition.value;
    }
    
    return false;
}
