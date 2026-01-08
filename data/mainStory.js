// 主线剧情数据（5个节点，简单主线链）
const MAIN_STORY_DATA = [
    {
        id: 'main_001',
        title: '初入仙途',
        text: '你来自凡间小村，因机缘巧合获得一本残破的修仙功法。那是一个普通的午后，你在山中采药时，偶然发现了一个被藤蔓掩盖的山洞。洞中有一具枯骨，旁边放着一本泛黄的古籍。\n\n你小心翼翼地翻开古籍，虽然文字已经模糊不清，但你能感受到其中蕴含的神秘力量。那些古老的文字，如星辰般闪烁，指引着你走向一条从未想象过的道路。\n\n在一个月圆之夜，你按照功法指引，独自来到山顶。月光如水，洒在你的身上。你盘膝而坐，闭上眼睛，开始感受天地间的灵气。\n\n起初，你什么也感受不到。但渐渐地，你感觉到了一丝微弱的波动，如细丝般在体内流转。那是一种前所未有的感觉，仿佛打开了新世界的大门。\n\n灵气在体内流转，带来前所未有的感受。你明白，从这一刻起，你不再是凡人。你的修仙之路，正式开始了。\n\n那一刻，你明白，你的命运已经改变。前方的路充满未知，但也充满机遇。你深吸一口气，感受着体内灵气的流动，心中充满了对未来的期待。',
        conditions: {
            realm: 'qi_refining_1',
            cultivation: { min: 0 }
        },
        choices: [
            {
                text: '选择潜心修炼，不问世事，专注于提升自己的修为',
                effects: {
                    tags: [{ name: '稳健倾向', strength: 1 }],
                    cultivation: 500
                }
            },
            {
                text: '选择探索世界，寻找更多的机缘和机遇',
                effects: {
                    tags: [{ name: '探索精神', strength: 1 }],
                    luck: 5,
                    cultivation: 300
                }
            }
        ],
        nextNodes: ['main_002']
    },
    {
        id: 'main_002',
        title: '发现道观',
        text: '在修炼的过程中，你偶然发现了一处破败的道观。那是一个阴雨绵绵的午后，你在山中寻找修炼的清净之地时，穿过一片茂密的竹林，眼前突然出现了一座古老的建筑。\n\n道观虽然残破，但你能感受到其中蕴含的古老气息。那些斑驳的墙壁，那些褪色的壁画，都诉说着岁月的沧桑。你推开那扇吱呀作响的木门，走进了道观内部。\n\n道观内部昏暗而安静，只有偶尔从屋顶漏下的阳光，在地面上投下斑驳的光影。你沿着走廊深入，空气中弥漫着淡淡的檀香味，还有一丝说不出的神秘气息。\n\n在道观深处，你发现了一间密室。密室的墙壁上刻满了古老的文字，中央放着一张石桌，桌上有一本残卷。你小心翼翼地拿起残卷，翻开一看，上面记载着一些古老的修炼法门。\n\n那些文字虽然古老，但你能理解其中的含义。它们讲述着一种独特的修炼方法，与你现在修炼的功法有所不同，但似乎更加高深。你开始思考，是否要深入研读这本残卷？',
        conditions: {
            realm: 'qi_refining_1',
            tags: [{ name: '探索精神', strength: 1 }],
            cultivation: { min: 5000 }
        },
        choices: [
            {
                text: '立即深入研读残卷，希望能从中获得更多的修炼法门',
                effects: {
                    tags: [{ name: '获得残卷', strength: 1 }, { name: '学识', strength: 1 }],
                    magic: 20,
                    cultivation: 1000
                }
            },
            {
                text: '记录道观位置，决定日后再来仔细研究，现在先离开',
                effects: {
                    tags: [{ name: '道观位置', strength: 1 }, { name: '谨慎', strength: 1 }],
                    cultivation: 500
                }
            },
            {
                text: '不做停留，继续自己的修炼之路',
                effects: {
                    tags: [{ name: '错过机缘', strength: 1 }]
                }
            }
        ],
        nextNodes: ['main_003']
    },
    {
        id: 'main_003',
        title: '加入宗门',
        text: '随着修为的提升，你意识到独自修炼的局限性。虽然你已经掌握了一些基础的修炼方法，但想要更进一步，需要更多的资源和指导。\n\n在一个偶然的机会，你听说附近有一个修仙宗门正在招收弟子。那是一个名为"青云宗"的宗门，据说在修仙界有着不小的名声。你开始思考，是否要前往一试？\n\n你收拾好行囊，踏上了前往青云宗的路程。沿途的风景如画，但你无心欣赏，心中充满了对未来的期待和不安。你不知道自己能否通过考核，也不知道宗门的生活会是什么样子。\n\n经过几天的跋涉，你终于来到了青云宗的山门。那是一座宏伟的建筑，高耸入云，气势磅礴。山门前聚集了许多前来参加考核的人，他们来自五湖四海，都有着不同的背景和经历。\n\n你深吸一口气，走进了山门。无论结果如何，你都已经做好了准备。',
        conditions: {
            realm: 'foundation_1',
            cultivation: { min: 50000 }
        },
        choices: [
            {
                text: '参加宗门考核，希望能够成为宗门弟子',
                effects: {
                    tags: [{ name: '宗门·外门', strength: 1 }],
                    favor: 10,
                    reputation: 5,
                    cultivation: 2000
                }
            },
            {
                text: '决定继续独自修炼，不加入任何宗门',
                effects: {
                    tags: [{ name: '独行者', strength: 1 }],
                    cultivation: 1500
                }
            }
        ],
        nextNodes: ['main_004']
    },
    {
        id: 'main_004',
        title: '宗门考核',
        text: '你通过了初步考核，成为了宗门的外门弟子。那一刻，你感到无比的兴奋和自豪。你终于成为了一个真正的修仙者，有了属于自己的宗门身份。\n\n但外门弟子只是开始，想要获得更多资源，需要通过内门考核。内门弟子是宗门的核心力量，他们享有更多的修炼资源，更高的地位，以及更多的机会。\n\n你开始更加努力地修炼，希望能够通过内门考核。你每天都会在修炼场上练习，与其他外门弟子切磋，不断提升自己的实力。\n\n时间如流水般逝去，内门考核的日子终于到来了。那是一个重要的日子，所有的外门弟子都聚集在考核场上，等待着考核的开始。\n\n考核即将开始，你准备好了吗？你深吸一口气，感受着体内灵气的流动，心中充满了信心和期待。',
        conditions: {
            realm: 'foundation_2',
            tags: [{ name: '宗门·外门', strength: 1 }],
            cultivation: { min: 150000 }
        },
        choices: [
            {
                text: '全力以赴，争取通过内门考核，成为内门弟子',
                effects: {
                    tags: [{ name: '宗门·内门', strength: 1 }],
                    favor: 20,
                    reputation: 15,
                    cultivation: 5000
                }
            },
            {
                text: '保持低调，继续在外门修炼，不急于求成',
                effects: {
                    tags: [{ name: '稳健倾向', strength: 1 }],
                    cultivation: 3000
                }
            }
        ],
        nextNodes: ['main_005']
    },
    {
        id: 'main_005',
        title: '新的开始',
        text: '无论你选择了哪条路，你的修仙之路都进入了一个新的阶段。你站在人生的十字路口，回望过去，那些曾经的迷茫和困惑都已经成为过去。\n\n你不再是那个初入仙途的凡人，你已经成长为一个真正的修仙者。你的修为在不断提升，你的见识在不断增长，你的心境也在不断成熟。\n\n前方的路还很长，充满了未知和挑战。但你已经做好了准备，无论遇到什么困难，你都会勇敢地面对。\n\n你抬头望向天空，那里是传说中的仙界，是无数修仙者梦寐以求的地方。你知道，想要到达那里，需要付出巨大的努力和代价。但你不会退缩，你会继续前行，追寻那传说中的飞升之路。\n\n新的开始，新的征程。你的修仙之路，才刚刚开始。',
        conditions: {
            realm: 'foundation_3',
            cultivation: { min: 300000 }
        },
        choices: [
            {
                text: '继续修炼，追求更高境界，向着飞升之路前进',
                effects: {
                    cultivation: 10000,
                    tags: [{ name: '追求大道', strength: 1 }]
                }
            }
        ],
        nextNodes: [] // 主线第一阶段结束
    }
];

// 获取主线节点
function getMainStoryNode(nodeId) {
    return MAIN_STORY_DATA.find(n => n.id === nodeId);
}

// 获取下一个主线节点
function getNextMainStoryNode(currentNodeId) {
    const currentNode = getMainStoryNode(currentNodeId);
    if (currentNode && currentNode.nextNodes.length > 0) {
        return getMainStoryNode(currentNode.nextNodes[0]);
    }
    return null;
}
