// 普通事件模板数据
const EVENTS_DATA = [
    {
        id: 'event_001',
        text: '你路过一处破败道观，感受到其中有一丝微弱的灵力波动。',
        choices: [
            { text: '略作探查', effects: { tags: [{ name: '道观位置', strength: 1 }], spirit: 5 } },
            { text: '不做停留', effects: {} }
        ]
    },
    {
        id: 'event_002',
        text: '你听到远处传来打斗声，似乎有修士在争斗。',
        choices: [
            { text: '前往查看', effects: { tags: [{ name: '好奇心', strength: 1 }], luck: 2 } },
            { text: '绕道而行', effects: { tags: [{ name: '谨慎', strength: 1 }] } }
        ]
    },
    {
        id: 'event_003',
        text: '你发现一株灵草，散发着淡淡的灵气。',
        choices: [
            { text: '采集灵草', effects: { spirit: 10, tags: [{ name: '采集经验', strength: 1 }] } },
            { text: '观察后离开', effects: { tags: [{ name: '观察力', strength: 1 }] } }
        ]
    },
    {
        id: 'event_004',
        text: '你遇到一位同门师兄，他正在修炼。',
        choices: [
            { text: '上前交流', effects: { favor: 5, tags: [{ name: '社交', strength: 1 }] } },
            { text: '默默离开', effects: {} }
        ]
    },
    {
        id: 'event_005',
        text: '天气突然变化，你感受到灵气波动异常。',
        choices: [
            { text: '趁机修炼', effects: { cultivation: 50, spirit: 3 } },
            { text: '寻找原因', effects: { tags: [{ name: '探索精神', strength: 1 }], luck: 1 } }
        ]
    },
    {
        id: 'event_006',
        text: '在修炼中，你突然有所感悟，对修仙之道有了新的理解。',
        choices: [
            { text: '深入思考', effects: { cultivation: 100, tags: [{ name: '悟性', strength: 1 }] } },
            { text: '继续修炼', effects: { cultivation: 50 } }
        ]
    },
    {
        id: 'event_007',
        text: '你看到一只灵兽经过，它似乎对你很感兴趣。',
        choices: [
            { text: '尝试接触', effects: { tags: [{ name: '灵兽亲和', strength: 1 }], luck: 3 } },
            { text: '保持距离', effects: { tags: [{ name: '谨慎', strength: 1 }] } }
        ]
    },
    {
        id: 'event_008',
        text: '你感受到附近有灵力波动，似乎有什么宝物。',
        choices: [
            { text: '前往探查', effects: { tags: [{ name: '探索精神', strength: 1 }], luck: 2 } },
            { text: '谨慎观察', effects: { tags: [{ name: '谨慎', strength: 1 }] } }
        ]
    },
    {
        id: 'event_009',
        text: '在藏经阁翻阅古籍时，你发现了一些有趣的记载。',
        choices: [
            { text: '深入研究', effects: { magic: 5, tags: [{ name: '学识', strength: 1 }] } },
            { text: '简单浏览', effects: { magic: 2 } }
        ]
    },
    {
        id: 'event_010',
        text: '你感受到天地灵气在缓慢流转，似乎有什么变化正在发生。',
        choices: [
            { text: '静心感受', effects: { spirit: 8, cultivation: 30 } },
            { text: '继续修炼', effects: { cultivation: 20 } }
        ]
    }
];

// 获取随机事件
function getRandomEvent() {
    const randomIndex = Math.floor(Math.random() * EVENTS_DATA.length);
    return EVENTS_DATA[randomIndex];
}
