// 标签库数据
const TAGS_DATA = [
    // 境界标签
    { id: 'qi_refining', name: '炼气期', type: 'realm', maxStrength: 10 },
    { id: 'foundation', name: '筑基期', type: 'realm', maxStrength: 10 },
    { id: 'golden_core', name: '金丹期', type: 'realm', maxStrength: 10 },
    { id: 'infant_soul', name: '元婴期', type: 'realm', maxStrength: 10 },
    { id: 'deity_transformation', name: '化神期', type: 'realm', maxStrength: 10 },
    
    // 取向标签
    { id: 'steady_orientation', name: '稳健倾向', type: 'orientation', maxStrength: 10 },
    { id: 'magic_orientation', name: '法术倾向', type: 'orientation', maxStrength: 10 },
    { id: 'body_orientation', name: '体魄倾向', type: 'orientation', maxStrength: 10 },
    
    // 世界标签
    { id: 'spirit_revival', name: '灵气复苏·初期', type: 'world', maxStrength: 10 },
    { id: 'sect_outer', name: '宗门·外门', type: 'world', maxStrength: 10 },
    
    // 选择标签
    { id: 'temple_location', name: '道观位置', type: 'choice', maxStrength: 10 },
    { id: 'curiosity', name: '好奇心', type: 'choice', maxStrength: 10 },
    { id: 'caution', name: '谨慎', type: 'choice', maxStrength: 10 },
    { id: 'gathering_exp', name: '采集经验', type: 'choice', maxStrength: 10 },
    { id: 'observation', name: '观察力', type: 'choice', maxStrength: 10 },
    { id: 'social', name: '社交', type: 'choice', maxStrength: 10 },
    { id: 'exploration', name: '探索精神', type: 'choice', maxStrength: 10 },
    { id: 'comprehension', name: '悟性', type: 'choice', maxStrength: 10 },
    { id: 'beast_affinity', name: '灵兽亲和', type: 'choice', maxStrength: 10 },
    { id: 'knowledge', name: '学识', type: 'choice', maxStrength: 10 },
    { id: 'temple_research', name: '获得残卷', type: 'choice', maxStrength: 10 },
    { id: 'brave', name: '胆大', type: 'choice', maxStrength: 10 },
    { id: 'sect_favor', name: '宗门好感', type: 'choice', maxStrength: 10 },
    { id: 'lone_walker', name: '独行者', type: 'choice', maxStrength: 10 },
    { id: 'justice', name: '正义感', type: 'choice', maxStrength: 10 },
    { id: 'inheritor', name: '传承者', type: 'choice', maxStrength: 10 },
    { id: 'beast_companion', name: '灵兽伙伴', type: 'choice', maxStrength: 10 },
    { id: 'kindness', name: '善良', type: 'choice', maxStrength: 10 },
    { id: 'respect', name: '尊重', type: 'choice', maxStrength: 10 },
    { id: 'pursue_dao', name: '追求大道', type: 'choice', maxStrength: 10 },
    
    // 负面标签
    { id: 'missed_opportunity', name: '错过机缘', type: 'negative', maxStrength: 10 },
    { id: 'sect_hostility', name: '宗门仇视', type: 'negative', maxStrength: 10 },
    { id: 'inner_demon', name: '心魔滋生', type: 'negative', maxStrength: 10 }
];

// 获取标签数据
function getTagData(tagId) {
    return TAGS_DATA.find(t => t.id === tagId);
}

// 获取标签名称
function getTagName(tagId) {
    const tag = getTagData(tagId);
    return tag ? tag.name : tagId;
}
