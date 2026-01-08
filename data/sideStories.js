// 自由剧情链数据（3个剧情链，每个2-3节点）
const SIDE_STORIES_DATA = [
    // 剧情链1：道观奇遇
    {
        chainId: 'temple_quest',
        name: '道观奇遇',
        nodes: [
            {
                id: 'temple_001',
                title: '道观深处',
                text: '你再次来到那处破败道观，这次你决定深入探索。道观依然如上次所见，残破而古老，但这次你有了更多的准备和决心。\n\n你沿着上次走过的路线，再次进入了道观内部。但这次，你没有停留在上次发现残卷的地方，而是继续深入。你推开一扇隐藏在壁画后的暗门，发现了一条向下的石阶。\n\n石阶很陡，你小心翼翼地向下走去。越往下走，空气越潮湿，光线也越暗。你点燃了随身携带的火把，继续前行。\n\n在道观的最深处，你发现了一个隐藏的密室。密室不大，但布置得很精致。墙壁上刻满了古老的符文，散发着淡淡的光芒。中央有一张石床，床上坐着一具已经坐化的修士遗骸。\n\n遗骸虽然已经干枯，但依然保持着打坐的姿势，显得庄严而神圣。在遗骸的旁边，放着一本完整的功法。那本功法看起来比上次发现的残卷更加古老，也更加完整。\n\n你开始思考，是否要取走这本功法？',
                conditions: {
                    tags: [{ name: '道观位置', strength: 1 }],
                    realm: 'qi_refining_2'
                },
                choices: [
                    {
                        text: '恭敬地向遗骸行礼，然后小心翼翼地取走功法',
                        effects: {
                            tags: [{ name: '获得残卷', strength: 2 }, { name: '尊重', strength: 1 }],
                            magic: 30,
                            cultivation: 2000
                        },
                        nextNode: 'temple_002'
                    },
                    {
                        text: '只记录位置，不取功法，决定日后再来',
                        effects: {
                            tags: [{ name: '谨慎', strength: 2 }],
                            cultivation: 1000
                        },
                        nextNode: null // 链结束
                    }
                ],
                cooldown: 300
            },
            {
                id: 'temple_002',
                title: '残卷之谜',
                text: '你开始研读那本完整的功法，发现它与之前获得的残卷有关联。那些文字虽然古老，但你能理解其中的含义。它们讲述着一种独特的修炼方法，与你现在修炼的功法有所不同，但似乎更加高深。\n\n你拿出之前获得的残卷，开始对比研究。你发现，残卷是完整功法的前半部分，而你现在获得的完整功法包含了全部内容。通过对比，你逐渐理解了其中的深意。\n\n这似乎是一套完整的传承，由一位古代修士所创。这套功法注重基础，循序渐进，非常适合初学者。你开始按照功法中的方法修炼，发现效果比之前好了很多。\n\n你沉浸在修炼中，忘记了时间的流逝。当你再次睁开眼睛时，发现自己的法术修为有了明显的提升。你开始思考，是否要深入研究这套传承？',
                conditions: {
                    tags: [{ name: '获得残卷', strength: 3 }],
                    realm: 'foundation_1'
                },
                choices: [
                    {
                        text: '深入研究这套传承，尝试将其与现有功法融合',
                        effects: {
                            tags: [{ name: '获得残卷', strength: 2 }, { name: '学识', strength: 2 }],
                            magic: 50,
                            cultivation: 5000
                        },
                        nextNode: 'temple_003'
                    },
                    {
                        text: '暂时搁置，决定日后再深入研究',
                        effects: {
                            tags: [{ name: '获得残卷', strength: 1 }],
                            cultivation: 2000
                        },
                        nextNode: null
                    }
                ],
                cooldown: 300
            },
            {
                id: 'temple_003',
                title: '传承完成',
                text: '经过长时间的研读和修炼，你终于完全理解了这套传承。那些古老的文字，那些深奥的法门，都在你的心中变得清晰起来。你开始按照传承中的方法修炼，发现自己的法术修为有了质的飞跃。\n\n你感受到体内灵气的流动变得更加顺畅，法术的威力也变得更加强大。你开始明白，这套传承不仅仅是一套功法，更是一种修炼的理念和方法。\n\n你再次来到那处道观，向那位坐化的修士遗骸深深一拜。你感谢他的传承，也感谢这份机缘。这处道观，成为了你修仙路上的重要转折点。\n\n你站在道观前，回望过去，那些曾经的迷茫和困惑都已经成为过去。你抬头望向天空，那里是传说中的仙界，是无数修仙者梦寐以求的地方。你知道，想要到达那里，需要付出巨大的努力和代价。但你不会退缩，你会继续前行，追寻那传说中的飞升之路。',
                conditions: {
                    tags: [{ name: '获得残卷', strength: 5 }],
                    realm: 'foundation_2'
                },
                choices: [
                    {
                        text: '向遗骸深深一拜，感谢前辈的传承之恩',
                        effects: {
                            tags: [{ name: '获得残卷', strength: 3 }, { name: '传承者', strength: 1 }],
                            magic: 100,
                            cultivation: 10000
                        },
                        nextNode: null // 链完成
                    }
                ],
                cooldown: 0 // 完成后不再触发
            }
        ]
    },
    // 剧情链2：宗门恩怨
    {
        chainId: 'sect_conflict',
        name: '宗门恩怨',
        nodes: [
            {
                id: 'sect_001',
                title: '师兄求助',
                text: '一位同门师兄找到你，说他在执行任务时遇到了麻烦。那是一个普通的午后，你正在修炼场上练习，突然看到一位师兄急匆匆地走了过来。\n\n他的脸色有些苍白，眼神中透露着焦虑和不安。他把你拉到一边，低声告诉你，他在执行宗门任务时，发现了一些不对劲的地方。他怀疑有人在暗中搞鬼，但他没有证据，也不敢轻易上报。\n\n他希望你能帮助他，一起调查这件事。但你也知道，这可能卷入宗门的内部纷争。你开始思考，是否要帮助这位师兄？\n\n你看着师兄焦急的眼神，心中充满了矛盾。一方面，你想要帮助同门，维护正义。另一方面，你也担心卷入不必要的麻烦，影响自己的修炼。',
                conditions: {
                    tags: [{ name: '宗门·外门', strength: 1 }],
                    realm: 'foundation_1',
                    favor: { min: 10 }
                },
                choices: [
                    {
                        text: '决定帮助师兄，一起调查这件事',
                        effects: {
                            tags: [{ name: '宗门好感', strength: 1 }],
                            favor: 15,
                            cultivation: 1500
                        },
                        nextNode: 'sect_002'
                    },
                    {
                        text: '保持中立，不卷入纷争',
                        effects: {
                            tags: [{ name: '独行者', strength: 1 }],
                            cultivation: 1000
                        },
                        nextNode: null
                    }
                ],
                cooldown: 300
            },
            {
                id: 'sect_002',
                title: '卷入纷争',
                text: '你的帮助让师兄感激不已，但也让你卷入了宗门的内部纷争。你们开始一起调查，收集证据，寻找线索。但越调查，你越发现这背后似乎有更大的阴谋。\n\n你发现，那些不对劲的地方并不是偶然，而是有人故意为之。你开始怀疑，是否有人在暗中操控这一切？他们的目的是什么？\n\n你感到不安，但也感到兴奋。你开始明白，这不仅仅是一个简单的任务，更是一场关于正义和邪恶的较量。你开始思考，是否要继续深入调查？\n\n你看着师兄坚定的眼神，心中充满了决心。无论遇到什么困难，你都会坚持下去，查明真相。',
                conditions: {
                    tags: [{ name: '宗门好感', strength: 1 }],
                    realm: 'foundation_2'
                },
                choices: [
                    {
                        text: '继续帮助师兄，深入调查，查明真相',
                        effects: {
                            tags: [{ name: '宗门好感', strength: 2 }, { name: '正义感', strength: 1 }],
                            favor: 20,
                            reputation: 10,
                            cultivation: 3000
                        },
                        nextNode: 'sect_003'
                    },
                    {
                        text: '退出纷争，明哲保身，专注于自己的修炼',
                        effects: {
                            tags: [{ name: '谨慎', strength: 2 }],
                            cultivation: 2000
                        },
                        nextNode: null
                    }
                ],
                cooldown: 300
            },
            {
                id: 'sect_003',
                title: '真相大白',
                text: '经过一番调查，你终于查明了真相。原来是有内门弟子在暗中搞鬼，想要夺取外门弟子的资源。他们利用自己的地位和权力，暗中操控任务的分配，让外门弟子无法获得应有的资源。\n\n你收集了足够的证据，向宗门长老汇报了这件事。长老们对此非常重视，立即展开了调查。最终，那些搞鬼的内门弟子被查了出来，受到了应有的惩罚。\n\n你的行动让真相大白，也让你在宗门中获得了声望。许多外门弟子都对你感激不已，你也因此获得了宗门的奖励。\n\n你站在宗门的广场上，感受着周围投来的敬佩目光。你开始明白，正义不仅仅是一种理念，更是一种行动。你为自己的选择感到骄傲，也为能够帮助同门感到欣慰。',
                conditions: {
                    tags: [{ name: '正义感', strength: 1 }],
                    realm: 'foundation_2'
                },
                choices: [
                    {
                        text: '接受宗门的奖励，感谢宗门的认可',
                        effects: {
                            tags: [{ name: '宗门好感', strength: 2 }],
                            favor: 30,
                            reputation: 20,
                            spiritStone: 100,
                            cultivation: 5000
                        },
                        nextNode: null // 链完成
                    }
                ],
                cooldown: 0
            }
        ]
    },
    // 剧情链3：灵兽奇缘
    {
        chainId: 'beast_encounter',
        name: '灵兽奇缘',
        nodes: [
            {
                id: 'beast_001',
                title: '受伤的灵兽',
                text: '你在修炼时，发现一只受伤的灵兽。那是一个清晨，你独自来到山中修炼，突然听到了一阵微弱的哀鸣声。你循着声音走去，发现了一只受伤的小狐狸。\n\n它看起来很虚弱，身上有多处伤口，鲜血染红了它雪白的毛发。但它的眼神中透露着智慧，不像普通的野兽。你仔细观察，发现它身上散发着淡淡的灵气，显然是一只灵兽。\n\n你看着这只受伤的灵兽，心中充满了同情。你开始思考，是否要救治它？虽然救治灵兽可能会消耗一些资源，但也可能获得它的信任和友谊。',
                conditions: {
                    tags: [{ name: '灵兽亲和', strength: 1 }],
                    realm: 'qi_refining_2'
                },
                choices: [
                    {
                        text: '决定救治这只受伤的灵兽',
                        effects: {
                            tags: [{ name: '灵兽亲和', strength: 2 }, { name: '善良', strength: 1 }],
                            luck: 10,
                            cultivation: 1500
                        },
                        nextNode: 'beast_002'
                    },
                    {
                        text: '观察后离开，不打扰它',
                        effects: {
                            tags: [{ name: '谨慎', strength: 1 }],
                            cultivation: 500
                        },
                        nextNode: null
                    }
                ],
                cooldown: 300
            },
            {
                id: 'beast_002',
                title: '灵兽报恩',
                text: '你救治了灵兽，它对你产生了信任。你用自己的灵气为它疗伤，用草药为它包扎伤口。渐渐地，它的伤势开始好转，眼神中也充满了感激。\n\n几天后，灵兽的伤势完全恢复了。它没有立即离开，而是跟在你身边，似乎想要报答你的恩情。你开始明白，这只灵兽有着不低的智慧，它知道是你救了它。\n\n一天，灵兽突然咬住你的衣角，示意你跟着它走。你好奇地跟着它，穿过一片茂密的森林，来到了一处隐秘的山谷。山谷中有一片灵草园，那里生长着许多珍贵的灵草。\n\n你看着那些散发着淡淡光芒的灵草，心中充满了惊喜。这些灵草都是修炼的珍贵资源，能够大大提升修炼效果。你开始思考，是否要采集一些灵草？',
                conditions: {
                    tags: [{ name: '灵兽亲和', strength: 2 }],
                    realm: 'foundation_1'
                },
                choices: [
                    {
                        text: '采集一些灵草，用于修炼',
                        effects: {
                            tags: [{ name: '灵兽亲和', strength: 1 }, { name: '采集经验', strength: 2 }],
                            spirit: 50,
                            cultivation: 3000
                        },
                        nextNode: 'beast_003'
                    },
                    {
                        text: '只观察，不采集，保护这片灵草园',
                        effects: {
                            tags: [{ name: '灵兽亲和', strength: 2 }],
                            cultivation: 2000
                        },
                        nextNode: null
                    }
                ],
                cooldown: 300
            },
            {
                id: 'beast_003',
                title: '灵兽伙伴',
                text: '灵兽决定跟随你，成为你的伙伴。它不再是一只普通的灵兽，而是你的朋友和伙伴。你们一起修炼，一起探索，一起面对困难。\n\n有了灵兽的帮助，你的修炼之路将更加顺利。它能够帮你寻找灵草，帮你警戒危险，还能在战斗中助你一臂之力。更重要的是，它给了你陪伴和温暖，让你在漫长的修炼路上不再孤单。\n\n你看着身边这只可爱的灵兽，心中充满了感激和温暖。你开始明白，修仙之路不仅仅是追求力量，更是寻找真正的伙伴和友谊。\n\n你们一起站在山顶，望向远方的天空。那里是传说中的仙界，是无数修仙者梦寐以求的地方。你知道，想要到达那里，需要付出巨大的努力和代价。但你不会退缩，你会继续前行，追寻那传说中的飞升之路。而这一次，你不再是一个人，你有了一个忠实的伙伴。',
                conditions: {
                    tags: [{ name: '灵兽亲和', strength: 3 }],
                    realm: 'foundation_2'
                },
                choices: [
                    {
                        text: '接受灵兽成为伙伴，一起踏上修仙之路',
                        effects: {
                            tags: [{ name: '灵兽伙伴', strength: 1 }],
                            luck: 20,
                            cultivation: 5000
                        },
                        nextNode: null // 链完成
                    }
                ],
                cooldown: 0
            }
        ]
    }
];

// 获取自由剧情链
function getSideStoryChain(chainId) {
    return SIDE_STORIES_DATA.find(c => c.chainId === chainId);
}

// 获取所有可触发的自由剧情节点
function getAvailableSideStoryNodes(playerState) {
    const availableNodes = [];
    
    SIDE_STORIES_DATA.forEach(chain => {
        // 检查链是否已完成
        const chainCompleted = playerState.completedChains && playerState.completedChains.includes(chain.chainId);
        if (chainCompleted) return;
        
        chain.nodes.forEach(node => {
            // 检查冷却时间
            const lastTriggered = playerState.sideStoryCooldowns && playerState.sideStoryCooldowns[node.id];
            if (lastTriggered) {
                const cooldownTime = node.cooldown * 1000; // 转换为毫秒
                if (Date.now() - lastTriggered < cooldownTime) {
                    return; // 还在冷却中
                }
            }
            
            // 检查触发条件
            if (checkNodeConditions(node, playerState)) {
                availableNodes.push({ ...node, chainId: chain.chainId });
            }
        });
    });
    
    return availableNodes;
}

// 检查节点条件
function checkNodeConditions(node, playerState) {
    const conditions = node.conditions;
    
    // 检查境界
    if (conditions.realm && playerState.realm !== conditions.realm) {
        return false;
    }
    
    // 检查标签
    if (conditions.tags) {
        for (const tagReq of conditions.tags) {
            const playerTag = playerState.tags.find(t => t.name === tagReq.name);
            if (!playerTag || playerTag.strength < tagReq.strength) {
                return false;
            }
        }
    }
    
    // 检查属性
    if (conditions.favor) {
        if (conditions.favor.min !== undefined && playerState.favor < conditions.favor.min) {
            return false;
        }
    }
    
    if (conditions.cultivation) {
        if (conditions.cultivation.min !== undefined && playerState.cultivation < conditions.cultivation.min) {
            return false;
        }
    }
    
    return true;
}
