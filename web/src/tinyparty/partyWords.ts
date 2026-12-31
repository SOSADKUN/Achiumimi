const en={
 wait:'Waiting…',skip:'Skip',energy:'+1 energy',aim:'Pick a target',match:'Match the level',rematch:'Rematch',upNext:'Next game',settings:'Game settings',
 steps:{poker:[['Deal','Five cards'],['Swap','Tap cards once'],['Show','Best hand wins']],rps:[['Rock','Beats scissors'],['Paper','Beats rock'],['Scissors','Beats paper']],stones:[['Toss','Red bag first'],['Collect','Tap numbered bags'],['Catch','Red before time']],lat:[['Palm up','Or…'],['Palm down','Pick a side'],['Minority','Scores a point']]},
 games:'Games',pick:'Pick a game',shop:'Character shop',random:'Spin the wheel',rounds:'Games',final:'Final ×2',play:'Play',next:'Next',results:'Results',total:'Total',points:'Points',rank:'Rank',overall:'Standings',champion:'Champion',restart:'New series',tie:'Draw!',game:'Game',bonus:'stars earned',
 names:{clap:'Clap Clash',poker:'Poker',rps:'Rock Paper Scissors',stones:'Batu Seremban',lat:'Lat Tali Lat',random:'Spin the wheel'},
 tips:{clap:'Charge, aim or match the attack level to block. Last one standing wins.',poker:'Five-card draw. Tap cards to swap once. The strongest hand wins.',rps:'Three throws. Earn one win per rival you beat. Most wins takes the game.',stones:'Toss the red bag. Tap the numbered bags, then catch red before time runs out. Five tries.',lat:'Pick palm up or down. The smaller group gets one point. Five throws.',random:'Spin before each game. No repeats in a row.'},
 hand:['High card','One pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'],
 moves:['Rock','Paper','Scissors','Palm up','Palm down'],swap:'Swap',hold:'Keep all',wins:'Wins',toss:'Toss',catch:'Catch!',missed:'Dropped!',caught:'Caught!',need:'3+ players',
 buddy:'New buddy',base:'Original',outfits:['Sun King','Berry Chef','Sea Captain','Starlight'],buy:'Unlock',wear:'Equip',wearing:'Equipped',short:'More stars needed',gift:'100 starter stars · +20 per game · saved on this device',storage:'Storage unavailable. This session only.',payout:'1,000 each · ties share points',close:'Close'
};
export type Copy=typeof en;
export const partyWords:Record<'en'|'zh'|'ms',Copy>={
 en,
 zh:{
 wait:'等待中…',skip:'跳过',energy:'能量 +1',aim:'选择目标',match:'挡住同级攻击',rematch:'再战',upNext:'下个游戏',settings:'游戏设置',
 steps:{poker:[['发牌','五张手牌'],['换牌','点选后换一次'],['开牌','牌型最大获胜']],rps:[['石头','赢剪刀'],['布','赢石头'],['剪刀','赢布']],stones:[['抛起','先抛红沙包'],['拾取','点有数字的沙包'],['接住','时间内接住红沙包']],lat:[['手心','或是…'],['手背','选择一面'],['少数派','每人得一分']]},
 games:'游戏',pick:'选择游戏',shop:'角色商店',random:'随机转盘',rounds:'局数',final:'末局 ×2',play:'开始',next:'下一局',results:'本局排名',total:'总分',points:'积分',rank:'排名',overall:'总排名',champion:'总冠军',restart:'新一场',tie:'平局！',game:'局',bonus:'颗星星',
 names:{clap:'拍手充能',poker:'Poker 换牌',rps:'剪刀石头布',stones:'Batu Seremban',lat:'Lat Tali Lat',random:'随机转盘'},
 tips:{clap:'蓄力、瞄准或用同级防御挡下攻击。最后存活者获胜。',poker:'五张牌，点选要换的牌。只能换一次，牌型最大者获胜。',rps:'共三轮。每赢一位对手得一分，累计最高者获胜。',stones:'抛起红沙包，点完有数字的沙包，倒计时结束前接住红沙包。共五次。',lat:'选手心或手背。人数较少的一方得一分，共五轮。',random:'每局转一次，连续两局不会抽到相同游戏。'},
 hand:['高牌','一对','两对','三条','顺子','同花','葫芦','四条','同花顺'],moves:['石头','布','剪刀','手心','手背'],swap:'换牌',hold:'保留全部',wins:'胜场',toss:'抛起',catch:'接住！',missed:'掉了！',caught:'接到了！',need:'至少 3 人',
 buddy:'新角色',base:'原版',outfits:['太阳国王','莓果大厨','海盗船长','星光派对'],buy:'解锁',wear:'穿上',wearing:'已穿戴',short:'星星不足',gift:'初始 100 星 · 每局 +20 星 · 本机保存',storage:'无法保存，仅本次有效。',payout:'每人 1,000 分起 · 同名次平分',close:'关闭'
 },
 ms:{
 wait:'Tunggu…',skip:'Langkau',energy:'Tenaga +1',aim:'Pilih sasaran',match:'Sekat tahap sama',rematch:'Main lagi',upNext:'Seterusnya',settings:'Tetapan',
 steps:{poker:[['Agih','Lima kad'],['Tukar','Pilih sekali'],['Buka','Terbaik menang']],rps:[['Batu','Kalahkan gunting'],['Kertas','Kalahkan batu'],['Gunting','Kalahkan kertas']],stones:[['Lambung','Batu merah'],['Kutip','Batu bernombor'],['Sambut','Sebelum tamat']],lat:[['Tapak','Atau…'],['Belakang','Pilih satu'],['Minoriti','Dapat satu mata']]},
 games:'Permainan',pick:'Pilih permainan',shop:'Kedai watak',random:'Putar roda',rounds:'Pusingan',final:'Akhir ×2',play:'Main',next:'Seterusnya',results:'Keputusan',total:'Jumlah',points:'Mata',rank:'Tempat',overall:'Kedudukan',champion:'Juara',restart:'Siri baharu',tie:'Seri!',game:'Pusingan',bonus:'bintang',
 names:{clap:'Clap Clash',poker:'Poker',rps:'Batu Kertas Gunting',stones:'Batu Seremban',lat:'Lat Tali Lat',random:'Putar roda'},
 tips:{clap:'Cas, sasar atau sekat tahap yang sama. Pemain terakhir menang.',poker:'Lima kad. Pilih kad untuk ditukar sekali. Kombinasi terbaik menang.',rps:'Tiga kali. Satu mata bagi setiap lawan yang ditewaskan. Mata tertinggi menang.',stones:'Lambung batu merah. Kutip batu bernombor dan sambut merah sebelum masa habis. Lima cubaan.',lat:'Pilih tapak atau belakang tangan. Kumpulan kecil dapat satu mata. Lima kali.',random:'Putar setiap pusingan tanpa ulangan berturut-turut.'},
 hand:['Kad tinggi','Sepasang','Dua pasang','Tiga sama','Straight','Flush','Full house','Empat sama','Straight flush'],moves:['Batu','Kertas','Gunting','Tapak','Belakang'],swap:'Tukar',hold:'Simpan semua',wins:'Menang',toss:'Lambung',catch:'Sambut!',missed:'Jatuh!',caught:'Dapat!',need:'3+ pemain',
 buddy:'Watak baharu',base:'Asal',outfits:['Raja Suria','Cef Beri','Kapten Laut','Cahaya Bintang'],buy:'Buka',wear:'Pakai',wearing:'Dipakai',short:'Bintang tak cukup',gift:'100 bintang awal · +20 setiap permainan · simpan di sini',storage:'Simpanan gagal. Sesi ini sahaja.',payout:'1,000 setiap pemain · seri kongsi mata',close:'Tutup'
 }
};
