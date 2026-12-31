# TinyParty · 角色與皮膚

原版 original 採用四種畫風。Muaji 是帶毛絨質感的白腰倉鼠，Mimi 保留平塗動畫橘貓，Kai 是蠟筆鴨，Lulu 是網點漫畫兔。選角、入場與勝利立繪由 Stage.tsx 的 Hero 顯示。待機、出招與商店試穿使用 Actor。已穿戴的節慶造型會沿用 Actor 的配件圖層。

## 美術分層

| 圖層 | 檔案或元件 | 美術規格 |
|---|---|---|
| 場景 | public/tinyparty/{canteen,cloud,garden,sunset}.webp | 橫幅全景，直屏會裁左右，中央保留對戰空間 |
| 桌椅 | src/tinyparty/Scene.tsx | 食堂以 PartyArt.css 裁切木桌前景，其他場景使用 Chair 和 Table |
| 角色 | public/tinyparty/{muaji,mimi,kai,lulu,kopi,kaya}.webp | 透明底，對齊 240 × 224 座標。Muaji、Kopi 和 Kaya 出招用對應的 -play.webp |
| 表情和配件 | src/tinyparty/Actor.tsx | MimiFace 分層繪製貓咪表情。其餘角色使用 eyes 座標定位眨眼和受擊特效，出招時另外疊上手勢 |
| 手勢 | Gesture、Paw | 160 × 108 座標。第一人稱開啟 pov，延長手臂直到螢幕下緣 |
| 全身立繪 | public/tinyparty/stage-{muaji,mimi,kai,lulu,kopi,kaya}.webp | 透明正方形，眼神特寫的裁切位置由 Rush.css 的 .rush-eye 控制 |
| 教學 | public/tinyparty/stage-duel-{cat,ham}.webp 和 stage-{poker,rps,lat,stones}.webp | Clap Clash 使用所選地圖。其他遊戲有各自的橫版背景。規則、計時與標題均為獨立元件 |
| 全屏轉場 | src/tinyparty/Stage.tsx、src/pages/Rush.css、StageScreens.css | 立繪、轉盤與教學。screenprint.webp 是可重複平鋪的顆粒紋理 |
| 動態 | src/pages/TinyParty.css、ClapClash.css、PartyArt.css | 進場、眨眼、拍手、受擊及勝利分開控制。尊重系統的減少動態偏好，可在設定調整 |

角色各自保留原本的材質和筆觸。以同一桌的比例、落座位置和手勢可讀性來校對不同畫風。手掌和表情需要在手機直屏的七名對手同場時仍能辨認。

## 新增一種畫風

1. 在 Actor.tsx 的 skins 加入一組 Body 和 Hands。Body 接收 kind、pose 和 level。Hands 接收相同資料以及可選的 pov。若沿用目前手勢，Hands 可直接用 Gesture。
2. Body 需包含角色自己的表情、手勢和配件。動作至少涵蓋 idle、smug、ready、clap、charge、attack、block、clink、hurt、joy、out。攻擊有五級，防禦有四級。
3. 把每個座位的皮膚名稱傳入 ClapClash 的 skinsBySeat。0 是本機玩家，其餘沿用原本的座位 ID。移除機器人後 ID 可能不連續。未指定時使用 original。
4. 商店在 Arcade.tsx。四隻原始角色可以解鎖 festival 配件，水獺 Kopi 和小龜 Kaya 是另外解鎖的角色。衣櫃、星星與偏好角色存在 localStorage 的 tinyparty.closet.v1。每局獎勵 20 星，不使用現金或房間積分。
5. 遊戲規則由 src/tinyparty/game.ts 負責。皮膚只能改變呈現方式，不能影響能量、傷害、選擇時間或出招結果。

## 遊戲與結算

遊戲選單提供 Clap Clash、Poker 五張換牌、剪刀石頭布、Batu Seremban 和 Lat Tali Lat。後兩種是為手機改編的派對玩法。Lat Tali Lat 至少三人。隨機轉盤依實際人數抽選，避開上一局。

每人以 1,000 分入場，累計分數只留在本次房間。選 3、5、10 局或無限局。第一局結算後固定座位，直到有限局的系列結束或離開房間。中間可切換遊戲。party.ts 定義各名次分配。同名次合併平分，零頭按局數輪替，合計為零。Clap Clash 依存活回合排名，Poker 以牌型及踢腳牌比較，其他玩法依當局得分排列。

## 本機驗證

在 web 目錄使用 Node 22.19 或相容版本。

```powershell
npm.cmd run build
node --experimental-strip-types tests/tinyparty.test.mjs
node --experimental-strip-types tests/party.test.mjs
npm.cmd test
```

用 Vite 啟動本機網站後，在另一個終端執行下列指令。Windows 預設使用 Edge，其他平台使用 Playwright Chromium。可用 PARTY_BROWSER 指定已安裝的瀏覽器通道。

```powershell
$env:PARTY_URL='http://127.0.0.1:5186/TinyParty'
$env:PARTY_SHOTS='review/tinyparty'
node tests/tinyparty.e2e.mjs
node tests/arcade.e2e.mjs
```

房間網址記錄房號、地圖和座位數。重新開啟網址會建立獨立的本機對局。測試涵蓋建立與加入、座位增減、切換房間、選擇對手、勝負、重玩，以及英中馬來文操作。

## 本版使用的插畫生成提示

保留原始英文提示供美術迭代參考。成品路徑見上方分層表。原圖拆分後由 SVG 加入表情和動態手勢。食堂和角色以使用者提供的混合畫風食堂圖片作為參考。bodies 只沿用 Mimi。

### bodies

Produce an animation asset PNG spritesheet on a fully transparent background, SQUARE 1:1 sheet in exact 2 columns x 2 rows with four separate hand inked and cel colored front-facing game character busts like the reference, rich deep plum variable ink outlines, warm flat fills with bits of cel shading in purple shadows and hints of grain. IMPORTANT these are base layers for digital puppets. ALL FOUR MUST HAVE COMPLETELY BLANK FACE AREA: omit eyes, eyebrows, mouth, beak, nose and ALL facial features because they are separate animation layers. Omit arms and paws, no held props. Face area is large, plain and featureless. Include ears. No feet. Each drawing has a huge wide head and tiny upper torso cutoff at bottom of chest for seating behind a table. Nearly square aspect in each cell, aligned horizontally and vertically, with clear gutters between sprites. Top LEFT: extremely wide faced golden brown hamster with two round pink ears, massive protruding cream cheek pouches and white band around belly. Top RIGHT: orange ginger tabby cat with pointy triangular pink ears, 3 forehead stripes, whiskers, pale muzzle and coral neckerchief. Bottom LEFT: yellow baby duck with round yellow head, 3 tufted feathers, no bill. Bottom RIGHT: lavender bunny with one bent ear and one upright ear with pink inside. Blank heads are deliberate, NO eyes or mouths anywhere. Avoid text, lines between images, drop shadows, backgrounds.

### canteen

Edit this provided game illustration into the clean background plate for the same game, exact same wide 16:9 image and camera. Remove ALL the text, game UI and their cream-white paint swatches, the animals, ALL three animal characters, and the crossed purple arms, and all sketch effects. No new characters, letters, graphics. Keep the exact photorealistic sunlit nostalgic Malaysian school canteen including big glossy honey coloured table across the full width in foreground. Reconstruct the empty wooden tabletop with the far edge at 60 percent down from top of frame. Retain three wooden vintage classroom chairs evenly spaced facing viewer (their backs reach 44% of frame height). Keep enamel flower mug at bottom left, seed bowl, a couple sunflower seeds and condensation on iced tea with straw at far right, glints of sun, afternoon shadows. Left louvered windows bright with tropical banana leaves, muted mint green plaster walls with clock, drink poster, little tables in background, warm slightly soft focus. All the same, except no UI or characters. Edge to edge background for a playable game, extremely faithful to the supplied background.

### muaji / muaji-play / kai / lulu

Use this exact supplied image as art source. Make a transparent square 2-by-2 game sprite sheet of four isolated character illustrations. Each must be a separate WAIST-UP portrait, front view, bottom cut straight at waist, like when sitting behind table. NO objects other than the characters, no chairs, no text, no outlines around cutouts. Each sprite well centered in its quarter with fully transparent padding 5 percent all around it, ample empty gaps separating all four. Keep the DIFFERENT art styles, very important!
TOP LEFT: EXACT COPY of the 3D HAMSTER Muaji from the centre, exactly the same smirking sideways half-closed eyes with buck teeth, puffy orange brown velvety fur, enormous smooth cream cheeks and small PINK PAWS clasping a striped sunflower seed, pink round ears, white lower torso, golden light from upper left. 3D tactile chubby plush. 
TOP RIGHT: EXACT COPY of the 2D yellow DUCK Kai from right, spread wings raised laughing and blushing. Scruffy wax CRAYON scribbles, thick rough navy-blue sketch line, orange beak, enthusiastic smile, preserve white paper showing through yellow crayon WITHIN silhouette, solid filled body, outside transparent. 
BOTTOM LEFT: A mischievous pale lavender BUNNY Lulu to match the lavender foreground paws. Unique 1960s retro pop comic book screenprint, ink purple hand-drawn outline, very visible violet HALFTONE dots for shadows and off-white paper highlights, cheeky unimpressed sharp half-lidded eyes with side eye, beautiful long rabbit ears with one floppy bent down sideways, pink nose and crossed forepaws, small white muzzle. Distinct from crayon duck and 3D hamster. 
BOTTOM RIGHT: EXACT duplicate of upper left hamster in 3D but WITHOUT PAWS and sunflower seed, maintain identical face and body, small smile. All 4 separate, even 2x2 grid on transparent background. No frame or guides.

### cloud

Wide 16:9 full bleed 2D environment background painting for an original mischievous hand-drawn cartoon party game. Soft cel-shaded shapes, dappled gouache grain, appealing slightly wobbly purple ink contours, candy pastel storybook colors, luminous warmth, atmospheric perspective, clean and graphic. Like a lovingly inked Saturday morning cartoon animation background. Empty landscape, no characters, NO table, NO chairs, NO typography, NO interfaces. Composition: open calm bright uncluttered center (the middle 60% will be covered by animated players), playful detail framing edges. Horizon midway up. Cloud Kingdom. Beautiful bright turquoise to pale lavender blue sky, huge fluffy cumulus cloud banks like cotton candy with lilac shadows, floating grassy islands with tiny windmill and flags on left edge, a distant curved pastel rainbow in upper right with floating rocks and a small star-topped castle island at right. Low foreground of rolling cloud puffs, glints, gold stars. A few tiny streamers.

### garden

Wide 16:9 full bleed 2D environment background painting for an original mischievous hand-drawn cartoon party game. Soft cel-shaded shapes, dappled gouache grain, appealing slightly wobbly purple ink contours, candy pastel storybook colors, luminous warmth, atmospheric perspective, clean and graphic. Like a lovingly inked Saturday morning cartoon animation background. Empty landscape, no characters, NO table, NO chairs, NO typography, NO interfaces. Composition: open calm bright uncluttered center (the middle 60% will be covered by animated players), playful detail framing edges. Horizon midway up. Secret Garden. Deep leafy oak branches frame a warm sunny glade with shafts of golden light, distant pale grassy meadow. Charming tiny crooked wooden tree house built into the huge tree at the left edge. Huge coral and yellow flowers and red mushrooms and lush foliage at the bottom corners, little butterflies. Mint greens.

### sunset

Wide 16:9 full bleed 2D environment background painting for an original mischievous hand-drawn cartoon party game. Soft cel-shaded shapes, dappled gouache grain, appealing slightly wobbly purple ink contours, candy pastel storybook colors, luminous warmth, atmospheric perspective, clean and graphic. Like a lovingly inked Saturday morning cartoon animation background. Empty landscape, no characters, NO table, NO chairs, NO typography, NO interfaces. Composition: open calm bright uncluttered center (the middle 60% will be covered by animated players), playful detail framing edges. Horizon midway up. Sunset Beach. Sunset apricot coral pink skies, distant lavender silhouettes of little tropical islands, glowing buttery setting sun right of center reflecting in turquoise ocean, gentle turquoise sea foam waves rolling over peach sand, big curling palms lean in from corners, distant gulls, seashells, tiny sailboat.

### kopi / kopi-play / kaya / kaya-play

Original 2x2 character sprite sheet for a cheeky Malaysian school party game. SQUARE 1:1 canvas, transparent background. EXACTLY FOUR separate individual waist-up portraits in equally sized quadrants 2 columns and 2 rows with NO text, no chairs, no table, no frame, no effects, no shadow or ground. Each centered, occupying 84% of its own square cell. Clear fully transparent gutters between sprites, NOTHING touches its neighbors. Straight horizontal cut at the waist. Both characters have adorable extremely mischievous sideways half-lidded eyes, thick playful dark eyebrows, small cheek blush, bold distinctive silhouettes. Facing forward, large round heads 70% height of portrait and torso 30%. Beautiful crisp game-ready illustration.
TOP LEFT: Kopi, cute plump chocolate brown Asian river otter with a tan muzzle, round little ears, shiny dark nose, chunky whiskers, a toothy smug smirk, bright coral neckerchief, small cocoa paws hugging a clear plastic takeaway bag of iced coffee tied with red string. Hand-inked animation cel look, dark brown line weight and textured brush painted highlights, warm colors.
TOP RIGHT: EXACTLY SAME otter face, expression, scarf, torso and scale, but NO coffee, no paws or arms visible at all, just the head and torso so animated arms can be added later.
BOTTOM LEFT: Kaya, cute baby jade green turtle with chubby lime cheeks, little dots on forehead, mischievous side eye grinning with tongue slightly out, mint green flippers resting in front like parked on a table, brown turtle shell seen at edges and pale yellow belly, tiny folded pandan leaf on head. Beautiful tactile handmade stop motion clay and felt style, volumetric soft highlights, realistic handmade toy texture, golden key light, defined contrast shadows.
BOTTOM RIGHT: EXACTLY SAME turtle face, expression, leaf and torso as bottom left but NO flippers or paws visible so animated arms can be added later. Only character cutouts, no white outlines, no additional elements.
