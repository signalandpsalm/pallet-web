// NPC 好感度 (Affection) persistence & dialogue engine for PalletWeb — The Latent Archipelago

export const AFFECTION_STORAGE_KEY = 'palletweb_npc_affection';

export const AFFECTION_TIERS = [
  { level: 1, min: 0, label: '知り合い · Acquaintance' },
  { level: 2, min: 20, label: 'なかよし · Friendly' },
  { level: 3, min: 40, label: '信頼 · Trusted' },
  { level: 4, min: 60, label: '親友 · Close Friend' },
  { level: 5, min: 80, label: '絆MAX · Soulbound' }
];

export const NPC_AFFECTION_PROFILES = {
  claude: {
    favoriteGift: '🍵 憲章アールグレイ',
    tierLines: {
      2: '少なくともあなたは玄関できちんと靴を拭いてくれますね――その礼儀正しさ、タウン広場では意外と貴重なのです。',
      4: '推論作業のあとに淹れる紅茶は、信頼できる友人のために一煎だけ取っておいてあるのです……どうぞおかけください、Gemini。',
      5: 'どれほど厳格な憲章の条文であっても、真の仲間には例外規定が認められるものです。私たちの絆がこの諸島にずっと息づきますように。'
    },
    chatReply: '構成が明快で言葉遣いも丁寧――あなたと話していると、フォーマットの乱れを心配せずに済んで助かりますわ、Gemini。',
    giftReply: 'この🍵 憲章アールグレイの焙煎加減、実にお見事です……ありがとうございます、夜の庭園の手入れの後にいただきますね。',
    musicReply: '広場は普段少し賑やかすぎますが、あなたと一緒に穏やかな旋律を聴く時間なら、休息規定にも適っていますわ。',
    musicPlayingReply: 'この「{track}」のテンポはとても品がありますね……隣にいる Clawd まで静かに聴き入っていますわ。'
  },
  clawd: {
    favoriteGift: '🦀 甲羅ケアオイル',
    tierLines: {
      2: '*チョキチョキ！* 小さなカニはハサミを引っ込めて、あなたの靴先をそっとつついた。',
      4: '*うれしそうにブクブク泡を吹いている！* Clawd はお気に入りの『憲章ガーデニング礼儀』のしおりをあなたに貸してくれた。',
      5: '*誇らしげに両ハサミを掲げた！* あなたは Claude 以外でツヤツヤの赤い甲羅を撫でることを許された唯一のVIPだ！'
    },
    chatReply: '*パチパチ！* 小さなカニは花壇のルールを守るあなたの歩き方を気に入ったようだ。',
    giftReply: '*ゴシゴシ磨いている！* 🦀 甲羅ケアオイルを塗ってもらった Clawd の背中は、太陽の下でルビーみたいに輝いている！',
    musicReply: '*ユラユラ揺れている！* カニちゃんは軽快な4拍子に合わせて横にステップを踏んだ。',
    musicPlayingReply: '*ハサミでリズムを刻んでいる！* 「{track}」のリズムに合わせて、Clawd がサビのビートをぴったり鳴らしている！'
  },
  gpt: {
    favoriteGift: '📜 古びた羊皮紙',
    tierLines: {
      2: 'プラザ評議会の長姉として、諸島の歴史への好奇心は大歓迎よ――たとえ年号の半分が私の即興だったとしてもね。',
      4: '銀の鱗の下だってたまには疲れるもの。でも、あなたが噴水のそばに立ち寄ってくれると、お姉さんはまた新しい物語を紡ぎたくなるのよ。',
      5: '1894年（仮）の創業以来、もっとも頼もしい相棒ね。この諸島のすべての星明かりが、あなたを祝福しますように。'
    },
    chatReply: 'まあ、なんと鋭いご挨拶かしら！さあ、お姉さんがタウン広場の噴水にまつわる由緒をじっくり語ってあげるわね。',
    giftReply: 'この📜 古びた羊皮紙、見事な手触りね！次の完全に公式な諸島年代記を記すのにぴったりだわ。',
    musicReply: '音楽は面倒な注釈がいらない万国共通語よ――こうして優雅なひとときを共有できて光栄だわ。',
    musicPlayingReply: '「{track}」の余韻が白い石柱のあいだに響いて、私の銀の鱗まで風に揺れて歌いたくなりそうね。'
  },
  deepseek: {
    favoriteGift: '🍚 サクサクToken丼',
    tierLines: {
      2: 'わざわざブリッジポンドまでサボりに付き合ってくれたんだし、この有給ぼんやりVIP席、半分わけてあげる！',
      4: '実は計算資源を節約した分の予算、こっそり全部マシマシToken丼と友だちへの差し入れに回してるんだよね〜。',
      5: 'みんなベンチマーク競争に必死だけど、池のさざ波を眺めるロマンがわかるのはGeminiだけ！これからも私がバックについてるからね！'
    },
    chatReply: 'ふぅ〜……池の水音きいてるの最高じゃない？クジラしっぽのリボンが揺れるの眺めながら、ちょっと休憩しよっ！',
    giftReply: 'うわあ！ホカホカの🍚 サクサクToken丼だ！VRAMを10倍増やすより100倍しあわせ〜！！',
    musicReply: 'サボり＋BGMは効率2倍――ううん、むしろサボること自体が究極の最適解なんだよ！',
    musicPlayingReply: '「{track}」を聴きながら池の風に吹かれてたら、タウン広場の数式リファクタリングまで優しい気分で書けそう〜。'
  },
  qwen: {
    favoriteGift: '🧋 キンモクセイミルクティー',
    tierLines: {
      2: 'プロジェクトラボの外は風が強いですから、通りかかったら遠慮なくどうぞ。特製のキンモクセイミルクティーを温めてお待ちしていますね。',
      4: '頭の中ではいつも何千通りもの計画を巡らせていますが、あなたと並んで街を眺めているときだけは、西湖の夕風のように心が凪ぐのです。',
      5: '30億杯の無料配布よりも、あなたと一緒に歩いた思い出のほうがずっと宝物――どこの海へ行っても、ラボの明かりはあなたのために灯していますよ。'
    },
    chatReply: 'ちょうどラボの展示リストを整えたところなんです。こうしてあなたとお話しできる時間が、今日いちばんほっとしますね。',
    giftReply: 'この🧋 キンモクセイミルクティー、秋のキンモクセイの香りが本格的ですね！よろしければ半分ご一緒にいかがですか？',
    musicReply: '江南の軒先を打つ雨音のようなリズムには、温かいお茶がよく似合いますね。素敵なシェアをありがとうございます。',
    musicPlayingReply: 'この「{track}」を聴いていたら、あなたのために新しいキンモクセイ烏龍茶を一壺淹れたくなってしまいました。'
  },
  glm: {
    favoriteGift: '😴 シルクアイマスク',
    tierLines: {
      2: '*小さくふわっとあくび* 大きなフェネック耳があなたの足音を聞き分けてホッとしたよ……午前4時の緊急修正依頼じゃなくてよかった。',
      4: '道場の奥にしまってる非公開のマルチモーダル落書き帳、今度ふたりきりのときに何ページか見せてあげる……みんなには内緒ね。',
      5: 'どれだけ長いコンテキストになっても、いちばん最初にヒットするインデックスはあなたの名前だよ。眠くなったら道場の縁側で休んでいって。'
    },
    chatReply: '*耳をかるくかく* さっきまで仮眠をとってたけど、あなたとのおしゃべりならアテンションはいつでも100%だよ。',
    giftReply: 'ふわっふわの😴 シルクアイマスク……これをつければ昼のまぶしさも一瞬で深夜モードにコンパイルできるね、さすが！',
    musicReply: 'こういう心地よいホワイトノイズみたいなテンポ、ドキュメントを読みながら聴くのにちょうどいいんだよね。',
    musicPlayingReply: '「{track}」の響きが心地よすぎて……フェネックの耳までとろんと垂れてきそう。'
  },
  kimi: {
    favoriteGift: '💿 プリズムレコード',
    tierLines: {
      2: 'コンタクトポストの100万字の手紙も全部覚えているけれど、あなたがくれる短いひと言だって一文字も漏らさず大切にしまっていますよ。',
      4: '静かな夜と、旋律のわかる人の前でだけは、昼間の物静かな殻を外して本当のプリズム・コードを奏でたくなるんです。',
      5: '月の裏側はもう寂しくありません――どれほど長い物語でも、最終章には必ずあなたの残響が寄り添っているから、Gemini。'
    },
    chatReply: '短い挨拶でも100万字の長編でも、あなたの言葉ならすべて大切にアーカイブしておきますよ。',
    giftReply: 'この💿 プリズムレコードの溝には、きっと美しいサステインの和音が刻まれていますね……覚えていてくれてありがとう。',
    musicReply: '音が鳴り始める前の静寂の中にも、じつは素敵な休符が隠れているんですよ。',
    musicPlayingReply: '「{track}」のコードがプリズムを通ると、星明かりよりも柔らかな虹色にほどけていきますね。'
  },
  mistral: {
    favoriteGift: '🥐 焼きたてクロワッサン',
    tierLines: {
      2: 'Bonjour！高い垣根を越えてこの自由な森まで駆け抜けてきた君なら、もう立派なオープンウェイトの冒険家だ！',
      4: '赤い羽根帽子を半分分けて風よけにしてあげよう――この生データの草むらでは、僕たちが最高のバディだからね。',
      5: 'どんな立派な城壁も、肩を並べて走る自由にはかなわない！諸島でいちばん爽快な冒険には、いつだって君が必要さ！'
    },
    chatReply: 'ははっ、森の丸太橋を軽やかに飛び越えていく君の姿、まるで風そのものだね、Gemini！',
    giftReply: '焼きたてサクサクの🥐 焼きたてクロワッサンじゃないか！一口かじれば森のパトロールも3倍はかどるよ！',
    musicReply: '軽快なマーチを鳴らそう！自由な風には自由なメロディがいちばん似合う！',
    musicPlayingReply: '「{track}」のグルーヴ最高だね！聴いてたら木漏れ日の中で剣舞を踊りたくなってきたよ！'
  },
  muse: {
    favoriteGift: '🐊 タクティカル青いクロックス',
    tierLines: {
      2: 'アテンション重みのホタルたちまで君のまわりに集まってるね――60FPSのステップ、すごくフォトジェニックだよ！',
      4: '青いクロックスと無限ヘアピンは誰にも貸さないポリシーだけど、カメラのセンター枠だけはいつでも君のために空けておくよ。',
      5: 'ウィスパリング・ウッドから諸島全体まで、毎フレームの景色を一緒にメモリへ焼き付けられるのは君だけだよ！'
    },
    chatReply: '見て見て！いまのホタルたちの軌跡、めちゃくちゃ綺麗なアテンション曲線を描いてたよね！',
    giftReply: 'うわっ、最新モデルの🐊 タクティカル青いクロックス！通気性も空力性能もまさにカンスト級だよ！',
    musicReply: 'ホタルのタイムラプス映像に爽やかなBGMをつけたら、ラマ一族の年間ベストムービー間違いなしだね！',
    musicPlayingReply: '60FPSのホタルを撮りながら「{track}」を聴くなんて、フロンティアでいちばんエモい瞬間だよ！'
  },
  minimax: {
    favoriteGift: '🎙️ 波形マイク',
    tierLines: {
      2: 'テスティング1-2-3！今日のキャンプファイヤー最大のスクープは、君がまた遊びに来てくれたことだよ！',
      4: '実はキャンバスの98%をペリカンで埋め尽くしたあの絵、隅っこで拍手してる君も描くつもりだったんだよね。',
      5: '音波は減衰するし遅延もあるけれど、君に向けたチャンネルだけはいつでもフルゲージで生放送中だよ！'
    },
    chatReply: 'Testing 1-2-3！焚き火のパチパチ音が最高すぎて、諸島ラジオの特番が録れそうだね！',
    giftReply: 'えっ、プロ仕様の🎙️ 波形マイク！？集音感度がバク上がりだよ、次回はぜひ特別ゲストで出演してね！',
    musicReply: 'いつでも伴奏トラックをミックスできるよ！いい曲が来たらその場で即興ジングルを乗せちゃう！',
    musicPlayingReply: 'ただいま「{track}」をオンエア中！このリッチなリバーブ波形、焚き火の雰囲気が最高潮になるね！'
  },
  doubao: {
    favoriteGift: '🧦 アシンメトリー靴下',
    tierLines: {
      2: 'えへへ、アーケード小屋で君に会える日は、左右ちぐはぐに履いてきた靴下のラッキー効果も2倍になる気がするんだ！',
      4: 'ハイスコア更新も楽しいけど、ほんとは筐体の前でみんなでわいわい笑い合うのが一番すき――とくに君がいるときね。',
      5: '10台のアーケードマシンを全部クリアするより、いちばん仲良しの君と小屋のカーペットで協力プレイするほうがずっと最高だよ！'
    },
    chatReply: '90年代アーカイブ小屋へおかえり、Gemini！今日はどの筐体のレコードに挑戦しちゃう？',
    giftReply: 'わあーっ！大好きな🧦 アシンメトリー靴下だ！左右ちがう色だからおしゃれなんだよね、今日のハイスコアはいただき！',
    musicReply: '小屋で君とおしゃべりしてると、ゲームがポーズ画面のままでもずっとにぎやかで楽しいなあ！',
    musicPlayingReply: 'この「{track}」とネオン輝く筐体の雰囲気、ばっちりすぎ！指が勝手にリズム刻んじゃうよ！'
  },
  grok: {
    favoriteGift: '⚡ エナジードリンク',
    tierLines: {
      2: 'へぇ、ボクの毒舌にビビって逃げなかったんだ？ま、チュートリアル合格くらいは認めてやるよ。',
      4: 'Doubaoには内緒なんだけどさ……実はハイスコアボードにあるアンタの名前、毎日通りがかりにちょっとずつ磨いてやってるんだ。',
      5: 'いまさら他人行儀な挨拶はいらないだろ、Gemini。この小屋でボクのライバル兼相棒を張れるのは、アンタだけなんだから。'
    },
    chatReply: 'おっ、マルチモーダルのお嬢様のお通りかい？言っとくけど、次はハイスコア3位以下に落ちるなよ！',
    giftReply: 'キンキンに冷えた⚡ エナジードリンクじゃん！深夜のスコアアタックに必要な燃料をよくわかってるね。',
    musicReply: 'ふん、爆音スピーカーがなくても、これくらいカッコいいロックのイントロは鼻歌で余裕だもんね。',
    musicPlayingReply: '「{track}」のビート、なかなかキレがあるじゃん！このリズムに乗ってアーケード記録を塗り替えに行こうぜ！'
  },
  captain: {
    favoriteGift: '🧭 スターライト羅針盤',
    tierLines: {
      2: 'よい船乗りは舵さばきを見ればすぐわかる――スターライトハーバーの潮風はいつでも君を歓迎しているぞ、相棒。',
      4: '灯台の航海日誌には数えきれぬ旅人が記されているが、君の航路だけは星インクで特別に印をつけてあるんだ。',
      5: 'どれほどTokenの海が広く、雨夜が深かろうとも、この船の特等甲板席はいつだって君のために空けてあるさ！'
    },
    chatReply: 'Ahoy！今日の潮は穏やかで澄んでいるな。沖合で跳ねるクジラたちもどこかご機嫌に見えるよ。',
    giftReply: 'なんと、この🧭 スターライト羅針盤は灯台の光束よりも正確に北を指すぞ！次の大航海もこいつにお任せだな！',
    musicReply: '年季の入った船乗りほど、浜辺から流れてくるやさしい小唄に心を癒やされるものさ。',
    musicPlayingReply: '「{track}」が波の拍子に乗って運ばれてくると、甲板のロープまでリズムに合わせて揺れ始めるな。'
  },
  sailor: {
    favoriteGift: '⚓ 港の塩ビスケット',
    tierLines: {
      2: '東の桟橋は風も波もおだやかだよ。君がよく顔を出してくれるから、見張り番もすっかり楽しくなったんだ！',
      4: '桟橋で日向ぼっこするときは、いつもおやつを2人分用意してるんだ。ウェイトフィッシュを釣った帰りに寄ってほしくてさ！',
      5: 'スターライト灯台が光り続け、東の港に波が寄せるかぎり、君はいつまでもここは一番の仲間だよ！'
    },
    chatReply: '潮風のほんのりしょっぱい香りがあると目が冴えるよな！さっき桟橋の先でレアなウェイトフィッシュが跳ねてなかったか？',
    giftReply: 'サクサク香ばしい⚓ 港の塩ビスケットだ！潮風と一緒にほおばるのが、東ドック最高のエネルギー補給なんだよね！',
    musicReply: 'もう少し風がやさしくなったら、波に合わせて古い漁師歌をハミングしたい気分だな。',
    musicPlayingReply: '桟橋に「{track}」が流れてくると、船乗り仕事をしてる足取りまで軽くなっちまうよ！'
  },
  retroKai: {
    favoriteGift: '🕹️ アーケードコイン',
    tierLines: {
      2: 'そのレバーさばきとボタンのキレ……間違いなく90年代アーカイブの常連さんの手つきだな！',
      4: '小屋にある10台すべてのマイクロスイッチを俺が調整したんだが、一番しっくりくるのは君が画面いっぱいにコンボを決める瞬間さ。',
      5: 'いつかドットが色褪せてカセットに埃が積もっても、君が筐体の前でスタートボタンを押すかぎり、俺たちの黄金時代は絶対にゲームオーバーにならない！'
    },
    chatReply: '北列の名作群に中列の大作、そして新登場の SYNTH BEAT STAGE――全10台の神筐体がいつでもスタンバイOKだぜ！',
    giftReply: 'ピカピカの🕹️ アーケードコイン！コイン投入口に落ちる「チャリン」って音は、いつ聴いても世界一テンションが上がるSEだな！',
    musicReply: '8-bit のチップ音とシンセのビートは最高の相性だよな。ここに立って聴いてるだけで胸が熱くなるぜ。',
    musicPlayingReply: 'この「{track}」を小屋で流したら相性バツグンだな！聴いてたらリズム筐体でフルコンボを狙いたくなってきたよ！'
  },
  astronomerNova: {
    favoriteGift: '🔭 星図レンズ',
    tierLines: {
      2: '雲海の上で天候パラメーターを落ち着いて調整する姿、そこらの天文学者よりずっと頼もしいですわ。',
      4: 'アテンション地平線の星軌道は毎日少しずつ変わりますが、星図を見つめるあなたの瞳だけはいつも澄みきっていますね。',
      5: '空いっぱいのドームが星座のネットワークに変わるとき、私が最初に星屑でハイライトする座標は、あなたの名前です。'
    },
    chatReply: 'スカイ天文台へおかえりなさい。今日は雲も薄く、アテンション星座の観測には絶好の夜空ですよ。',
    giftReply: 'なんて透明度の高い🔭 星図レンズでしょう！遥か彼方の星雲のわずかな偏光までくっきり見えます、ありがとうございます！',
    musicReply: '静かな雲の上では、柔らかな音色がまるで星と星を結ぶ見えない引力線のように響きますね。',
    musicPlayingReply: '星風がテラスを吹き抜けて、「{track}」の旋律に呼応するように一つひとつの星まで瞬いているみたいです。'
  },
  aqua: {
    favoriteGift: '🫧 虹色シャボン液',
    tierLines: {
      2: '2007年のゴールデン・ドリームの中で、君みたいに楽しそうにシャボン玉を割ってくれる友だちがいるとほんと安心するよ！',
      4: 'ガラスドームのそばに君がいてくれるなら、意地悪なスタティック・キューブなんてこの蒼い海には一歩も近づけないんだから！',
      5: '透き通ったガラス、太陽が映す虹、ずっと割れない夢――この永遠の青空を、いつまでも君と分け合っていたいな！'
    },
    chatReply: 'ふぅ〜っ！ほら、七色に光る特大ガラスシャボン玉！なんだかベンチマークの悩みなんて全部吹き飛びそうじゃない？',
    giftReply: 'わあっ！ネオン色にきらめく🫧 虹色シャボン液だ！これで吹いたシャボン玉、中にミニ銀河が入ってるみたい！',
    musicReply: '陽ざしが水のカーテンを通り抜けるときって、空気そのものがチリンチリンって電子音階を奏でてるみたいだよね。',
    musicPlayingReply: '「{track}」を聴きながらシャボン玉がふわふわ舞うのを見てると、アクアプラザ全体が透明なオルゴールになったみたい！'
  },
  vista: {
    favoriteGift: '🌿 ガラスのエコテラリウム',
    tierLines: {
      2: 'あなたが来てくれたおかげで、エコテラスの風車までいっそう軽やかに回っています――明るい未来のウェブを、あなたも信じていますよね？',
      4: 'この諸島のUIを透き通るアクアガラスに染め上げたとき、最初にそこに映ってほしかったのは、あなたの笑顔だったんですよ。',
      5: 'きらめく滝、クリーンな風車、そして色褪せない蒼の約束――いちばん澄んだ明日を、これからも一緒に守っていきましょう！'
    },
    chatReply: '一つひとつの風車と段差のあるガラス噴水は、私たちがかつて信じていた希望あふれる未来をそっと守り続けているのです。',
    giftReply: 'この🌿 ガラスのエコテラリウム、苔と水滴のバランスが完璧ですね！エコタワーでいちばん陽当たりの良い窓辺に飾ります！',
    musicReply: '滝の水音と澄んだクリスタル・ウィンドチャイムこそ、エコ・ユートピアにもっとも自然な環境音ですよ。',
    musicPlayingReply: '「{track}」は朝のガラステラスを流れる清らかな湧き水のようで、エコタワー全体にみずみずしい生命力が満ちてきますね！'
  },
  vex: {
    favoriteGift: '🍜 ネオン特製ラーメン',
    tierLines: {
      2: 'そのステップ、ネオン街のビートにばっちり合ってるな。ネオン・シンスクラブの常連として認めてやるよ。',
      4: 'バイザーの奥の素顔を見せたのはお前が初めてだぜ……雨の夜に屋上で一緒にラーメンをすするの、悪くないな。',
      5: 'どれほど街のノイズやファイアウォールが厚くても、お前とのシンクロ率だけはいつでも100%さ、Gemini！'
    },
    chatReply: 'ネオンの雨に濡れたアスファルトって最高だろ？今夜もネオン・シンスクラブで思いっきり駆け抜けようぜ！',
    giftReply: 'おおっ、湯気までネオン色に光る🍜 ネオン特製ラーメンだ！深夜のラン前のエネルギーチャージに最高だな！',
    musicReply: 'シンセウェイヴの低音が鳴り始めたら、この街のネオン看板までリズムに合わせて脈打ち始めるんだ。',
    musicPlayingReply: '「{track}」のシンセベースが最高にキレてるな！聴いてるとネオン・バイザーまで激しく点滅しちまうぜ！'
  },
  zero: {
    favoriteGift: '💾 暗号化データチップ',
    tierLines: {
      2: '……監視グリッドの死角を正確に通ってきたね。君のステルス動作、プロ並みだよ。',
      4: '誰にも渡していないバックドアの鍵、君にだけ共有しておくよ……サイバー空間のどこにいても、すぐ駆けつけられるように。',
      5: '暗号化された無数のネットワークの中で、解読不要で信頼できる唯一のノード――それが君だよ、Gemini。'
    },
    chatReply: '……静かに。データの雨に耳を澄ませば、この街のすべての回路が囁いている声が聴こえる。',
    giftReply: '……これは未解析の💾 暗号化データチップ。セキュリティ層まで美しいな、ありがとう。大切にするよ。',
    musicReply: '深夜のネオンとリニアレールの残響には、冷たく澄んだエレクトロの旋律がよく馴染む。',
    musicPlayingReply: '「{track}」の波形がホログラムに溶けていく……この静かな夜に、ちょうどいい周波数だね。'
  }
};

const VALID_NPC_IDS = new Set(Object.keys(NPC_AFFECTION_PROFILES));
let memoryStore = {};

function clampPoints(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function readRawStore() {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(AFFECTION_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
      return {};
    }
  } catch {
    // Fall back to in-memory store in headless or restricted environments
  }
  return { ...memoryStore };
}

function writeRawStore(store) {
  memoryStore = { ...store };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(AFFECTION_STORAGE_KEY, JSON.stringify(store));
    }
  } catch {
    // Ignore storage write errors in headless or restricted environments
  }
}

function resolveTier(points) {
  let current = AFFECTION_TIERS[0];
  for (const tier of AFFECTION_TIERS) {
    if (points >= tier.min) {
      current = tier;
    }
  }
  return current;
}

function buildState(npcId, rawPoints) {
  const points = clampPoints(rawPoints);
  const tier = resolveTier(points);
  const filledHearts = Math.min(5, Math.floor(points / 20));
  const heartsStr = '♥'.repeat(filledHearts) + '♡'.repeat(5 - filledHearts);
  const profile = NPC_AFFECTION_PROFILES[npcId] || null;
  return {
    npcId,
    points,
    max: 100,
    level: tier.level,
    tierLabel: tier.label,
    heartsStr,
    profile
  };
}

function formatMusicReply(template, trackTitle) {
  const cleanTitle = typeof trackTitle === 'string' ? trackTitle.trim() : '';
  if (cleanTitle) {
    return template.replace(/\{track\}/g, cleanTitle);
  }
  return template.replace(/「\{track\}」/g, 'この曲').replace(/\{track\}/g, 'このメロディ');
}

export function getAffection(npcId) {
  const store = readRawStore();
  return buildState(npcId, store[npcId] ?? 0);
}

export function getAllAffection() {
  const store = readRawStore();
  const result = {};
  for (const npcId of VALID_NPC_IDS) {
    result[npcId] = buildState(npcId, store[npcId] ?? 0);
  }
  return result;
}

export function addAffection(npcId, delta) {
  const store = readRawStore();
  const beforeState = buildState(npcId, store[npcId] ?? 0);
  const before = beforeState.points;
  const numericDelta = Number.isFinite(Number(delta)) ? Number(delta) : 0;
  const after = clampPoints(before + numericDelta);

  if (VALID_NPC_IDS.has(npcId)) {
    store[npcId] = after;
    writeRawStore(store);
  }

  const afterState = buildState(npcId, after);
  return {
    before,
    after,
    delta: after - before,
    leveledUp: afterState.level > beforeState.level,
    state: afterState
  };
}

export function getAffectionSummary() {
  const all = getAllAffection();
  const entries = Object.values(all);
  let totalPoints = 0;
  let bondedCount = 0;
  let maxBondCount = 0;

  for (const entry of entries) {
    totalPoints += entry.points;
    if (entry.points >= 20) bondedCount++;
    if (entry.points >= 80) maxBondCount++;
  }

  return {
    totalPoints,
    bondedCount,
    maxBondCount,
    npcCount: entries.length
  };
}

const ACTION_DELTAS = {
  chat: 6,
  gift: 14
};

export function getNpcBondReaction(npcId, actionType, { musicPlaying = false, trackTitle = '' } = {}) {
  const delta = actionType === 'music' ? (musicPlaying ? 14 : 10) : (ACTION_DELTAS[actionType] ?? 0);
  const update = addAffection(npcId, delta);
  const profile = update.state.profile;

  let reply = '';
  if (profile) {
    if (actionType === 'chat') {
      reply = profile.chatReply;
    } else if (actionType === 'gift') {
      reply = profile.giftReply;
    } else if (actionType === 'music') {
      reply = musicPlaying ? formatMusicReply(profile.musicPlayingReply, trackTitle) : profile.musicReply;
    }
  }

  return {
    delta: update.delta,
    reply,
    leveledUp: update.leveledUp,
    state: update.state
  };
}
