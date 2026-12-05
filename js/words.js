// 單字資料：依 1A → 1B（Part 1 → 4）→ Word List（Week 1 → 19），精華單字另排在最前面，表格由左到右、由上到下排列。
// 每行格式：英文|中文意思|中文解說
(function () {
  const SHEETS = [
    ['1A', 1, `
across|橫越、在對面|表示從一邊到另一邊，例如走過馬路。
afternoon|下午|中午到傍晚之間的時間。
airport|機場|飛機起飛和降落的地方。
alligator|短吻鱷|一種住在河流和沼澤的大型爬蟲動物。
another|另一個|表示再一個，或不同的那一個。
around|周圍、環繞|表示在某個東西的四周。
baboon|狒狒|一種臉長長的大型猴子。
baseball|棒球|用球棒打球、跑壘得分的運動。
become|變成|表示從一種狀態變成另一種狀態。
beetle|甲蟲|背上有硬殼的昆蟲。
belong|屬於|表示東西是某人的，或應該在某個地方。
beyond|超出、在更遠處|表示超過某個範圍。
blood|血液|在身體裡流動的紅色液體。
boom|隆隆聲|像打雷或爆炸一樣低沉的巨大聲音。
bottom|底部|東西最下面的地方。
boxer|拳擊手|參加拳擊比賽的選手。
bully|霸凌者、欺負|故意欺負別人的人，也可以指欺負的行為。
circus|馬戲團|有小丑和特技表演的團體。
claw|爪子|動物腳上尖尖彎彎的指甲。
cobra|眼鏡蛇|一種會把脖子張開的毒蛇。
creep|爬行、潛行|慢慢地、安靜地移動。
cricket|蟋蟀|晚上會唧唧叫的昆蟲，也指板球運動。
dairy|乳製品的、酪農場|和牛奶有關的食品或地方。
desert|沙漠|很少下雨、到處是沙子或石頭的地方。
drown|溺水、淹死|在水裡無法呼吸。
`],
    ['1A', 2, `
dumb|啞的、愚笨的|原意是不能說話，口語中也指笨。
during|在某段期間|例如在暑假期間。
eagle|老鷹|眼睛很銳利的大型猛禽。
earth|地球、泥土|我們居住的星球。
feast|宴會、大餐|有很多好吃食物的盛大餐會。
flake|薄片、雪花|又薄又小的一片東西，例如雪花。
forest|森林|長滿很多樹木的地方。
fuss|大驚小怪|為小事情緊張或吵鬧。
gear|齒輪、裝備|讓機器傳動的零件，也指做某事的裝備。
gorilla|大猩猩|體型最大的猿類。
guide|嚮導、引導|帶領別人、告訴別人方向。
guitar|吉他|用手指彈撥琴弦的樂器。
gym|體育館、健身房|室內運動的地方。
half|一半|把一個東西分成兩等份的其中一份。
honk|按喇叭聲|汽車喇叭或鵝叫的聲音。
honor|榮譽、尊敬|因為表現好而得到的光榮。
hoof|蹄|馬、牛、羊腳上堅硬的部分。
huge|巨大的|非常非常大。
interest|興趣|對某件事情感到好奇和喜歡。
karate|空手道|一種源自日本沖繩的武術。
lack|缺乏|沒有或不夠。
lift|舉起、提起|把東西往上抬。
lizard|蜥蜴|有四隻腳和長尾巴的爬蟲動物。
magic|魔法、魔術|看起來很神奇的力量或表演。
manner|方式、態度|做事的方法；複數常指禮貌。
`],
    ['1A', 3, `
march|行軍、齊步走|像軍人一樣整齊地向前走；大寫時指三月。
member|成員|團體裡的一份子。
monster|怪獸|故事中可怕的大怪物。
moth|蛾|像蝴蝶，多在晚上活動的昆蟲。
native|本地的、天生的|在某個地方出生或原本就有的。
noise|噪音|吵鬧、讓人不舒服的聲音。
nothing|沒有東西|表示什麼都沒有。
octopus|章魚|有八隻腳的海洋動物。
outside|在外面|不在屋子或某個範圍裡面。
patrol|巡邏|來回走動、檢查是否安全。
peace|和平|沒有戰爭和爭吵，很平靜。
peacock|孔雀|雄鳥有漂亮大尾羽的鳥。
penguin|企鵝|不會飛但很會游泳的鳥。
pickle|醃黃瓜、泡菜|用鹽水或醋醃漬的食物。
pigeon|鴿子|常在公園和廣場看到的鳥。
playground|遊樂場、操場|讓小朋友玩耍的地方。
postcard|明信片|不用信封就能郵寄的卡片。
quit|放棄、離開|停止做某件事。
return|返回、歸還|回到原來的地方，或把東西還回去。
ripe|成熟的|水果熟了，可以吃了。
roar|吼叫|獅子等動物發出的大叫聲。
rooster|公雞|早上會喔喔啼叫的雄雞。
rubber|橡膠|有彈性的材料，也可指橡皮擦。
scene|場景、景色|事情發生的地方或看到的畫面。
scout|偵察兵、童子軍|到前面查看情況的人。
`],
    ['1A', 4, `
seesaw|蹺蹺板|兩個人一上一下玩的遊樂器材。
shiver|發抖|因為寒冷或害怕而身體顫動。
shock|震驚|突然遇到事情而非常驚訝。
shoemaker|鞋匠|製作或修理鞋子的人。
shoulder|肩膀|脖子和手臂之間的部位。
shovel|鏟子|用來挖土或鏟雪的工具。
sight|視力、景象|看東西的能力，或看到的景色。
silver|銀、銀色|一種白亮的貴重金屬。
sob|啜泣、嗚咽|哭得一抽一抽的。
splash|潑水、水花|水被打得濺起來。
stock|存貨|商店裡準備販賣的貨物。
sudden|突然的|沒有預料到、一下子發生。
suitcase|行李箱|旅行時裝衣物的箱子。
throat|喉嚨|嘴巴後面通往身體裡的通道。
tight|緊的、牢固的|綁得很緊或衣服太合身。
track|軌道、跑道|火車行走的軌道或跑步的場地。
trap|陷阱|用來捕捉動物或人的機關。
trick|把戲、惡作劇|讓人上當的方法或有趣的技巧。
twist|扭轉|用力旋轉或彎曲。
uniform|制服|學校或工作時穿的統一服裝。
uptown|住宅區、離開市中心|城市中遠離商業中心的區域。
walnut|胡桃、核桃|外殼堅硬、可以吃的堅果。
weight|重量|東西有多重。
within|在某範圍之內|表示不超過某個時間或距離。
workman|工人、工匠|用雙手做工的人。
`],
    ['1B', 1, `
adult|成年人|已經長大的人。
against|反對、靠著|不同意，或身體靠在某個東西上。
aircraft|飛行器、飛機|所有能在空中飛的交通工具。
already|已經|表示事情在現在之前就完成了。
among|在許多之中|在三個以上的人或東西中間。
anyway|無論如何|不管怎樣還是要做。
basketball|籃球|把球投進籃框得分的運動。
beautiful|美麗的|看起來非常漂亮。
beaver|海狸|會啃樹木、築水壩的動物。
behind|在後面|在某人或某物的背後。
believe|相信|認為某件事是真的。
beneath|在下方|在某個東西的底下。
berry|莓果|小而多汁的果實，例如草莓和藍莓。
beside|在旁邊|緊靠在某人或某物的旁邊。
blaze|火焰、熊熊燃燒|很大很亮的火。
bookstore|書店|賣書的商店。
breakfast|早餐|早上吃的第一餐。
caterpillar|毛毛蟲|將來會變成蝴蝶或蛾的幼蟲。
chatter|喋喋不休|不停地快速說話。
choke|噎住、嗆到|喉嚨被塞住而難以呼吸。
clinic|診所|看病的小型醫療場所。
coyote|郊狼|住在北美洲、像小型狼的動物。
dab|輕拍、輕塗|輕輕地點一下或塗一點。
danger|危險|可能讓人受傷的情況。
daylight|日光、白天|太陽照射的自然光。
`],
    ['1B', 2, `
discover|發現|第一次找到或知道某件事。
dolphin|海豚|很聰明、住在海裡的哺乳動物。
escape|逃脫|從危險或被關的地方跑掉。
everything|每樣東西、一切|表示所有的事物。
factory|工廠|用機器大量製造東西的地方。
fade|褪色、逐漸消失|顏色或聲音慢慢變淡。
force|力量、強迫|推或拉的力量，也指逼別人做事。
forward|向前|朝著前面的方向。
gather|聚集、收集|把人或東西集合在一起。
gingerbread|薑餅|加了薑和香料做成的餅乾。
gleam|微光、閃爍|柔和地發亮。
guess|猜測|不確定時試著推想答案。
guy|傢伙、男子|口語中稱呼某個人。
hamster|倉鼠|常被當作寵物的小型鼠類。
happen|發生|事情出現了。
herself|她自己|指那位女生本人。
himself|他自己|指那位男生本人。
homework|家庭作業|老師要學生回家完成的功課。
hundred|一百|數字一百。
indeed|的確、確實|用來加強語氣，表示真的是這樣。
instead|代替、反而|不做原本那件事，改做別的。
kangaroo|袋鼠|用後腳跳、肚子上有育兒袋的動物。
lens|鏡片、鏡頭|眼鏡或相機上透明的鏡片。
likely|很可能的|發生的機會很大。
llama|駱馬|住在南美洲、脖子長長的動物。
`],
    ['1B', 3, `
machine|機器|幫助人們工作的裝置。
master|主人、大師|掌控的人，或技術很高明的人。
message|訊息、留言|傳給別人的話。
mistake|錯誤|做錯或想錯的事情。
myself|我自己|指說話的人本人。
neither|兩者都不|表示兩個都不是。
nervous|緊張的|心裡不安、害怕。
ostrich|鴕鳥|世界上最大的鳥，不會飛但跑得快。
otter|水獺|很會游泳、喜歡吃魚的動物。
paddle|船槳、划水|用來划小船的工具。
palace|宮殿|國王或女王居住的大房子。
pelican|鵜鶘|嘴巴下面有大喉囊的水鳥。
plenty|很多、充足|數量非常足夠。
policeman|警察|維護治安、保護大家的人。
promise|承諾、答應|保證一定會做到。
public|公共的|屬於大家、開放給所有人的。
pushy|強勢的、愛催逼的|一直逼別人照自己的意思做。
quicksand|流沙|踩上去會讓人下陷的濕沙。
raccoon|浣熊|眼睛周圍有黑色花紋的動物。
raise|舉起、養育|把東西抬高，或照顧使其長大。
rattlesnake|響尾蛇|尾巴會發出聲響的毒蛇。
require|需要、要求|必須要有或必須要做。
riddle|謎語|讓人猜答案的有趣問題。
scarecrow|稻草人|放在田裡嚇走鳥類的假人。
scream|尖叫|因為害怕或興奮而大聲喊叫。
`],
    ['1B', 4, `
search|搜尋、尋找|仔細地找東西。
sentence|句子|由單字組成、表達完整意思的一段話。
sidewalk|人行道|馬路旁邊給行人走的路。
skinny|很瘦的|身體非常瘦。
slate|石板|可以做屋頂或寫字板的薄石片。
social|社會的、社交的|和人與人相處有關的。
somebody|某個人|不指明是誰的一個人。
starfish|海星|形狀像星星的海洋動物。
station|車站、站|火車或公車停靠的地方。
stripe|條紋|長長的線條花紋，例如斑馬身上的紋路。
stroke|撫摸、划水動作|輕輕地摸，或游泳時手臂划一下。
stuff|東西、塞滿|泛指各種物品，也指把東西塞進去。
subject|科目、主題|學校的學科或談論的題目。
subtract|減去|數學中把一個數拿掉。
terrible|可怕的、糟糕的|非常不好。
themselves|他們自己|指那些人本人。
through|穿過、通過|從一邊進去、從另一邊出來。
tomorrow|明天|今天的下一天。
toward|朝向|往某個方向前進。
triangle|三角形|有三個邊和三個角的形狀。
understand|了解、明白|知道意思。
walrus|海象|有兩根長牙的大型海洋動物。
weird|奇怪的|和平常不一樣、很怪。
welcome|歡迎|高興地迎接別人。
whatever|無論什麼|任何事物都可以。
`]
  ];

  const parse = line => {
    const [en, zh, explain] = line.trim().split('|');
    return { en, zh, explain };
  };

  // Word List（一年級上學期）：[週次, Phonics, Reading Plus]
  const WEEKS = [
    [1, 'apple,ax,bag,fan,ham,hat,man,mat,sat,bib,fill,fish,fit,hid,hit,ill,lid,six',
      'at,go,grass,look,near,see,something,walk'],
    [2, 'box,cot,dots,fox,hog,hot,log,mop,top',
      'cannot,get,here,want,pretty,them,three,two,one,back,everywhere,like,play,say,stop,sun,with'],
    [3, 'bed,egg,fed,hen,jet,met,net,pen,pet,ten',
      'back,down,find out,look down,look out,something,what,big,has,near,sleep,this'],
    [4, 'bus,cup,cut,duck,hug,jug,mud,nuts,rug,sun,tub',
      'could,had,his,saw,was'],
    [5, 'bus,pet,apple,box,tub,sat,top,bed,bib,lid,fill,cup,pen,egg,rug,hit,ax,log,mat,cot',
      'bird,go away,home,mother,nest,be,do,friend,stop,think,went'],
    [7, 'cane,cape,cave,gate,lake,mane,rake,safe,tape,vase,bike,dive,fire,five,hive,kite,line,nine,pine,tire',
      'frog,funny,water,but,can\'t,come out,get,into,now,some'],
    [8, 'rope,poke,home,cone,note,robe,hole,hose,pole,nose',
      'again,cold,hot,went away,where'],
    [9, 'cube,cute,flute,mule,ruler,tube,tune',
      'next,ran out,ran up,too,get out,her,live,squirrel,that,where'],
    [10, 'nine,bike,tube,rake,five,note,wave,hive,bone',
      'meow,running,string,tent'],
    [11, 'nose,late,rule,bake,save,rose,bat,cane,cube',
      'around,ball,faster,kite,way,coming,look up,look out,bee'],
    [13, 'skate,skip,sled,slide,smell,smile,smoke,stem,step,stone',
      'come down,duck,here,pretty,something,squirrel,tree,turtle,around,flowers,very fast'],
    [14, 'scale,scare,snake,snap,snip,spell,spill,spin,spoke,swim,flag,flame,flat,flip,flute,plane,plate,play,plug,plum',
      'everywhere,faster,go back,go up,sleep,stop,tag,then'],
    [15, 'blade,clam,clap,class,clip,club,glad,glass,globe',
      'eat,new,pretty,try,went,day,everywhere,roll over,three,two,one'],
    [16, '',
      'other,see,went down,went up'],
    [17, 'bride,frame,frog,grab,grade,grape,graze,grill,grin',
      'all at once,cannot,find,stay,want,but,game,go out,jump onto,made'],
    [18, 'trip,trap,prize,crib,drip,crab,dress,drill,drum',
      'both,a pretty day,fast,found,give it back,must,next,other,thing,toy,way'],
    [19, 'mask,desk,tusk,list,cost,nest,fist,cast,crust,vest,chest,lost',
      'ask,behind,drink,elf,house,knew,live,milk']
  ];

  // 同一個單字可能出現在好幾週，解說只寫一次
  const DICT = new Map(`
apple|蘋果|一種又脆又甜的水果。
ax|斧頭|用來砍木頭的工具。
bag|袋子|用來裝東西的包包。
fan|電風扇|吹出風讓人涼快。
ham|火腿|用豬肉做成的食物。
hat|帽子|戴在頭上的東西。
man|男人|成年的男生。
mat|墊子|鋪在地上的小墊子。
sat|坐下了|sit 的過去式。
bib|圍兜|小寶寶吃飯時圍的布。
fill|裝滿|把東西倒進去裝滿。
fish|魚|生活在水裡的動物。
fit|合適|大小剛剛好。
hid|躲起來了|hide 的過去式。
hit|打、擊|用力打到東西。
ill|生病的|身體不舒服。
lid|蓋子|蓋在罐子或鍋子上面。
six|六|數字 6。
at|在|表示在某個地方或時間。
go|去、走|從這裡到別的地方。
grass|草|地上綠綠的植物。
look|看|用眼睛注意看。
near|靠近|距離不遠。
see|看見|眼睛看到東西。
something|某個東西|不確定是什麼的事物。
walk|走路|一步一步地走。
box|盒子|用來裝東西的箱子。
cot|小床|簡便的床或嬰兒床。
dots|圓點|很多小小的點。
fox|狐狸|有蓬鬆尾巴的動物。
hog|豬|體型很大的豬。
hot|熱的|溫度很高。
log|木頭|砍下來的一段樹幹。
mop|拖把|用來拖地的工具。
top|頂端、陀螺|最上面的地方，也指陀螺。
cannot|不能|沒辦法做到。
get|得到|拿到或收到。
here|這裡|靠近自己的地方。
want|想要|希望得到。
pretty|漂亮的|好看、美麗。
them|他們|指別的一群人或東西。
three|三|數字 3。
two|二|數字 2。
one|一|數字 1。
back|後面、回來|背後，或回到原來的地方。
everywhere|到處|每一個地方。
like|喜歡|覺得很好、很愛。
play|玩|玩遊戲或玩耍。
say|說|用嘴巴講出來。
stop|停止|不再繼續。
sun|太陽|白天天空中又亮又熱的星球。
with|和、帶著|表示一起。
bed|床|睡覺用的家具。
egg|蛋|雞或鳥生的蛋。
fed|餵了|feed 的過去式。
hen|母雞|會下蛋的雞。
jet|噴射機|飛得很快的飛機。
met|遇見了|meet 的過去式。
net|網子|用繩子編成、可以抓東西。
pen|筆|用墨水寫字的工具。
pet|寵物|在家裡養的動物。
ten|十|數字 10。
down|往下|向低的地方。
find out|查出、發現|找到答案。
look down|往下看|眼睛看下面。
look out|小心、當心|提醒別人注意危險。
what|什麼|用來問事物。
big|大的|體積很大。
has|有|他、她或它擁有。
sleep|睡覺|閉上眼睛休息。
this|這個|指靠近的東西。
bus|公車|載很多人的大車子。
cup|杯子|喝水用的容器。
cut|剪、切|用剪刀或刀子分開。
duck|鴨子|會游泳、呱呱叫的鳥。
hug|擁抱|張開手臂抱住。
jug|水壺|裝水的大壺。
mud|泥巴|濕濕黏黏的土。
nuts|堅果|有硬殼的果實。
rug|地毯|鋪在地板上的毯子。
tub|浴缸、桶子|可以泡澡或裝水的大容器。
could|能夠|can 的過去式。
had|有過|have 的過去式。
his|他的|屬於他的。
saw|看見了、鋸子|see 的過去式，也指鋸子。
was|是（過去）|表示以前的狀態。
bird|鳥|有翅膀和羽毛的動物。
go away|走開|離開這裡。
home|家|自己住的地方。
mother|媽媽|母親。
nest|鳥巢|鳥住的窩。
be|是|表示狀態或身分。
do|做|進行一件事。
friend|朋友|喜歡一起玩的人。
think|想|用腦筋思考。
went|去了|go 的過去式。
cane|手杖、拐杖|幫助走路的棍子。
cape|披風|披在肩上的斗篷。
cave|山洞|山裡的大洞。
gate|大門|圍牆上的門。
lake|湖|四周是陸地的一大片水。
mane|鬃毛|獅子或馬脖子上的長毛。
rake|耙子|用來掃集樹葉的工具。
safe|安全的|沒有危險。
tape|膠帶|可以黏東西的帶子。
vase|花瓶|插花用的瓶子。
bike|腳踏車|用腳踩的兩輪車。
dive|潛水、跳水|頭朝下跳進水裡。
fire|火|燃燒時又熱又亮。
five|五|數字 5。
hive|蜂窩|蜜蜂住的家。
kite|風箏|在風中飛的玩具。
line|線|一條長長的線。
nine|九|數字 9。
pine|松樹|葉子像針的樹。
tire|輪胎|車子的橡膠輪子。
frog|青蛙|會跳、呱呱叫的動物。
funny|好笑的|讓人想笑。
water|水|可以喝的透明液體。
but|但是|表示轉折。
can't|不能|cannot 的縮寫。
come out|出來|從裡面到外面。
into|進入|到裡面去。
now|現在|就是這個時候。
some|一些|有幾個或一部分。
rope|繩子|很粗很長的線。
poke|戳|用手指或尖物輕輕刺。
cone|甜筒、圓錐|尖尖的圓錐形。
note|便條、音符|簡短的紙條，也指音符。
robe|長袍|寬鬆的長衣服。
hole|洞|地上或東西上的破口。
hose|水管|澆花用的長管子。
pole|竿子|細細長長的柱子。
nose|鼻子|用來聞味道。
again|再一次|重新做一遍。
cold|冷的|溫度很低。
went away|走掉了|已經離開。
where|哪裡|用來問地點。
cube|立方體|像骰子一樣的方塊。
cute|可愛的|讓人喜歡。
flute|長笛|橫著吹的樂器。
mule|騾子|馬和驢生下的動物。
ruler|尺|用來量長度。
tube|管子|中空的長條東西。
tune|曲調|好聽的旋律。
next|下一個|接在後面的。
ran out|跑出去、用完|跑到外面，也指用光了。
ran up|跑上去|快速往上跑。
too|也、太|表示同樣，或超過。
get out|出去|離開裡面。
her|她、她的|指女生。
live|居住、生活|住在某個地方。
squirrel|松鼠|有大尾巴、愛吃堅果。
that|那個|指比較遠的東西。
wave|波浪、揮手|海浪，也指揮揮手。
bone|骨頭|身體裡硬硬的部分。
meow|喵喵叫|貓咪的叫聲。
running|正在跑|用很快的速度前進。
string|細繩|細細的線或繩子。
tent|帳篷|露營時住的棚子。
late|遲到、晚的|比約定時間晚。
rule|規則|大家要遵守的事。
bake|烘烤|用烤箱做麵包蛋糕。
save|拯救、儲存|救人，或把錢存起來。
rose|玫瑰|有刺的漂亮花朵。
bat|蝙蝠、球棒|會飛的動物，也指打球的棒子。
around|周圍、到處|在四周。
ball|球|圓圓可以丟的玩具。
faster|更快|速度比較快。
way|路、方法|走的路或做事方法。
coming|正在來|往這邊靠近。
look up|往上看|眼睛看上面。
bee|蜜蜂|會採花蜜的昆蟲。
skate|溜冰|穿溜冰鞋滑行。
skip|蹦跳|輕快地跳著走。
sled|雪橇|在雪地上滑的車。
slide|溜滑梯|可以滑下來的遊樂器材。
smell|聞|用鼻子聞味道。
smile|微笑|開心地笑。
smoke|煙|燃燒時冒出來的氣。
stem|莖|支撐花和葉子的部分。
step|腳步、階梯|走一步，或一級台階。
stone|石頭|硬硬的小岩石。
come down|下來|從高處到低處。
tree|樹|有樹幹和樹葉的植物。
turtle|烏龜|背上有硬殼、走很慢。
flowers|花朵|很多朵花。
very fast|非常快|速度很快很快。
scale|磅秤、魚鱗|量重量的工具，也指魚鱗。
scare|嚇唬|讓人害怕。
snake|蛇|身體長長、沒有腳。
snap|啪地折斷、彈指|發出清脆的聲音。
snip|剪|用剪刀快速剪一下。
spell|拼字|照順序說出字母。
spill|灑出|液體不小心倒出來。
spin|旋轉|不停地轉圈。
spoke|說了|speak 的過去式。
swim|游泳|在水裡划水前進。
flag|旗子|掛在竿子上飄的布。
flame|火焰|火上面的亮光。
flat|平的|沒有高低起伏。
flip|翻轉|快速翻過來。
plane|飛機|在天上飛的交通工具。
plate|盤子|裝食物的扁平器具。
plug|插頭|插在插座上通電。
plum|李子|圓圓酸甜的水果。
go back|回去|回到原來的地方。
go up|上去|往高的地方走。
tag|鬼抓人、標籤|追著碰人的遊戲，也指小牌子。
then|然後|接下來的時候。
blade|刀片、葉片|刀子鋒利的部分，也指草葉。
clam|蛤蜊|有兩片殼的海中生物。
clap|拍手|兩手互相拍打。
class|班級、課|一起上課的同學。
clip|夾子|夾住東西的小工具。
club|社團、俱樂部|有共同興趣的團體。
glad|高興的|心裡很開心。
glass|玻璃、玻璃杯|透明易碎的材料或杯子。
globe|地球儀|圓球形的世界地圖。
eat|吃|把食物放進嘴裡。
new|新的|剛有的、沒用過。
try|嘗試|試著做做看。
day|一天、白天|二十四小時，或有太陽的時候。
roll over|翻滾|身體翻過去。
other|其他的|別的、另一個。
went down|下去了|已經往下走。
went up|上去了|已經往上走。
bride|新娘|結婚的女生。
frame|框、相框|圍在照片外面的框。
grab|抓住|快速用手拿住。
grade|年級、分數|學校的年級，或考試成績。
grape|葡萄|一串串的小水果。
graze|吃草|牛羊在草地上吃草。
grill|烤架、燒烤|在火上烤食物。
grin|露齒笑|咧開嘴笑。
all at once|突然、同時|一下子全部發生。
find|找到|發現要找的東西。
stay|停留|留在原地。
game|遊戲|大家一起玩的活動。
go out|出去|到外面去。
jump onto|跳上去|跳到某個東西上面。
made|做了|make 的過去式。
trip|旅行、絆倒|出門遊玩，也指絆一跤。
trap|陷阱|用來抓動物的機關。
prize|獎品|比賽贏得的禮物。
crib|嬰兒床|有欄杆的小床。
drip|滴水|水一滴一滴落下。
crab|螃蟹|有大螯、橫著走。
dress|洋裝|女生穿的連身裙。
drill|鑽子|用來鑽洞的工具。
drum|鼓|用手或棒子敲的樂器。
both|兩個都|兩者全部。
a pretty day|美好的一天|天氣很好的日子。
fast|快的|速度很快。
found|找到了|find 的過去式。
give it back|還回去|把東西還給別人。
must|必須|一定要做。
thing|東西|一樣事物。
toy|玩具|給小朋友玩的東西。
mask|面具、口罩|遮住臉的東西。
desk|書桌|讀書寫字的桌子。
tusk|象牙、長牙|大象或海象的長牙。
list|清單|一項一項寫下來。
cost|價錢、花費|買東西要付的錢。
fist|拳頭|手指握緊的手。
cast|投擲、石膏|丟出去，也指固定骨頭的石膏。
crust|麵包皮|麵包外面較硬的部分。
vest|背心|沒有袖子的上衣。
chest|胸部、箱子|身體前面，也指大箱子。
lost|迷路、遺失|找不到路或東西不見。
ask|問|提出問題。
behind|在後面|在某物的背後。
drink|喝|把液體喝下去。
elf|小精靈|故事裡尖耳朵的小人。
house|房子|人住的建築物。
knew|知道了|know 的過去式。
milk|牛奶|牛生產的白色飲料。
`.trim().split('\n').map(line => { const word = parse(line); return [word.en, word]; }));

  const sheets = SHEETS.flatMap(([book, part, text]) =>
    text.trim().split('\n').map(line => ({ book, part, group: `${book}　Part ${part}`, ...parse(line) }))
  );
  const list = WEEKS.flatMap(([week, phonics, reading]) =>
    [['Phonics', phonics], ['Reading Plus', reading]].flatMap(([section, words]) =>
      words ? words.split(',').map(en => ({ book: 'WL', part: week, group: `Week ${week}　${section}`, ...DICT.get(en) })) : []
    )
  );

  // 精華單字：從 1A、1B 挑出，中文解說沿用原單字
  const STARRED = ('lizard,native,sight,scene,sob,tight,track,' +
    'among,believe,beneath,chatter,clinic,escape,factory,forward,instead,weird,' +
    'understand,neither,nervous,ostrich,promise,require,subtract,terrible,through,toward,' +
    'beautiful,palace,public,riddle,skinny,slate,social,station,stripe,stuff').split(',');
  const starred = STARRED.map(en => ({ ...sheets.find(w => w.en === en), book: 'star', part: 0, group: '⭐ 精華單字' }));

  window.WORDS = starred.concat(sheets, list); // 精華單字排在「全部」的最前面
})();
