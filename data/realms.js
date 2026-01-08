// 境界配置数据（每个境界10层，共50个境界节点）
const REALMS_DATA = [
    // 炼气期（1-10层）
    { id: 'qi_refining_1', name: '炼气期 一层', desc: '初入仙途，感受天地灵气', cultivationMax: 1000, attributeLimits: { spirit: 150, body: 100, magic: 100 } },
    { id: 'qi_refining_2', name: '炼气期 二层', desc: '灵气在体内流转，渐有感悟', cultivationMax: 1500, attributeLimits: { spirit: 170, body: 115, magic: 115 } },
    { id: 'qi_refining_3', name: '炼气期 三层', desc: '灵气充盈，即将突破', cultivationMax: 2000, attributeLimits: { spirit: 190, body: 130, magic: 130 } },
    { id: 'qi_refining_4', name: '炼气期 四层', desc: '灵气汇聚，修为渐深', cultivationMax: 2500, attributeLimits: { spirit: 210, body: 145, magic: 145 } },
    { id: 'qi_refining_5', name: '炼气期 五层', desc: '灵气运转，渐入佳境', cultivationMax: 3000, attributeLimits: { spirit: 230, body: 160, magic: 160 } },
    { id: 'qi_refining_6', name: '炼气期 六层', desc: '灵气充盈，修为精进', cultivationMax: 3500, attributeLimits: { spirit: 250, body: 175, magic: 175 } },
    { id: 'qi_refining_7', name: '炼气期 七层', desc: '灵气流转，感悟加深', cultivationMax: 4000, attributeLimits: { spirit: 270, body: 190, magic: 190 } },
    { id: 'qi_refining_8', name: '炼气期 八层', desc: '灵气汇聚，即将圆满', cultivationMax: 4500, attributeLimits: { spirit: 290, body: 205, magic: 205 } },
    { id: 'qi_refining_9', name: '炼气期 九层', desc: '灵气充盈，接近突破', cultivationMax: 5000, attributeLimits: { spirit: 310, body: 220, magic: 220 } },
    { id: 'qi_refining_10', name: '炼气期 十层', desc: '炼气圆满，准备筑基', cultivationMax: 5500, attributeLimits: { spirit: 330, body: 235, magic: 235 } },
    
    // 筑基期（1-10层）
    { id: 'foundation_1', name: '筑基期 一层', desc: '筑下仙基，脱胎换骨', cultivationMax: 8000, attributeLimits: { spirit: 400, body: 300, magic: 300 } },
    { id: 'foundation_2', name: '筑基期 二层', desc: '根基稳固，修为精进', cultivationMax: 10000, attributeLimits: { spirit: 430, body: 330, magic: 330 } },
    { id: 'foundation_3', name: '筑基期 三层', desc: '根基渐深，法力提升', cultivationMax: 12000, attributeLimits: { spirit: 460, body: 360, magic: 360 } },
    { id: 'foundation_4', name: '筑基期 四层', desc: '根基稳固，修为大增', cultivationMax: 14000, attributeLimits: { spirit: 490, body: 390, magic: 390 } },
    { id: 'foundation_5', name: '筑基期 五层', desc: '根基深厚，法力精进', cultivationMax: 16000, attributeLimits: { spirit: 520, body: 420, magic: 420 } },
    { id: 'foundation_6', name: '筑基期 六层', desc: '根基稳固，修为提升', cultivationMax: 18000, attributeLimits: { spirit: 550, body: 450, magic: 450 } },
    { id: 'foundation_7', name: '筑基期 七层', desc: '根基渐深，法力大增', cultivationMax: 20000, attributeLimits: { spirit: 580, body: 480, magic: 480 } },
    { id: 'foundation_8', name: '筑基期 八层', desc: '根基稳固，修为精进', cultivationMax: 22000, attributeLimits: { spirit: 610, body: 510, magic: 510 } },
    { id: 'foundation_9', name: '筑基期 九层', desc: '根基深厚，接近圆满', cultivationMax: 24000, attributeLimits: { spirit: 640, body: 540, magic: 540 } },
    { id: 'foundation_10', name: '筑基期 十层', desc: '筑基圆满，准备结丹', cultivationMax: 26000, attributeLimits: { spirit: 670, body: 570, magic: 570 } },
    
    // 金丹期（1-10层）
    { id: 'golden_core_1', name: '金丹期 一层', desc: '凝聚金丹，法力大增', cultivationMax: 40000, attributeLimits: { spirit: 800, body: 700, magic: 700 } },
    { id: 'golden_core_2', name: '金丹期 二层', desc: '金丹稳固，神通初显', cultivationMax: 50000, attributeLimits: { spirit: 850, body: 750, magic: 750 } },
    { id: 'golden_core_3', name: '金丹期 三层', desc: '金丹渐深，法力提升', cultivationMax: 60000, attributeLimits: { spirit: 900, body: 800, magic: 800 } },
    { id: 'golden_core_4', name: '金丹期 四层', desc: '金丹稳固，修为大增', cultivationMax: 70000, attributeLimits: { spirit: 950, body: 850, magic: 850 } },
    { id: 'golden_core_5', name: '金丹期 五层', desc: '金丹深厚，法力精进', cultivationMax: 80000, attributeLimits: { spirit: 1000, body: 900, magic: 900 } },
    { id: 'golden_core_6', name: '金丹期 六层', desc: '金丹稳固，修为提升', cultivationMax: 90000, attributeLimits: { spirit: 1050, body: 950, magic: 950 } },
    { id: 'golden_core_7', name: '金丹期 七层', desc: '金丹渐深，法力大增', cultivationMax: 100000, attributeLimits: { spirit: 1100, body: 1000, magic: 1000 } },
    { id: 'golden_core_8', name: '金丹期 八层', desc: '金丹稳固，修为精进', cultivationMax: 110000, attributeLimits: { spirit: 1150, body: 1050, magic: 1050 } },
    { id: 'golden_core_9', name: '金丹期 九层', desc: '金丹深厚，接近圆满', cultivationMax: 120000, attributeLimits: { spirit: 1200, body: 1100, magic: 1100 } },
    { id: 'golden_core_10', name: '金丹期 十层', desc: '金丹圆满，准备化婴', cultivationMax: 130000, attributeLimits: { spirit: 1250, body: 1150, magic: 1150 } },
    
    // 元婴期（1-10层）
    { id: 'infant_soul_1', name: '元婴期 一层', desc: '元婴初成，神识大增', cultivationMax: 200000, attributeLimits: { spirit: 1500, body: 1400, magic: 1400 } },
    { id: 'infant_soul_2', name: '元婴期 二层', desc: '元婴成长，法力无边', cultivationMax: 250000, attributeLimits: { spirit: 1600, body: 1500, magic: 1500 } },
    { id: 'infant_soul_3', name: '元婴期 三层', desc: '元婴渐深，神识提升', cultivationMax: 300000, attributeLimits: { spirit: 1700, body: 1600, magic: 1600 } },
    { id: 'infant_soul_4', name: '元婴期 四层', desc: '元婴稳固，法力大增', cultivationMax: 350000, attributeLimits: { spirit: 1800, body: 1700, magic: 1700 } },
    { id: 'infant_soul_5', name: '元婴期 五层', desc: '元婴深厚，神识精进', cultivationMax: 400000, attributeLimits: { spirit: 1900, body: 1800, magic: 1800 } },
    { id: 'infant_soul_6', name: '元婴期 六层', desc: '元婴稳固，法力提升', cultivationMax: 450000, attributeLimits: { spirit: 2000, body: 1900, magic: 1900 } },
    { id: 'infant_soul_7', name: '元婴期 七层', desc: '元婴渐深，神识大增', cultivationMax: 500000, attributeLimits: { spirit: 2100, body: 2000, magic: 2000 } },
    { id: 'infant_soul_8', name: '元婴期 八层', desc: '元婴稳固，法力精进', cultivationMax: 550000, attributeLimits: { spirit: 2200, body: 2100, magic: 2100 } },
    { id: 'infant_soul_9', name: '元婴期 九层', desc: '元婴深厚，接近圆满', cultivationMax: 600000, attributeLimits: { spirit: 2300, body: 2200, magic: 2200 } },
    { id: 'infant_soul_10', name: '元婴期 十层', desc: '元婴圆满，准备化神', cultivationMax: 650000, attributeLimits: { spirit: 2400, body: 2300, magic: 2300 } },
    
    // 化神期（1-10层）
    { id: 'deity_transformation_1', name: '化神期 一层', desc: '化神成功，超凡入圣', cultivationMax: 1000000, attributeLimits: { spirit: 2800, body: 2700, magic: 2700 } },
    { id: 'deity_transformation_2', name: '化神期 二层', desc: '神威初显，天地震动', cultivationMax: 1200000, attributeLimits: { spirit: 3000, body: 2900, magic: 2900 } },
    { id: 'deity_transformation_3', name: '化神期 三层', desc: '化神渐深，神威提升', cultivationMax: 1400000, attributeLimits: { spirit: 3200, body: 3100, magic: 3100 } },
    { id: 'deity_transformation_4', name: '化神期 四层', desc: '化神稳固，法力大增', cultivationMax: 1600000, attributeLimits: { spirit: 3400, body: 3300, magic: 3300 } },
    { id: 'deity_transformation_5', name: '化神期 五层', desc: '化神深厚，神威精进', cultivationMax: 1800000, attributeLimits: { spirit: 3600, body: 3500, magic: 3500 } },
    { id: 'deity_transformation_6', name: '化神期 六层', desc: '化神稳固，法力提升', cultivationMax: 2000000, attributeLimits: { spirit: 3800, body: 3700, magic: 3700 } },
    { id: 'deity_transformation_7', name: '化神期 七层', desc: '化神渐深，神威大增', cultivationMax: 2200000, attributeLimits: { spirit: 4000, body: 3900, magic: 3900 } },
    { id: 'deity_transformation_8', name: '化神期 八层', desc: '化神稳固，法力精进', cultivationMax: 2400000, attributeLimits: { spirit: 4200, body: 4100, magic: 4100 } },
    { id: 'deity_transformation_9', name: '化神期 九层', desc: '化神深厚，接近圆满', cultivationMax: 2600000, attributeLimits: { spirit: 4400, body: 4300, magic: 4300 } },
    { id: 'deity_transformation_10', name: '化神期 十层', desc: '化神圆满，接近飞升', cultivationMax: 2800000, attributeLimits: { spirit: 4600, body: 4500, magic: 4500 } }
];

// 获取境界数据
function getRealmData(realmId) {
    return REALMS_DATA.find(r => r.id === realmId) || REALMS_DATA[0];
}

// 获取下一个境界
function getNextRealm(realmId) {
    const currentIndex = REALMS_DATA.findIndex(r => r.id === realmId);
    if (currentIndex >= 0 && currentIndex < REALMS_DATA.length - 1) {
        return REALMS_DATA[currentIndex + 1];
    }
    return null; // 已是最高境界
}
