const en={
 kopi:'Kopi first. Chaos next.',kaya:'Slow? Watch this.' ,
 create:'Create Room',join:'Join Room',how:'How to Play',local:'Local play with bots',home:'Home',back:'Back',full:'Fullscreen',sound:'Sound',
 cloud:'Cloud Kingdom',garden:'Secret Garden',sunset:'Sunset Beach',players:'Players',map:'Pick a map',choose:'Choose your buddy',name:'Nickname',you:'You',
 settings:'Settings',motion:'Animations',won:'You win!',canteen:'School Canteen',muaji:'Looks harmless. Big mistake.',mimi:'Zero regrets.',kai:'Chaos is a lifestyle.',lulu:'Probably judging you.',
 link:'Room link',copy:'Copy link',copied:'Copied!',paste:'Paste a room link',invalid:'Enter a valid TinyParty link.',room:'Room',seat:'Take a seat',start:'Start Game',bot:'Bot',
 add:'Add bot',remove:'Remove bot',fill:'Fill seats',leave:'Leave',tap:'Tap a buddy to react',ready:'Ready',round:'Round',again:'Play again',exit:'Back to room',watch:'Spectating',win:'wins!',sudden:'Sudden death!',out:'Out',
 idle:'Idle',joy:'Celebrate',charge:'Charge',attack:'Attack',block:'Block',gain:'Energy',target:'Target',level:'Level',select:'Pick a move!',go:'CLAP!',hit:'BAM!',stop:'CLINK!',miss:'WHOOSH!',max:'Max',
 guide:['Gain 1 energy, up to 5. No move selected? You charge.','Pick a level and tap a rival. A hit costs them 1 heart. You spend the level in energy, even if blocked.','Match the attack level exactly. Level 5 can’t be blocked.'],
 rules:'Choose together. Ready cuts the timer to 3 seconds. Last one standing wins!'
};
export type Words=typeof en;
export const words:Record<'en'|'zh'|'ms',Words>={
 en,zh:{
 kopi:'咖啡在手，天下我有。',kaya:'谁说我慢？' ,
 create:'创建房间',join:'加入房间',how:'玩法说明',local:'本机对战 · 机器人',home:'首页',back:'返回',full:'全屏',sound:'音效',
 cloud:'云朵王国',garden:'秘密花园',sunset:'落日海滩',players:'人数',map:'选择地图',choose:'选择你的伙伴',name:'昵称',you:'你',
 settings:'设置',motion:'动画',won:'你赢了！',canteen:'校园食堂',muaji:'一脸无辜，满肚子坏水。',mimi:'从不后悔。',kai:'捣蛋就是生活。',lulu:'大概在嫌弃你。',
 link:'房间链接',copy:'复制链接',copied:'已复制！',paste:'粘贴房间链接',invalid:'请输入有效的 TinyParty 链接。',room:'房间',seat:'入座',start:'开始游戏',bot:'机器人',
 add:'加入机器人',remove:'移除机器人',fill:'补满座位',leave:'离开',tap:'点一下伙伴，看它的反应',ready:'准备',round:'回合',again:'再玩一次',exit:'返回房间',watch:'观战中',win:'获胜！',sudden:'突然死亡赛！',out:'出局',
 idle:'待机',joy:'庆祝',charge:'蓄力',attack:'攻击',block:'防御',gain:'能量',target:'目标',level:'等级',select:'选择行动！',go:'拍手！',hit:'砰！',stop:'挡住了！',miss:'咻！',max:'已满',
 guide:['增加 1 点能量，上限 5 点。超时默认蓄力。','选择等级，点击对手。命中扣 1 颗心。即使被挡下，也要消耗相应等级的能量。','只能挡下同等级的攻击。5 级攻击无法防御。'],
 rules:'大家同时行动。按准备就进入最后 3 秒。最后存活的玩家获胜！'
 },ms:{
 kopi:'Kopi dulu, kecoh kemudian.',kaya:'Siapa kata saya lambat?' ,
 create:'Cipta bilik',join:'Sertai bilik',how:'Cara bermain',local:'Main setempat dengan bot',home:'Utama',back:'Kembali',full:'Skrin penuh',sound:'Bunyi',
 cloud:'Kerajaan Awan',garden:'Taman Rahsia',sunset:'Pantai Senja',players:'Pemain',map:'Pilih peta',choose:'Pilih watak',name:'Nama panggilan',you:'Anda',
 settings:'Tetapan',motion:'Animasi',won:'Anda menang!',canteen:'Kantin Sekolah',muaji:'Nampak baik saja.',mimi:'Tak pernah menyesal.',kai:'Kecoh setiap hari.',lulu:'Asyik menilai anda.',
 link:'Pautan bilik',copy:'Salin pautan',copied:'Disalin!',paste:'Tampal pautan bilik',invalid:'Masukkan pautan TinyParty yang sah.',room:'Bilik',seat:'Ambil tempat',start:'Mula bermain',bot:'Bot',
 add:'Tambah bot',remove:'Buang bot',fill:'Isi tempat',leave:'Keluar',tap:'Sentuh watak untuk reaksi',ready:'Sedia',round:'Pusingan',again:'Main lagi',exit:'Ke bilik',watch:'Menonton',win:'menang!',sudden:'Penentuan akhir!',out:'Tersingkir',
 idle:'Rehat',joy:'Raikan',charge:'Cas',attack:'Serang',block:'Sekat',gain:'Tenaga',target:'Sasaran',level:'Tahap',select:'Pilih tindakan!',go:'TEPUK!',hit:'BAM!',stop:'KLINK!',miss:'WUSSH!',max:'Penuh',
 guide:['Tambah 1 tenaga hingga 5. Cas automatik jika masa tamat.','Pilih tahap dan sentuh lawan. Tolak 1 nyawa jika kena. Tenaga ikut tahap walaupun disekat.','Sekat serangan tahap sama sahaja. Tahap 5 tidak boleh disekat.'],
 rules:'Bertindak serentak. Sedia memendekkan masa ke 3 saat. Pemain terakhir menang!'
 }
};
