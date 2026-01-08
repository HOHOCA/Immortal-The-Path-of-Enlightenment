// 凡人阶段事件配置数据

// 阶段1：出身背景
const MORTAL_STAGE_1_EVENTS = [
    {
        id: 'mortal_001',
        stage: 1,
        title: '你的出身',
        text: '你出生在一个普通的家庭。童年的记忆里，有温暖的阳光透过破旧的窗棂洒在土炕上，也有生活的艰辛如影随形。\n\n你记得那些日子，记得那些陪伴你成长的人和事。母亲在昏暗的油灯下缝补衣裳，父亲在田间劳作的身影，还有那些在村口大树下听老人们讲故事的夜晚。这些经历塑造了你的性格，也决定了你最初的选择。\n\n岁月如流水，你渐渐长大。那些童年的记忆，有的已经模糊，有的却依然清晰如昨。你开始思考，自己究竟想要什么样的生活？是安于现状，还是勇敢地走出去，寻找属于自己的道路？\n\n在这个平凡的世界里，你只是一个普通人。但你知道，每个人都有自己的故事，每个人都有自己的选择。而你的选择，将决定你未来的命运。',
        choices: [
            {
                text: '出身贫寒，从小在困苦中成长，但从未放弃希望',
                effects: {
                    tags: [{ name: '出身贫寒', strength: 1 }],
                    body: 10,
                    luck: 5
                }
            },
            {
                text: '家境富裕，从小衣食无忧，但渴望真正的自由',
                effects: {
                    tags: [{ name: '家境富裕', strength: 1 }],
                    spiritStone: 100,
                    reputation: 5
                }
            },
            {
                text: '独行者，从小独自闯荡，习惯了依靠自己',
                effects: {
                    tags: [{ name: '独行者', strength: 1 }],
                    luck: 10,
                    body: 5
                }
            }
        ]
    }
];

// 阶段2：成长方向（根据阶段1的选择，选项描述会有所不同）
const MORTAL_STAGE_2_EVENTS = [
    {
        id: 'mortal_002',
        stage: 2,
        title: '你的成长',
        text: '随着年岁增长，你开始思考自己的人生道路。在这个世界上，有无数条路可以走，但每一条路都通向不同的未来。\n\n你看到那些练武的人，他们身体强健，意志坚定，在江湖中闯荡。你也看到那些读书的人，他们学识渊博，谈吐不凡，在朝堂上施展才华。还有那些经商的人，他们富甲一方，人脉广阔，在商海中游刃有余。还有那些游历的人，他们见多识广，阅历丰富，在天地间自由行走。\n\n每一条路都有它的魅力，每一条路都有它的代价。你开始思考，自己究竟适合哪一条路？是选择一条安稳的道路，还是选择一条充满挑战的道路？\n\n这个选择将影响你未来的发展方向，也决定了你能够接触到什么样的机缘。',
        // 选项描述会根据阶段1的选择动态变化
        choices: [
            {
                text: '选择练武，在汗水和伤痛中磨练意志，追求力量与荣耀',
                effects: {
                    tags: [{ name: '武者', strength: 1 }],
                    body: 20
                },
                nextStage: 3,
                branch: 'martial' // 分支标识
            },
            {
                text: '选择学文，在书海中遨游，追求知识与智慧',
                effects: {
                    tags: [{ name: '书生', strength: 1 }],
                    magic: 20
                },
                nextStage: 3,
                branch: 'literature'
            },
            {
                text: '选择经商，在商海中拼搏，追求财富与地位',
                effects: {
                    tags: [{ name: '商人', strength: 1 }],
                    spiritStone: 200,
                    luck: 10
                },
                nextStage: 3,
                branch: 'business'
            },
            {
                text: '选择游历，在天地间行走，追求自由与见识',
                effects: {
                    tags: [{ name: '见多识广', strength: 1 }],
                    luck: 20,
                    reputation: 10
                },
                nextStage: 3,
                branch: 'travel'
            }
        ]
    }
];

// 阶段3：深入学习（分支事件，根据阶段2的选择触发不同分支）
const MORTAL_STAGE_3_EVENTS = {
    // 练武分支
    martial: [
        {
            id: 'mortal_003a',
            stage: 3,
            title: '武道修行',
            text: '你选择练武，在武道之路上不断精进。每天清晨，当第一缕阳光洒向大地时，你已经开始了一天的训练。\n\n你站在练武场上，感受着肌肉的酸痛，感受着汗水的流淌。每一次出拳，每一次踢腿，都是对自我的挑战。你看到那些比你更强的人，他们挥洒自如，动作如行云流水。你也看到那些比你更弱的人，他们咬牙坚持，从不放弃。\n\n日复一日的苦练，让你的身体变得更强壮，也让你的意志更加坚定。你开始明白，武道不仅仅是力量的比拼，更是意志的较量。每一次突破自己的极限，都是一次成长。\n\n在这个充满挑战的道路上，你遇到了许多志同道合的人。你们一起训练，一起进步，一起面对困难。你也遇到了许多强大的对手，他们让你看到了自己的不足，也让你更加努力。\n\n时间如流水般逝去，你的实力在不断提升。你开始思考，自己究竟想要达到什么样的高度？是选择一条安稳的道路，还是选择一条充满挑战的道路？',
            choices: [
                {
                    text: '独自苦练，追求武道的极致，哪怕付出一切也在所不惜',
                    effects: {
                        tags: [{ name: '武痴', strength: 1 }],
                        body: 30
                    }
                },
                {
                    text: '加入武馆，在系统的指导下学习，与同门切磋进步',
                    effects: {
                        tags: [{ name: '武馆弟子', strength: 1 }],
                        reputation: 15,
                        body: 20
                    }
                },
                {
                    text: '四处挑战，在实战中磨砺自己，寻找更强的对手',
                    effects: {
                        tags: [{ name: '挑战者', strength: 1 }],
                        luck: 15,
                        body: 25
                    }
                }
            ]
        }
    ],
    // 文学分支
    literature: [
        {
            id: 'mortal_003b',
            stage: 3,
            title: '文道修行',
            text: '你选择学文，在文学之路上不断精进。每天清晨，当第一缕阳光透过窗棂洒在书桌上时，你已经开始了一天的阅读。\n\n你翻开那些古老的典籍，感受着文字的力量。那些先贤的智慧，如清泉般流淌进你的心田。你看到那些优美的诗词，它们如画如歌，让你陶醉其中。你也看到那些深刻的哲理，它们如明灯般照亮你前行的道路。\n\n书卷中的智慧让你眼界开阔，也让你的思维更加敏锐。你开始明白，文学不仅仅是文字的堆砌，更是思想的碰撞。每一次深入思考，都是一次成长。\n\n在这个充满智慧的道路上，你遇到了许多志同道合的人。你们一起讨论，一起学习，一起探索真理。你也遇到了许多博学的老师，他们让你看到了知识的浩瀚，也让你更加努力。\n\n时间如流水般逝去，你的学识在不断提升。你开始思考，自己究竟想要达到什么样的高度？是选择一条安稳的道路，还是选择一条充满挑战的道路？',
            choices: [
                {
                    text: '独自苦读，钻研学问的深处，追求知识的极致',
                    effects: {
                        tags: [{ name: '学者', strength: 1 }],
                        magic: 30
                    }
                },
                {
                    text: '进入书院，在系统的教育下学习，与同窗切磋学问',
                    effects: {
                        tags: [{ name: '书院弟子', strength: 1 }],
                        reputation: 15,
                        magic: 20
                    }
                },
                {
                    text: '四处求学，拜访名师，博采众家之长',
                    effects: {
                        tags: [{ name: '求学者', strength: 1 }],
                        luck: 15,
                        magic: 25
                    }
                }
            ]
        }
    ],
    // 经商分支
    business: [
        {
            id: 'mortal_003c',
            stage: 3,
            title: '商道修行',
            text: '你选择经商，在商道之路上不断精进。每天清晨，当第一缕阳光洒向市场时，你已经开始了一天的忙碌。\n\n你走在熙熙攘攘的街道上，感受着商业的脉搏。那些琳琅满目的商品，那些讨价还价的声音，都让你感到兴奋。你看到那些成功的商人，他们富甲一方，人脉广阔。你也看到那些失败的商人，他们倾家荡产，一蹶不振。\n\n商海沉浮让你积累了财富，也让你学会了如何与人打交道。你开始明白，商业不仅仅是买卖的交换，更是人心的较量。每一次成功的交易，都是一次成长。\n\n在这个充满机遇和风险的道路上，你遇到了许多合作伙伴。你们一起经营，一起分享，一起面对困难。你也遇到了许多竞争对手，他们让你看到了市场的残酷，也让你更加努力。\n\n时间如流水般逝去，你的财富在不断增加。你开始思考，自己究竟想要达到什么样的高度？是选择一条安稳的道路，还是选择一条充满挑战的道路？',
            choices: [
                {
                    text: '苦心经营，在本地建立稳固的基业，积累财富',
                    effects: {
                        tags: [{ name: '商贾', strength: 1 }],
                        spiritStone: 500,
                        reputation: 20
                    }
                },
                {
                    text: '四处行商，走南闯北，拓展更广阔的商路',
                    effects: {
                        tags: [{ name: '行商', strength: 1 }],
                        luck: 20,
                        spiritStone: 300
                    }
                },
                {
                    text: '结识权贵，建立广泛的人脉网络，寻求更大的机遇',
                    effects: {
                        tags: [{ name: '人脉', strength: 1 }],
                        reputation: 25,
                        spiritStone: 200
                    }
                }
            ]
        }
    ],
    // 游历分支
    travel: [
        {
            id: 'mortal_003d',
            stage: 3,
            title: '游历天下',
            text: '你选择游历，在游历之路上不断成长。每天清晨，当第一缕阳光洒向大地时，你已经开始了一天的行程。\n\n你走在那些陌生的道路上，感受着世界的广阔。那些壮丽的山川，那些繁华的城镇，都让你感到震撼。你看到那些不同的人，他们有着不同的生活方式，不同的思想观念。你也看到那些不同的风景，它们有着不同的美丽，不同的魅力。\n\n走遍千山万水，看遍世间百态，这些经历让你变得更加成熟。你开始明白，世界不仅仅是眼前的那一方天地，更是无限广阔的宇宙。每一次的旅行，都是一次成长。\n\n在这个充满未知的道路上，你遇到了许多有趣的人。你们一起分享故事，一起探索未知，一起面对困难。你也遇到了许多危险，它们让你看到了世界的残酷，也让你更加坚强。\n\n时间如流水般逝去，你的阅历在不断丰富。你开始思考，自己究竟想要达到什么样的高度？是选择一条安稳的道路，还是选择一条充满挑战的道路？',
            choices: [
                {
                    text: '游历名山，寻访那些古老的遗迹，感受历史的厚重',
                    effects: {
                        tags: [{ name: '游山玩水', strength: 1 }],
                        luck: 25,
                        body: 15
                    }
                },
                {
                    text: '游历名川，在大自然中感悟天地之道，寻找内心的平静',
                    effects: {
                        tags: [{ name: '见多识广', strength: 1 }],
                        luck: 30,
                        magic: 15
                    }
                },
                {
                    text: '游历市井，深入民间，体验最真实的生活百态',
                    effects: {
                        tags: [{ name: '市井百态', strength: 1 }],
                        reputation: 20,
                        luck: 20
                    }
                }
            ]
        }
    ]
};

// 阶段4：获得机缘（根据前面所有阶段的选择，提供不同的选项）
const MORTAL_STAGE_4_EVENTS = {
    // 根据阶段2和阶段3的选择组合，生成不同的机缘事件
    // 这里提供基础版本，实际选项会根据前面选择动态生成
    base: {
        id: 'mortal_004',
        stage: 4,
        title: '修仙机缘',
        text: '在一个特殊的日子里，你获得了踏入修仙之路的机缘。那是一个月圆之夜，你独自走在山间小路上，突然感受到了一股奇异的气息。\n\n你循着气息的方向走去，发现了一个被月光照亮的山洞。洞中有一道微弱的光芒，吸引着你的注意。你走进山洞，发现了一本古老的典籍，还有一枚散发着淡淡光芒的玉佩。\n\n你拿起典籍，翻开一看，上面记载着修仙的入门法门。那些文字如星辰般闪烁，指引着你走向一条从未想象过的道路。你开始明白，这就是你一直在寻找的机缘。\n\n这个机缘改变了你的命运，也开启了你全新的旅程。从这一刻起，你不再是凡人，你将成为一名修仙者，追寻那传说中的飞升之路。\n\n你深吸一口气，感受着体内那股奇异的力量，心中充满了对未来的期待。前方的路充满未知，但也充满机遇。你已经做好了准备，迎接这个全新的开始。',
        choices: [
            {
                text: '遇到隐世高人，获得指点',
                effects: {
                    tags: [{ name: '仙人指点', strength: 1 }],
                    cultivation: 0, // 踏入修仙后修为会重置为0
                    luck: 10
                }
            },
            {
                text: '发现古籍残卷，自行参悟',
                effects: {
                    tags: [{ name: '获得残卷', strength: 1 }],
                    cultivation: 0,
                    magic: 10
                }
            },
            {
                text: '被宗门选中，正式入门',
                effects: {
                    tags: [{ name: '宗门选中', strength: 1 }],
                    cultivation: 0,
                    favor: 20
                }
            }
        ]
    }
};

// 凡人阶段普通事件池（阶段内的小事件）
const MORTAL_NORMAL_EVENTS = {
    // 阶段1的普通事件
    stage1: [
        {
            id: 'mortal_normal_001',
            text: '你在村口遇到一位老翁，他正在讲述一些古老的传说。',
            choices: [
                { text: '认真聆听', effects: { luck: 2, tags: [{ name: '见多识广', strength: 1 }] } },
                { text: '礼貌离开', effects: { reputation: 1 } }
            ]
        },
        {
            id: 'mortal_normal_002',
            text: '你在山中采药时，发现了一处隐秘的山洞。',
            choices: [
                { text: '进入探查', effects: { luck: 3, tags: [{ name: '探索精神', strength: 1 }] } },
                { text: '标记位置后离开', effects: { tags: [{ name: '谨慎', strength: 1 }] } }
            ]
        },
        {
            id: 'mortal_normal_003',
            text: '你帮助了一位受伤的旅人，他感激地给了你一些食物。',
            choices: [
                { text: '接受并感谢', effects: { reputation: 2, tags: [{ name: '善良', strength: 1 }] } },
                { text: '婉拒，继续前行', effects: { tags: [{ name: '独行者', strength: 1 }] } }
            ]
        }
    ],
    // 阶段2的普通事件
    stage2: [
        {
            id: 'mortal_normal_004',
            text: '你在练习中遇到了瓶颈，感到有些沮丧。',
            choices: [
                { text: '坚持不懈', effects: { body: 5, tags: [{ name: '坚韧', strength: 1 }] } },
                { text: '寻找其他方法', effects: { luck: 2, tags: [{ name: '灵活', strength: 1 }] } }
            ]
        },
        {
            id: 'mortal_normal_005',
            text: '你遇到了一位志同道合的朋友，你们一起交流心得。',
            choices: [
                { text: '深入交流', effects: { reputation: 3, tags: [{ name: '社交', strength: 1 }] } },
                { text: '简单交流后离开', effects: { reputation: 1 } }
            ]
        }
    ],
    // 阶段3的普通事件
    stage3: [
        {
            id: 'mortal_normal_006',
            text: '你在深入学习中有了新的领悟，感觉自己的能力有所提升。',
            choices: [
                { text: '继续深入研究', effects: { body: 3, magic: 3, tags: [{ name: '专注', strength: 1 }] } },
                { text: '稍作休息', effects: { luck: 2 } }
            ]
        },
        {
            id: 'mortal_normal_007',
            text: '你听说附近有一处古迹，据说隐藏着一些秘密。',
            choices: [
                { text: '前往探索', effects: { luck: 5, tags: [{ name: '探索精神', strength: 1 }] } },
                { text: '专注于当前修炼', effects: { body: 5, magic: 5 } }
            ]
        }
    ],
    // 阶段4的普通事件
    stage4: [
        {
            id: 'mortal_normal_008',
            text: '你感受到天地间似乎有什么在召唤你，心中涌起一种奇异的感觉。',
            choices: [
                { text: '跟随感觉寻找', effects: { luck: 5, tags: [{ name: '机缘', strength: 1 }] } },
                { text: '保持冷静，继续修炼', effects: { body: 3, magic: 3 } }
            ]
        },
        {
            id: 'mortal_normal_009',
            text: '你在修炼中突然感受到一股强大的气息，似乎有修仙者经过。',
            choices: [
                { text: '尝试接触', effects: { luck: 3, tags: [{ name: '勇气', strength: 1 }] } },
                { text: '保持距离观察', effects: { tags: [{ name: '谨慎', strength: 1 }] } }
            ]
        }
    ]
};

// 获取凡人阶段普通事件
function getRandomMortalEvent(stage) {
    const events = MORTAL_NORMAL_EVENTS[`stage${stage}`] || [];
    if (events.length === 0) return null;
    return events[Math.floor(Math.random() * events.length)];
}

// 获取凡人阶段事件
function getMortalEvent(stage, branch = null, choices = {}) {
    if (stage === 1) {
        return JSON.parse(JSON.stringify(MORTAL_STAGE_1_EVENTS[0])); // 深拷贝避免修改原对象
    } else if (stage === 2) {
        const event = JSON.parse(JSON.stringify(MORTAL_STAGE_2_EVENTS[0])); // 深拷贝避免修改原对象
        // 根据阶段1的选择，修改选项描述
        const stage1Choice = choices.stage1 || '';
        if (stage1Choice.includes('出身贫寒')) {
            event.text = '虽然出身贫寒，但你并没有放弃。随着年岁增长，你选择了什么样的道路？\n\n这个选择将影响你未来的发展方向。';
        } else if (stage1Choice.includes('家境富裕')) {
            event.text = '得益于家境富裕，你有更多的选择。随着年岁增长，你选择了什么样的道路？\n\n这个选择将影响你未来的发展方向。';
        } else if (stage1Choice.includes('独行者')) {
            event.text = '习惯了独自闯荡的你，随着年岁增长，选择了什么样的道路？\n\n这个选择将影响你未来的发展方向。';
        }
        return event;
    } else if (stage === 3) {
        if (branch && MORTAL_STAGE_3_EVENTS[branch]) {
            return JSON.parse(JSON.stringify(MORTAL_STAGE_3_EVENTS[branch][0])); // 深拷贝
        }
        return null;
    } else if (stage === 4) {
        const event = JSON.parse(JSON.stringify(MORTAL_STAGE_4_EVENTS.base)); // 深拷贝
        // 根据前面选择，修改选项描述
        if (branch === 'martial') {
            event.text = '在一个特殊的日子里，你遇到了一个神秘的武修者。他看出了你的潜力，决定传授你修仙之法。\n\n这个机缘改变了你的命运，也开启了你全新的旅程。';
            event.choices[0].text = '接受武修者的传承';
            event.choices[0].effects.tags = [{ name: '武修传承', strength: 1 }];
        } else if (branch === 'literature') {
            event.text = '在一个特殊的日子里，你在一本古籍中发现了修仙的秘密。经过参悟，你终于踏上了修仙之路。\n\n这个机缘改变了你的命运，也开启了你全新的旅程。';
            event.choices[1].text = '参悟古籍中的修仙之法';
            event.choices[1].effects.tags = [{ name: '古籍参悟', strength: 1 }];
        } else if (branch === 'business') {
            event.text = '在一个特殊的日子里，你从一个修仙商人那里获得了修仙的机缘。\n\n这个机缘改变了你的命运，也开启了你全新的旅程。';
            event.choices[2].text = '通过商人关系加入宗门';
            event.choices[2].effects.tags = [{ name: '商人引荐', strength: 1 }];
        } else if (branch === 'travel') {
            event.text = '在一个特殊的日子里，你在游历中偶遇了一位隐世高人。他看出了你的潜力，决定传授你修仙之法。\n\n这个机缘改变了你的命运，也开启了你全新的旅程。';
            event.choices[0].text = '接受隐世高人的传承';
            event.choices[0].effects.tags = [{ name: '隐世传承', strength: 1 }];
        }
        return event;
    }
    return null;
}
