"use client";

import { useEffect, useState, type PointerEvent } from "react";

type Question = {
  id: string;
  sentence: string;
  words: string[];
  subjectEndIndex: number;
  translation: string;
  explanation: string;
};

type Mode =
  | "top"
  | "practice"
  | "speedCountdown"
  | "speed"
  | "speedResult"
  | "verb"
  | "verbSpeedCountdown"
  | "verbSpeed"
  | "verbSpeedResult";

type SpeedResult = {
  question: Question;
  selectedEndIndex: number;
  result: "correct" | "short" | "long";
};
type VerbSpeedResult = {
  question: Question;
  selectedIndex: number;
  result: "correct" | "wrong";
};
function shuffleQuestions(source: Question[]) {
  const copied = [...source];

  for (let index = copied.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copied[index], copied[randomIndex]] = [copied[randomIndex], copied[index]];
  }

  return copied;
}

const questions: Question[] = [
  {
    id: "q001",
    sentence: "The small dog runs fast.",
    words: ["The", "small", "dog", "runs", "fast."],
    subjectEndIndex: 2,
    translation: "その小さな犬は速く走ります。",
    explanation:
      "主語は「The small dog」までです。small は dog を説明しているので、主語の中に入ります。その後の runs が動詞です。",
  },
  {
    id: "q002",
    sentence: "My older brother likes music.",
    words: ["My", "older", "brother", "likes", "music."],
    subjectEndIndex: 2,
    translation: "私の兄は音楽が好きです。",
    explanation:
      "主語は「My older brother」までです。older は brother を説明している部分です。その後の likes が動詞です。",
  },
  {
    id: "q003",
    sentence: "The book on the table belongs to my sister.",
    words: ["The", "book", "on", "the", "table", "belongs", "to", "my", "sister."],
    subjectEndIndex: 4,
    translation: "テーブルの上の本は、私の姉のものです。",
    explanation:
      "主語は「The book on the table」までです。「on the table」は book を説明している部分なので、まだ主語の中です。その後の belongs が動詞です。",
  },
  {
    id: "q004",
    sentence: "A small cafe near the station opens at seven.",
    words: ["A", "small", "cafe", "near", "the", "station", "opens", "at", "seven."],
    subjectEndIndex: 5,
    translation: "駅の近くの小さなカフェは7時に開きます。",
    explanation:
      "主語は「A small cafe near the station」までです。「near the station」は cafe を説明しているので、主語の一部です。その後の opens が動詞です。",
  },
  {
    id: "q005",
    sentence: "The sound of the rain made me sleepy.",
    words: ["The", "sound", "of", "the", "rain", "made", "me", "sleepy."],
    subjectEndIndex: 4,
    translation: "雨の音で私は眠くなりました。",
    explanation:
      "主語は「The sound of the rain」までです。「of the rain」は sound を説明している部分です。その後の made が動詞です。",
  },
  {
    id: "q006",
    sentence: "The message from my friend arrived late.",
    words: ["The", "message", "from", "my", "friend", "arrived", "late."],
    subjectEndIndex: 4,
    translation: "友人からのメッセージは遅れて届きました。",
    explanation:
      "主語は「The message from my friend」までです。「from my friend」は message を説明しています。その後の arrived が動詞です。",
  },
  {
    id: "q007",
    sentence: "The new student in our class speaks Spanish.",
    words: ["The", "new", "student", "in", "our", "class", "speaks", "Spanish."],
    subjectEndIndex: 5,
    translation: "私たちのクラスの新しい生徒はスペイン語を話します。",
    explanation:
      "主語は「The new student in our class」までです。「in our class」は student を説明している部分なので、主語の中です。その後の speaks が動詞です。",
  },
  {
    id: "q008",
    sentence: "The old bridge across the river looks beautiful at night.",
    words: ["The", "old", "bridge", "across", "the", "river", "looks", "beautiful", "at", "night."],
    subjectEndIndex: 5,
    translation: "川にかかる古い橋は、夜には美しく見えます。",
    explanation:
      "主語は「The old bridge across the river」までです。「across the river」は bridge を説明しています。その後の looks が動詞です。",
  },
  {
    id: "q009",
    sentence: "The picture on the wall caught my attention.",
    words: ["The", "picture", "on", "the", "wall", "caught", "my", "attention."],
    subjectEndIndex: 4,
    translation: "壁の絵が私の注意を引きました。",
    explanation:
      "主語は「The picture on the wall」までです。「on the wall」は picture を説明しています。その後の caught が動詞です。",
  },
  {
    id: "q010",
    sentence: "The smell of fresh bread filled the room.",
    words: ["The", "smell", "of", "fresh", "bread", "filled", "the", "room."],
    subjectEndIndex: 4,
    translation: "焼きたてのパンの匂いが部屋に広がりました。",
    explanation:
      "主語は「The smell of fresh bread」までです。「of fresh bread」は smell を説明する部分です。その後の filled が動詞です。",
  },

  {
    id: "q011",
    sentence: "Reading English every day helps you improve.",
    words: ["Reading", "English", "every", "day", "helps", "you", "improve."],
    subjectEndIndex: 3,
    translation: "毎日英語を読むことは、上達の助けになります。",
    explanation:
      "主語は「Reading English every day」までです。Reading から始まるかたまり全体が「読むこと」という主語になっています。その後の helps が動詞です。",
  },
  {
    id: "q012",
    sentence: "Learning a new language takes time.",
    words: ["Learning", "a", "new", "language", "takes", "time."],
    subjectEndIndex: 3,
    translation: "新しい言語を学ぶことには時間がかかります。",
    explanation:
      "主語は「Learning a new language」までです。Learning から始まるかたまり全体が「学ぶこと」という主語です。その後の takes が動詞です。",
  },
  {
    id: "q013",
    sentence: "Walking in the park clears my mind.",
    words: ["Walking", "in", "the", "park", "clears", "my", "mind."],
    subjectEndIndex: 3,
    translation: "公園を歩くことは、私の頭をすっきりさせます。",
    explanation:
      "主語は「Walking in the park」までです。「in the park」は Walking の内容を説明しているので、主語のかたまりに入ります。その後の clears が動詞です。",
  },
  {
    id: "q014",
    sentence: "Studying for a long time makes me tired.",
    words: ["Studying", "for", "a", "long", "time", "makes", "me", "tired."],
    subjectEndIndex: 4,
    translation: "長い時間勉強することは、私を疲れさせます。",
    explanation:
      "主語は「Studying for a long time」までです。Studying から始まるかたまり全体が主語です。その後の makes が動詞です。",
  },
  {
    id: "q015",
    sentence: "Cooking dinner with my family is fun.",
    words: ["Cooking", "dinner", "with", "my", "family", "is", "fun."],
    subjectEndIndex: 4,
    translation: "家族と夕食を作ることは楽しいです。",
    explanation:
      "主語は「Cooking dinner with my family」までです。「with my family」も Cooking dinner を説明する部分なので、主語の中に入ります。その後の is が動詞です。",
  },

  {
    id: "q016",
    sentence: "The woman who lives next door works at a hospital.",
    words: ["The", "woman", "who", "lives", "next", "door", "works", "at", "a", "hospital."],
    subjectEndIndex: 5,
    translation: "隣に住んでいる女性は病院で働いています。",
    explanation:
      "主語は「The woman who lives next door」までです。「who lives next door」は woman を説明している部分なので、主語の中に入ります。その後の works が動詞です。",
  },
  {
    id: "q017",
    sentence: "The movie we watched yesterday was interesting.",
    words: ["The", "movie", "we", "watched", "yesterday", "was", "interesting."],
    subjectEndIndex: 4,
    translation: "昨日見た映画は面白かったです。",
    explanation:
      "主語は「The movie we watched yesterday」までです。「we watched yesterday」は movie を説明している部分なので、主語の中に入ります。その後の was が動詞です。",
  },
  {
    id: "q018",
    sentence: "The man I met at the library teaches history.",
    words: ["The", "man", "I", "met", "at", "the", "library", "teaches", "history."],
    subjectEndIndex: 6,
    translation: "図書館で会った男性は歴史を教えています。",
    explanation:
      "主語は「The man I met at the library」までです。「I met at the library」は man を説明している部分です。その後の teaches が動詞です。",
  },
  {
    id: "q019",
    sentence: "The song my mother likes reminds me of home.",
    words: ["The", "song", "my", "mother", "likes", "reminds", "me", "of", "home."],
    subjectEndIndex: 4,
    translation: "母が好きな歌は、私に故郷を思い出させます。",
    explanation:
      "主語は「The song my mother likes」までです。「my mother likes」は song を説明している部分なので、主語の中です。その後の reminds が動詞です。",
  },
  {
    id: "q020",
    sentence: "The letter I found in the drawer surprised me.",
    words: ["The", "letter", "I", "found", "in", "the", "drawer", "surprised", "me."],
    subjectEndIndex: 6,
    translation: "引き出しの中で見つけた手紙は、私を驚かせました。",
    explanation:
      "主語は「The letter I found in the drawer」までです。「I found in the drawer」は letter を説明しています。その後の surprised が動詞です。",
  },

  {
    id: "q021",
    sentence: "A teacher with a kind smile welcomed us.",
    words: ["A", "teacher", "with", "a", "kind", "smile", "welcomed", "us."],
    subjectEndIndex: 5,
    translation: "優しい笑顔の先生が私たちを迎えてくれました。",
    explanation:
      "主語は「A teacher with a kind smile」までです。「with a kind smile」は teacher を説明している部分です。その後の welcomed が動詞です。",
  },
  {
    id: "q022",
    sentence: "The girl in the blue jacket waved at me.",
    words: ["The", "girl", "in", "the", "blue", "jacket", "waved", "at", "me."],
    subjectEndIndex: 5,
    translation: "青いジャケットを着た女の子が私に手を振りました。",
    explanation:
      "主語は「The girl in the blue jacket」までです。「in the blue jacket」は girl を説明しています。その後の waved が動詞です。",
  },
  {
    id: "q023",
    sentence: "The problem with this plan seems serious.",
    words: ["The", "problem", "with", "this", "plan", "seems", "serious."],
    subjectEndIndex: 4,
    translation: "この計画の問題は深刻に見えます。",
    explanation:
      "主語は「The problem with this plan」までです。「with this plan」は problem を説明する部分です。その後の seems が動詞です。",
  },
  {
    id: "q024",
    sentence: "The answer to your question is simple.",
    words: ["The", "answer", "to", "your", "question", "is", "simple."],
    subjectEndIndex: 4,
    translation: "あなたの質問への答えは簡単です。",
    explanation:
      "主語は「The answer to your question」までです。「to your question」は answer を説明しています。その後の is が動詞です。",
  },
  {
    id: "q025",
    sentence: "The people in this town know each other well.",
    words: ["The", "people", "in", "this", "town", "know", "each", "other", "well."],
    subjectEndIndex: 4,
    translation: "この町の人々はお互いをよく知っています。",
    explanation:
      "主語は「The people in this town」までです。「in this town」は people を説明している部分です。その後の know が動詞です。",
  },

  {
    id: "q026",
    sentence: "The child sitting by the window looked sad.",
    words: ["The", "child", "sitting", "by", "the", "window", "looked", "sad."],
    subjectEndIndex: 5,
    translation: "窓のそばに座っている子どもは悲しそうに見えました。",
    explanation:
      "主語は「The child sitting by the window」までです。「sitting by the window」は child を説明している部分です。その後の looked が動詞です。",
  },
  {
    id: "q027",
    sentence: "The woman standing near the door called my name.",
    words: ["The", "woman", "standing", "near", "the", "door", "called", "my", "name."],
    subjectEndIndex: 5,
    translation: "ドアの近くに立っている女性が私の名前を呼びました。",
    explanation:
      "主語は「The woman standing near the door」までです。「standing near the door」は woman を説明しています。その後の called が動詞です。",
  },
  {
    id: "q028",
    sentence: "The box filled with old photos was heavy.",
    words: ["The", "box", "filled", "with", "old", "photos", "was", "heavy."],
    subjectEndIndex: 5,
    translation: "古い写真でいっぱいの箱は重かったです。",
    explanation:
      "主語は「The box filled with old photos」までです。「filled with old photos」は box を説明している部分です。その後の was が動詞です。",
  },
  {
    id: "q029",
    sentence: "The road covered with snow became dangerous.",
    words: ["The", "road", "covered", "with", "snow", "became", "dangerous."],
    subjectEndIndex: 4,
    translation: "雪で覆われた道路は危険になりました。",
    explanation:
      "主語は「The road covered with snow」までです。「covered with snow」は road を説明しています。その後の became が動詞です。",
  },
  {
    id: "q030",
    sentence: "The idea discussed in the meeting sounded useful.",
    words: ["The", "idea", "discussed", "in", "the", "meeting", "sounded", "useful."],
    subjectEndIndex: 5,
    translation: "会議で話し合われた案は役に立ちそうに聞こえました。",
    explanation:
      "主語は「The idea discussed in the meeting」までです。「discussed in the meeting」は idea を説明している部分です。その後の sounded が動詞です。",
  },
    {
    id: "q031",
    sentence: "My friend who bought a new car invited me over.",
    words: ["My", "friend", "who", "bought", "a", "new", "car", "invited", "me", "over."],
    subjectEndIndex: 6,
    translation: "新しい車を買った友人が、私を家に招いてくれました。",
    explanation:
      "主語は「My friend who bought a new car」までです。「who bought a new car」は friend を説明している部分で、bought はその中の動詞です。文全体の動詞は invited です。",
  },
  {
    id: "q032",
    sentence: "The student who lost his phone asked for help.",
    words: ["The", "student", "who", "lost", "his", "phone", "asked", "for", "help."],
    subjectEndIndex: 5,
    translation: "携帯をなくした生徒が助けを求めました。",
    explanation:
      "主語は「The student who lost his phone」までです。lost は who 以下の中の動詞で、student を説明しています。文全体の動詞は asked です。",
  },
  {
    id: "q033",
    sentence: "The teacher who taught me English moved to Canada.",
    words: ["The", "teacher", "who", "taught", "me", "English", "moved", "to", "Canada."],
    subjectEndIndex: 5,
    translation: "私に英語を教えてくれた先生はカナダへ引っ越しました。",
    explanation:
      "主語は「The teacher who taught me English」までです。taught は teacher を説明する部分の中の動詞です。文全体の動詞は moved です。",
  },
  {
    id: "q034",
    sentence: "The boy who broke the window apologized to everyone.",
    words: ["The", "boy", "who", "broke", "the", "window", "apologized", "to", "everyone."],
    subjectEndIndex: 5,
    translation: "窓を割った少年はみんなに謝りました。",
    explanation:
      "主語は「The boy who broke the window」までです。broke は boy を説明する部分の中の動詞です。文全体の動詞は apologized です。",
  },
  {
    id: "q035",
    sentence: "The woman who opened the shop smiled at us.",
    words: ["The", "woman", "who", "opened", "the", "shop", "smiled", "at", "us."],
    subjectEndIndex: 5,
    translation: "その店を開けた女性が私たちに微笑みました。",
    explanation:
      "主語は「The woman who opened the shop」までです。opened は woman を説明する部分の中の動詞です。文全体の動詞は smiled です。",
  },
  {
    id: "q036",
    sentence: "The song that my mother likes brings back old memories.",
    words: ["The", "song", "that", "my", "mother", "likes", "brings", "back", "old", "memories."],
    subjectEndIndex: 5,
    translation: "母が好きなその歌は、昔の記憶を呼び戻します。",
    explanation:
      "主語は「The song that my mother likes」までです。likes は song を説明する部分の中の動詞です。文全体の動詞は brings です。",
  },
  {
    id: "q037",
    sentence: "The book my teacher recommended gave me many ideas.",
    words: ["The", "book", "my", "teacher", "recommended", "gave", "me", "many", "ideas."],
    subjectEndIndex: 4,
    translation: "先生がすすめてくれた本は、私に多くの考えを与えてくれました。",
    explanation:
      "主語は「The book my teacher recommended」までです。recommended は book を説明する部分の中の動詞です。文全体の動詞は gave です。",
  },
  {
    id: "q038",
    sentence: "The movie we watched yesterday made my brother cry.",
    words: ["The", "movie", "we", "watched", "yesterday", "made", "my", "brother", "cry."],
    subjectEndIndex: 4,
    translation: "昨日見た映画は、弟を泣かせました。",
    explanation:
      "主語は「The movie we watched yesterday」までです。watched は movie を説明する部分の中の動詞です。文全体の動詞は made です。",
  },
  {
    id: "q039",
    sentence: "The picture my friend took won a prize.",
    words: ["The", "picture", "my", "friend", "took", "won", "a", "prize."],
    subjectEndIndex: 4,
    translation: "友人が撮った写真は賞を取りました。",
    explanation:
      "主語は「The picture my friend took」までです。took は picture を説明する部分の中の動詞です。文全体の動詞は won です。",
  },
  {
    id: "q040",
    sentence: "The advice my friend gave me helped a lot.",
    words: ["The", "advice", "my", "friend", "gave", "me", "helped", "a", "lot."],
    subjectEndIndex: 5,
    translation: "友人がくれた助言はとても役に立ちました。",
    explanation:
      "主語は「The advice my friend gave me」までです。gave は advice を説明する部分の中の動詞です。文全体の動詞は helped です。",
  },
  {
    id: "q041",
    sentence: "The story my grandfather told me stayed in my mind.",
    words: ["The", "story", "my", "grandfather", "told", "me", "stayed", "in", "my", "mind."],
    subjectEndIndex: 5,
    translation: "祖父が話してくれた話は、私の心に残りました。",
    explanation:
      "主語は「The story my grandfather told me」までです。told は story を説明する部分の中の動詞です。文全体の動詞は stayed です。",
  },
  {
    id: "q042",
    sentence: "The message my friend sent yesterday made me smile.",
    words: ["The", "message", "my", "friend", "sent", "yesterday", "made", "me", "smile."],
    subjectEndIndex: 5,
    translation: "友人が昨日送ってくれたメッセージは、私を笑顔にしました。",
    explanation:
      "主語は「The message my friend sent yesterday」までです。sent は message を説明する部分の中の動詞です。文全体の動詞は made です。",
  },
  {
    id: "q043",
    sentence: "The woman standing near the door called my name.",
    words: ["The", "woman", "standing", "near", "the", "door", "called", "my", "name."],
    subjectEndIndex: 5,
    translation: "ドアの近くに立っている女性が私の名前を呼びました。",
    explanation:
      "主語は「The woman standing near the door」までです。standing は動詞のように見えますが、ここでは woman を説明する部分です。文全体の動詞は called です。",
  },
  {
    id: "q044",
    sentence: "The child sitting by the window looked sad.",
    words: ["The", "child", "sitting", "by", "the", "window", "looked", "sad."],
    subjectEndIndex: 5,
    translation: "窓のそばに座っている子どもは悲しそうに見えました。",
    explanation:
      "主語は「The child sitting by the window」までです。sitting は child を説明する部分です。文全体の動詞は looked です。",
  },
  {
    id: "q045",
    sentence: "The road covered with snow became dangerous.",
    words: ["The", "road", "covered", "with", "snow", "became", "dangerous."],
    subjectEndIndex: 4,
    translation: "雪で覆われた道路は危険になりました。",
    explanation:
      "主語は「The road covered with snow」までです。covered は road を説明する部分です。文全体の動詞は became です。",
  },
  {
    id: "q046",
    sentence: "The box filled with old photos was heavy.",
    words: ["The", "box", "filled", "with", "old", "photos", "was", "heavy."],
    subjectEndIndex: 5,
    translation: "古い写真でいっぱいの箱は重かったです。",
    explanation:
      "主語は「The box filled with old photos」までです。filled は box を説明する部分です。文全体の動詞は was です。",
  },
  {
    id: "q047",
    sentence: "The idea discussed in the meeting sounded useful.",
    words: ["The", "idea", "discussed", "in", "the", "meeting", "sounded", "useful."],
    subjectEndIndex: 5,
    translation: "会議で話し合われた案は役に立ちそうに聞こえました。",
    explanation:
      "主語は「The idea discussed in the meeting」までです。discussed は idea を説明する部分です。文全体の動詞は sounded です。",
  },
  {
    id: "q048",
    sentence: "The news my father heard on the radio surprised us.",
    words: ["The", "news", "my", "father", "heard", "on", "the", "radio", "surprised", "us."],
    subjectEndIndex: 7,
    translation: "父がラジオで聞いたニュースは、私たちを驚かせました。",
    explanation:
      "主語は「The news my father heard on the radio」までです。heard は news を説明する部分の中の動詞です。文全体の動詞は surprised です。",
  },
  {
    id: "q049",
    sentence: "The bag left on the train belonged to my neighbor.",
    words: ["The", "bag", "left", "on", "the", "train", "belonged", "to", "my", "neighbor."],
    subjectEndIndex: 5,
    translation: "電車に置き忘れられたバッグは、近所の人のものでした。",
    explanation:
      "主語は「The bag left on the train」までです。left は bag を説明する部分です。文全体の動詞は belonged です。",
  },
  {
    id: "q050",
    sentence: "The lesson my coach taught me changed my way of thinking.",
    words: ["The", "lesson", "my", "coach", "taught", "me", "changed", "my", "way", "of", "thinking."],
    subjectEndIndex: 5,
    translation: "コーチが教えてくれた教訓は、私の考え方を変えました。",
    explanation:
      "主語は「The lesson my coach taught me」までです。taught は lesson を説明する部分の中の動詞です。文全体の動詞は changed です。",
  },
];
const mainVerbIndexById: Record<string, number> = {
  q001: 3,
  q002: 3,
  q003: 5,
  q004: 6,
  q005: 5,
  q006: 5,
  q007: 6,
  q008: 6,
  q009: 5,
  q010: 5,
  q011: 4,
  q012: 4,
  q013: 4,
  q014: 5,
  q015: 5,
  q016: 6,
  q017: 5,
  q018: 7,
  q019: 5,
  q020: 7,
  q021: 6,
  q022: 6,
  q023: 5,
  q024: 5,
  q025: 5,
  q026: 6,
  q027: 6,
  q028: 6,
  q029: 5,
  q030: 6,
  q031: 7,
  q032: 6,
  q033: 6,
  q034: 6,
  q035: 6,
  q036: 6,
  q037: 5,
  q038: 5,
  q039: 5,
  q040: 6,
  q041: 6,
  q042: 6,
  q043: 6,
  q044: 6,
  q045: 5,
  q046: 6,
  q047: 6,
  q048: 8,
  q049: 6,
  q050: 6,
};

function getMainVerbIndex(question: Question) {
  return mainVerbIndexById[question.id] ?? 0;
}

function judgeSpeedAnswer(selectedEndIndex: number, subjectEndIndex: number): SpeedResult["result"] {
  if (selectedEndIndex === subjectEndIndex) return "correct";
  if (selectedEndIndex < subjectEndIndex) return "short";
  return "long";
}

function getSpeedLabel(result: SpeedResult["result"]) {
  if (result === "correct") return "正解";
  if (result === "short") return "短い";
  return "長い";
}

function getResultComment(correctCount: number, totalCount: number, isNewBest: boolean) {
  if (totalCount === 0) return "まずは一度、英文を切ってみましょう。";
  const rate = correctCount / totalCount;

  if (isNewBest && correctCount > 0) {
    return "自己ベスト更新です。主語の終わりを見つける反応が少し育っています。";
  }

  if (rate >= 0.8) {
    return "かなりよく切れています。次は少し長い主語でも試せそうです。";
  }

  if (rate >= 0.5) {
    return "いい感じです。短い／長いのどちらに寄るかを見ると、次の稽古がしやすくなります。";
  }

  return "まずは数を気にせず、どこで動詞が始まるかを見ていきましょう。";
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("top");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [practiceQuestions, setPracticeQuestions] = useState<Question[]>([]);
const [speedQuestions, setSpeedQuestions] = useState<Question[]>([]);
const [verbQuestions, setVerbQuestions] = useState<Question[]>([]);
const [verbIndex, setVerbIndex] = useState(0);
const [verbScore, setVerbScore] = useState(0);
const [verbSelectedIndex, setVerbSelectedIndex] = useState<number | null>(null);
const [verbAnswered, setVerbAnswered] = useState(false);
const [verbFinished, setVerbFinished] = useState(false);
const [verbSpeedQuestions, setVerbSpeedQuestions] = useState<Question[]>([]);
const [verbSpeedIndex, setVerbSpeedIndex] = useState(0);
const [verbSpeedTimeLeft, setVerbSpeedTimeLeft] = useState(30);
const [verbSpeedResults, setVerbSpeedResults] = useState<VerbSpeedResult[]>([]);
const [verbSpeedFeedback, setVerbSpeedFeedback] = useState("");
const [verbSpeedSelectedIndex, setVerbSpeedSelectedIndex] = useState<number | null>(null);
const [verbSpeedBestScore, setVerbSpeedBestScore] = useState(0);
const [verbSpeedIsNewBest, setVerbSpeedIsNewBest] = useState(false);
  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null);
  const [dragEndIndex, setDragEndIndex] = useState<number | null>(null);
  const [isTracing, setIsTracing] = useState(false);
  const [practiceScore, setPracticeScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [notice, setNotice] = useState("");

  const [countdown, setCountdown] = useState(3);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [speedTimeLeft, setSpeedTimeLeft] = useState(30);
  const [speedResults, setSpeedResults] = useState<SpeedResult[]>([]);
  const [speedFeedback, setSpeedFeedback] = useState("");
  const [speedSelectedEndIndex, setSpeedSelectedEndIndex] = useState<number | null>(null);
  const [openExplanationId, setOpenExplanationId] = useState<string | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const current = practiceQuestions[currentIndex] ?? questions[0];
const speedQuestion = speedQuestions[speedIndex % speedQuestions.length] ?? questions[0];
const verbQuestion = verbQuestions[verbIndex] ?? questions[0];
const verbAnswerIndex = getMainVerbIndex(verbQuestion);
const verbIsCorrect =
  verbAnswered && verbSelectedIndex === verbAnswerIndex;
  const verbSpeedQuestion =
  verbSpeedQuestions[verbSpeedIndex % verbSpeedQuestions.length] ?? questions[0];
const verbSpeedAnswerIndex = getMainVerbIndex(verbSpeedQuestion);
const verbSpeedCorrectCount = verbSpeedResults.filter(
  (item) => item.result === "correct"
).length;
const verbSpeedWrongCount = verbSpeedResults.filter(
  (item) => item.result === "wrong"
).length;
  const selectedStart =
    dragStartIndex !== null && dragEndIndex !== null
      ? Math.min(dragStartIndex, dragEndIndex)
      : null;

  const selectedEnd =
    dragStartIndex !== null && dragEndIndex !== null
      ? Math.max(dragStartIndex, dragEndIndex)
      : null;

  const isCorrect =
    answered &&
    selectedStart === 0 &&
    selectedEnd === current.subjectEndIndex;

  const isShort =
    answered &&
    selectedStart === 0 &&
    selectedEnd !== null &&
    selectedEnd < current.subjectEndIndex;

  const isLong =
    answered &&
    selectedStart === 0 &&
    selectedEnd !== null &&
    selectedEnd > current.subjectEndIndex;

  const speedCorrectCount = speedResults.filter((item) => item.result === "correct").length;
  const speedShortCount = speedResults.filter((item) => item.result === "short").length;
  const speedLongCount = speedResults.filter((item) => item.result === "long").length;

useEffect(() => {
  const saved = window.localStorage.getItem("english-cut-practice-best");
  if (saved) {
    setBestScore(Number(saved));
  }

  const savedVerbSpeed = window.localStorage.getItem(
    "english-cut-practice-verb-speed-best"
  );
  if (savedVerbSpeed) {
    setVerbSpeedBestScore(Number(savedVerbSpeed));
  }
}, []);

function startPractice() {
  setMode("practice");
  setPracticeQuestions(shuffleQuestions(questions).slice(0, 5));
  setCurrentIndex(0);
  setDragStartIndex(null);
  setDragEndIndex(null);
  setIsTracing(false);
  setPracticeScore(0);
  setAnswered(false);
  setFinished(false);
  setNotice("");
}

function startSpeedMode() {
  setMode("speedCountdown");
  setSpeedQuestions(shuffleQuestions(questions));
  setCountdown(3);
  setSpeedIndex(0);
  setSpeedTimeLeft(30);
  setSpeedResults([]);
  setSpeedFeedback("");
  setSpeedSelectedEndIndex(null);
  setOpenExplanationId(null);
  setIsNewBest(false);
}
function startVerbMode() {
  setMode("verb");
  setVerbQuestions(shuffleQuestions(questions).slice(0, 5));
  setVerbIndex(0);
  setVerbScore(0);
  setVerbSelectedIndex(null);
  setVerbAnswered(false);
  setVerbFinished(false);
  
}
function startVerbSpeedMode() {
  setMode("verbSpeedCountdown");
  setCountdown(3);
  setVerbSpeedQuestions(shuffleQuestions(questions));
  setVerbSpeedIndex(0);
  setVerbSpeedTimeLeft(30);
  setVerbSpeedResults([]);
  setVerbSpeedFeedback("");
  setVerbSpeedSelectedIndex(null);
  setVerbSpeedIsNewBest(false);
}

function answerVerbSpeed(index: number) {
  if (verbSpeedFeedback) return;

  const result = index === verbSpeedAnswerIndex ? "correct" : "wrong";

  const nextResult: VerbSpeedResult = {
    question: verbSpeedQuestion,
    selectedIndex: index,
    result,
  };

  setVerbSpeedSelectedIndex(index);
  setVerbSpeedFeedback(result === "correct" ? "正解" : "ここではありません");
  setVerbSpeedResults((prev) => [...prev, nextResult]);

  window.setTimeout(() => {
    setVerbSpeedFeedback("");
    setVerbSpeedSelectedIndex(null);
    setVerbSpeedIndex((prev) => prev + 1);
  }, 620);
}
function answerVerb(index: number) {
  if (verbAnswered) return;

  setVerbSelectedIndex(index);
  setVerbAnswered(true);

  if (index === verbAnswerIndex) {
    setVerbScore((prev) => prev + 1);
  }
}

function nextVerbQuestion() {
  if (verbIndex + 1 >= verbQuestions.length) {
    setVerbFinished(true);
    return;
  }

  setVerbIndex((prev) => prev + 1);
  setVerbSelectedIndex(null);
  setVerbAnswered(false);
}

  function backToTop() {
    setMode("top");
    setCurrentIndex(0);
    setDragStartIndex(null);
    setDragEndIndex(null);
    setIsTracing(false);
    setPracticeScore(0);
    setAnswered(false);
    setFinished(false);
    setVerbSpeedQuestions([]);
setVerbSpeedIndex(0);
setVerbSpeedTimeLeft(30);
setVerbSpeedResults([]);
setVerbSpeedFeedback("");
setVerbSpeedSelectedIndex(null);
setVerbSpeedIsNewBest(false);
    setNotice("");
    setCountdown(3);
    setSpeedIndex(0);
    setSpeedTimeLeft(30);
    setSpeedResults([]);
    setSpeedFeedback("");
    setSpeedSelectedEndIndex(null);
    setOpenExplanationId(null);
    setIsNewBest(false);
    setPracticeQuestions([]);
setSpeedQuestions([]);
setVerbQuestions([]);
setVerbIndex(0);
setVerbScore(0);
setVerbSelectedIndex(null);
setVerbAnswered(false);
setVerbFinished(false);
  }

  function startTrace(index: number, event: PointerEvent<HTMLSpanElement>) {
    if (answered) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsTracing(true);
    setDragStartIndex(index);
    setDragEndIndex(index);
    setNotice("");
  }

  function moveTrace(index: number) {
    if (answered) return;
    if (!isTracing) return;
    if (dragStartIndex === null) return;

    setDragEndIndex(index);
  }

  function finishTrace() {
    if (answered) return;
    if (!isTracing) return;
    if (dragStartIndex === null || dragEndIndex === null) return;

    const start = Math.min(dragStartIndex, dragEndIndex);
    const end = Math.max(dragStartIndex, dragEndIndex);
    const tracedWordCount = end - start + 1;

    setIsTracing(false);

    if (tracedWordCount < 2) {
      setDragStartIndex(null);
      setDragEndIndex(null);
      return;
    }

    if (start !== 0) {
      setNotice("文頭から、主語だと思うところまでなぞってください。");
      setDragStartIndex(null);
      setDragEndIndex(null);
      return;
    }

    setAnswered(true);

    if (end === current.subjectEndIndex) {
      setPracticeScore((prev) => prev + 1);
    }
  }

  function resetTrace() {
    if (answered) return;
    setIsTracing(false);
    setDragStartIndex(null);
    setDragEndIndex(null);
  }

  function nextQuestion() {
 if (currentIndex + 1 >= practiceQuestions.length) {
  setFinished(true);
  return;
}

    setCurrentIndex((prev) => prev + 1);
    setDragStartIndex(null);
    setDragEndIndex(null);
    setIsTracing(false);
    setAnswered(false);
    setNotice("");
  }

  function isSelected(index: number) {
    if (selectedStart === null || selectedEnd === null) return false;
    return index >= selectedStart && index <= selectedEnd;
  }

  function isCorrectSubject(index: number) {
    return answered && index <= current.subjectEndIndex;
  }

  function answerSpeed(index: number) {
    if (speedFeedback) return;

    const result = judgeSpeedAnswer(index, speedQuestion.subjectEndIndex);
    const nextResult: SpeedResult = {
      question: speedQuestion,
      selectedEndIndex: index,
      result,
    };

    setSpeedSelectedEndIndex(index);
    setSpeedFeedback(getSpeedLabel(result));
    setSpeedResults((prev) => [...prev, nextResult]);

    window.setTimeout(() => {
      setSpeedFeedback("");
      setSpeedSelectedEndIndex(null);
      setSpeedIndex((prev) => prev + 1);
    }, 620);
  }

  useEffect(() => {
    if (mode !== "speedCountdown") return;

    if (countdown <= 0) {
      setMode("speed");
      return;
    }

    const timer = window.setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 800);

    return () => window.clearTimeout(timer);
  }, [mode, countdown]);
  useEffect(() => {
  if (mode !== "verbSpeedCountdown") return;

  if (countdown <= 0) {
    setMode("verbSpeed");
    return;
  }

  const timer = window.setTimeout(() => {
    setCountdown((prev) => prev - 1);
  }, 800);

  return () => window.clearTimeout(timer);
}, [mode, countdown]);

  useEffect(() => {
    if (mode !== "speed") return;

    setSpeedTimeLeft(30);

    const timer = window.setInterval(() => {
      setSpeedTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setMode("speedResult");
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode]);
  useEffect(() => {
  if (mode !== "verbSpeed") return;

  setVerbSpeedTimeLeft(30);

  const timer = window.setInterval(() => {
    setVerbSpeedTimeLeft((prev) => {
      if (prev <= 1) {
        window.clearInterval(timer);
        setMode("verbSpeedResult");
        return 0;
      }

      return prev - 1;
    });
  }, 1000);

  return () => window.clearInterval(timer);
}, [mode]);

  useEffect(() => {
    if (mode !== "speedResult") return;

    const correctCount = speedResults.filter((item) => item.result === "correct").length;

    if (correctCount > bestScore) {
      setBestScore(correctCount);
      setIsNewBest(true);
      window.localStorage.setItem("english-cut-practice-best", String(correctCount));
    }
  }, [mode, speedResults, bestScore]);
useEffect(() => {
  if (mode !== "verbSpeedResult") return;

  const correctCount = verbSpeedResults.filter(
    (item) => item.result === "correct"
  ).length;

  if (correctCount > verbSpeedBestScore) {
    setVerbSpeedBestScore(correctCount);
    setVerbSpeedIsNewBest(true);
    window.localStorage.setItem(
      "english-cut-practice-verb-speed-best",
      String(correctCount)
    );
  }
}, [mode, verbSpeedResults, verbSpeedBestScore]);

  if (mode === "top") {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
          <p className="mb-4 text-sm tracking-[0.25em] text-stone-500">
            English Cut Practice
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            英文を切る稽古
          </h1>
          <p className="mt-5 text-lg leading-8 text-stone-700">
            どこまで主語？を減らす小さな練習。
          </p>
          <p className="mt-8 max-w-xl leading-8 text-stone-600">
            英文を読むとき、最初に止まりやすいのは「主語がどこまで続くのか」です。
            まずは、主語の終わりを見つける感覚にふれてみます。
          </p>

         <div className="mt-10 grid gap-4">
            <button
              onClick={startPractice}
              className="rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-sm transition hover:bg-stone-100"
            >
              <p className="text-sm text-stone-500">練習</p>
 <p className="mt-3 text-xl font-semibold text-stone-900">
  主語をなぞる
</p>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                主語だと思うところを、文頭からなぞります。
                時間を気にせず、1問ずつ確認します。
              </p>
            </button>

<button
  onClick={startSpeedMode}
  className="rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-sm transition hover:bg-stone-100"
>
  <p className="text-sm text-stone-500">30秒</p>
<p className="mt-3 text-xl font-semibold text-stone-900">
  主語を切る
</p>
<p className="mt-3 text-sm leading-7 text-stone-600">
  主語のかたまりの最後の単語をタップします。
  30秒で、主語の切れ目を見つけます。
</p>
</button>
<button
  onClick={startVerbMode}
  className="rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-sm transition hover:bg-stone-100"
>
  <p className="text-sm text-stone-500">動詞</p>
  <p className="mt-3 text-xl font-semibold text-stone-900">
    動詞を見つける
  </p>
  <p className="mt-3 text-sm leading-7 text-stone-600">
    文全体の動詞をタップします。
    主語のかたまりが見えると、動詞も見つけやすくなります。
  </p>
</button>
<button
  onClick={startVerbSpeedMode}
  className="rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-sm transition hover:bg-stone-100"
>
  <p className="text-sm text-stone-500">30秒</p>
  <p className="mt-3 text-xl font-semibold text-stone-900">
    動詞を30秒で探す
  </p>
  <p className="mt-3 text-sm leading-7 text-stone-600">
    文全体の動詞をタップします。
    30秒で、何問見つけられるか試します。
  </p>
</button>
          </div>
        </div>
      </main>
    );
  }

  if (mode === "practice" && finished) {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
          <p className="mb-4 text-sm tracking-[0.25em] text-stone-500">RESULT</p>
          <h1 className="text-3xl font-semibold">稽古の結果</h1>
          <p className="mt-6 text-xl">
            {practiceQuestions.length}問中 {practiceScore}問 正解
          </p>
          <p className="mt-6 leading-8 text-stone-600">
            主語の終わりが見えると、その後ろにある動詞も見つけやすくなります。
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              onClick={startPractice}
              className="rounded-full border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
            >
              もう一度やる
            </button>

            <button
              onClick={backToTop}
              className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
            >
              トップに戻る
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (mode === "practice") {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
          <div className="mb-8 flex items-center justify-between text-sm text-stone-500">
            <span>
             {currentIndex + 1} / {practiceQuestions.length}
            </span>
            <span>主語だと思うところを、文頭からなぞる</span>
          </div>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-stone-500">英文</p>

            <div
              className="mt-5 select-none text-2xl leading-[2.3] tracking-tight sm:text-3xl"
              onPointerLeave={resetTrace}
              onPointerUp={finishTrace}
              onPointerCancel={resetTrace}
            >
              {current.words.map((word, index) => {
                const selected = isSelected(index);
                const correctSubject = isCorrectSubject(index);
                const afterSubject = answered && index > current.subjectEndIndex;
                const missingSubject =
                  answered &&
                  selectedEnd !== null &&
                  selectedEnd < current.subjectEndIndex &&
                  index > selectedEnd &&
                  index <= current.subjectEndIndex;
                const extraSelection =
                  answered &&
                  selectedEnd !== null &&
                  selectedEnd > current.subjectEndIndex &&
                  index > current.subjectEndIndex &&
                  index <= selectedEnd;

                return (
                  <span
                    key={`${current.id}-${word}-${index}`}
                    onPointerDown={(event) => startTrace(index, event)}
                    onPointerEnter={() => moveTrace(index)}
                    onPointerMove={(event) => {
                      if (!isTracing) return;

                      const target = document.elementFromPoint(
                        event.clientX,
                        event.clientY
                      );
                      const wordIndex = target?.getAttribute("data-word-index");

                      if (wordIndex !== null && wordIndex !== undefined) {
                        moveTrace(Number(wordIndex));
                      }
                    }}
                    data-word-index={index}
                    className={[
                      "inline-block touch-none rounded-md border px-1.5 py-0.5 transition",
                      !answered && "cursor-pointer border-transparent",
                      selected && !answered && "bg-amber-100",
                      answered &&
                        correctSubject &&
                        "border-amber-300 bg-amber-100 text-stone-950",
                      missingSubject && "border-orange-200 bg-orange-100 text-orange-800",
                      extraSelection && "border-rose-200 bg-rose-100 text-rose-800",
                      afterSubject && !extraSelection && "border-transparent text-stone-400",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {word}
                    {index < current.words.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </div>

            {notice && <p className="mt-4 text-sm text-stone-500">{notice}</p>}

            {answered && (
              <div className="mt-8 rounded-2xl bg-stone-50 p-5">
                <p className="font-medium">
                  {isCorrect
                    ? "正解です。"
                    : isShort
                      ? "少し短いです。"
                      : isLong
                        ? "少し長いです。"
                        : "ここではありません。"}
                </p>
                <p className="mt-3 text-stone-700">{current.translation}</p>
                <p className="mt-4 leading-8 text-stone-700">
                  {current.explanation}
                </p>

                <button
                  onClick={nextQuestion}
                  className="rounded-full border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
                >
                  {currentIndex + 1 >= questions.length ? "結果を見る" : "次の問題へ"}
                </button>
              </div>
            )}
          </section>

          <p className="mt-8 text-sm leading-7 text-stone-500">
            ここでは文法用語を増やすより、まず「主語のかたまり」を見る練習をします。
          </p>
        </div>
      </main>
    );
  }

  if (mode === "speedCountdown") {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
          <p className="mb-5 text-sm tracking-[0.25em] text-stone-500">
            30秒で切る
          </p>
          <div className="text-7xl font-semibold tracking-tight text-stone-900">
            {countdown > 0 ? countdown : "はじめ"}
          </div>
<p className="text-sm text-stone-500">
  主語のかたまりの最後の単語をタップ
</p>
        </div>
      </main>
    );
  }
  if (mode === "verbSpeedCountdown") {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="mb-5 text-sm tracking-[0.25em] text-stone-500">
          動詞を30秒で探す
        </p>
        <div className="text-7xl font-semibold tracking-tight text-stone-900">
          {countdown > 0 ? countdown : "はじめ"}
        </div>
        <p className="mt-8 text-stone-600">
          文全体の動詞をタップします。
        </p>
      </div>
    </main>
  );
}
if (mode === "verb") {
  if (verbFinished) {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
          <p className="mb-4 text-sm tracking-[0.25em] text-stone-500">
            VERB RESULT
          </p>
          <h1 className="text-3xl font-semibold">動詞の結果</h1>

          <p className="mt-6 text-xl">
            {verbQuestions.length}問中 {verbScore}問 正解
          </p>

          <p className="mt-6 leading-8 text-stone-600">
            文全体の動詞が見えると、英文の骨格も見えやすくなります。
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              onClick={startVerbMode}
              className="rounded-full border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
            >
              もう一度やる
            </button>
<button
  onClick={startVerbSpeedMode}
  className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
>
  30秒で探す
</button>
            <button
              onClick={backToTop}
              className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
            >
              トップに戻る
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <div className="mb-8 flex items-center justify-between text-sm text-stone-500">
          <span>
            {verbIndex + 1} / {verbQuestions.length}
          </span>
          <span>文全体の動詞をタップする</span>
        </div>

        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm text-stone-500">英文</p>

          <div className="mt-5 select-none text-2xl leading-[2.3] tracking-tight sm:text-3xl">
            {verbQuestion.words.map((word, index) => {
              const selected = verbSelectedIndex === index;
              const correctVerb = verbAnswered && index === verbAnswerIndex;
              const wrongSelected =
                verbAnswered && selected && index !== verbAnswerIndex;
              const inSubject =
                verbAnswered && index <= verbQuestion.subjectEndIndex;
              const afterSubject =
                verbAnswered && index > verbQuestion.subjectEndIndex;

              return (
                <button
                  key={`${verbQuestion.id}-${word}-${index}`}
                  type="button"
                  onClick={() => answerVerb(index)}
                  disabled={verbAnswered}
                  className={[
                    "inline-block touch-manipulation rounded-md border border-transparent px-1.5 py-0.5 text-left transition",
                    !verbAnswered && "cursor-pointer hover:bg-amber-50",
                    correctVerb &&
                      "border-emerald-300 bg-emerald-100 text-emerald-900",
                    wrongSelected &&
                      "border-rose-200 bg-rose-100 text-rose-800",
                    verbAnswered &&
                      inSubject &&
                      !correctVerb &&
                      !wrongSelected &&
                      "bg-amber-50 text-stone-700",
                    verbAnswered &&
                      afterSubject &&
                      !correctVerb &&
                      !wrongSelected &&
                      "text-stone-400",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {word}
                  {index < verbQuestion.words.length - 1 ? " " : ""}
                </button>
              );
            })}
          </div>

          {verbAnswered && (
            <div className="mt-8 rounded-2xl bg-stone-50 p-5">
              <p
                className={[
                  "font-medium",
                  verbIsCorrect ? "text-emerald-700" : "text-rose-700",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {verbIsCorrect ? "正解です。" : "ここではありません。"}
              </p>

              <p className="mt-3 text-stone-700">{verbQuestion.translation}</p>

              <p className="mt-4 leading-8 text-stone-700">
                文全体の動詞は「{verbQuestion.words[verbAnswerIndex]}」です。
              </p>

              <p className="mt-3 leading-8 text-stone-700">
                主語は「
                {verbQuestion.words
                  .slice(0, verbQuestion.subjectEndIndex + 1)
                  .join(" ")}
                」までです。主語の中に動詞っぽい単語があっても、
                文全体の動詞とは限りません。
              </p>

              <button
                onClick={nextVerbQuestion}
                className="mt-6 rounded-full border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
              >
                {verbIndex + 1 >= verbQuestions.length
                  ? "結果を見る"
                  : "次の問題へ"}
              </button>
            </div>
          )}
        </section>

        <p className="mt-8 text-sm leading-7 text-stone-500">
          ここでは、文全体を動かしている動詞を見つけます。
        </p>
      </div>
    </main>
  );
}
if (mode === "verbSpeed") {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <div className="mb-8 flex items-center justify-between text-sm text-stone-500">
          <span>残り {verbSpeedTimeLeft} 秒</span>
          <span>{verbSpeedResults.length} 問</span>
        </div>

        <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm text-stone-500">文全体の動詞をタップ</p>

          <div className="mt-5 select-none text-2xl leading-[2.3] tracking-tight sm:text-3xl">
            {verbSpeedQuestion.words.map((word, index) => {
              const selected = verbSpeedSelectedIndex === index;
              const correctVerb =
                verbSpeedFeedback && index === verbSpeedAnswerIndex;
              const wrongSelected =
                verbSpeedFeedback &&
                selected &&
                index !== verbSpeedAnswerIndex;
              const inSubject =
                verbSpeedFeedback &&
                index <= verbSpeedQuestion.subjectEndIndex;
              const afterSubject =
                verbSpeedFeedback &&
                index > verbSpeedQuestion.subjectEndIndex;

              return (
                <button
                  key={`${verbSpeedQuestion.id}-${word}-${index}`}
                  type="button"
                  onClick={() => answerVerbSpeed(index)}
                  disabled={Boolean(verbSpeedFeedback)}
                  className={[
                    "inline-block touch-manipulation rounded-md border border-transparent px-1.5 py-0.5 text-left transition",
                    !verbSpeedFeedback && "cursor-pointer hover:bg-amber-50",
                    correctVerb &&
                      "border-emerald-300 bg-emerald-100 text-emerald-900",
                    wrongSelected &&
                      "border-rose-200 bg-rose-100 text-rose-800",
                    verbSpeedFeedback &&
                      inSubject &&
                      !correctVerb &&
                      !wrongSelected &&
                      "bg-amber-50 text-stone-700",
                    verbSpeedFeedback &&
                      afterSubject &&
                      !correctVerb &&
                      !wrongSelected &&
                      "text-stone-400",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {word}
                  {index < verbSpeedQuestion.words.length - 1 ? " " : ""}
                </button>
              );
            })}
          </div>

          {verbSpeedFeedback && (
            <div
              className={[
                "mt-8 rounded-2xl border px-5 py-4 text-center text-lg font-medium",
                verbSpeedFeedback === "正解" &&
                  "border-emerald-200 bg-emerald-50 text-emerald-800",
                verbSpeedFeedback !== "正解" &&
                  "border-rose-200 bg-rose-50 text-rose-800",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {verbSpeedFeedback}
            </div>
          )}
        </section>

        <p className="mt-8 text-sm leading-7 text-stone-500">
          主語の中にある動詞っぽい単語ではなく、文全体の動詞を探します。
        </p>
      </div>
    </main>
  );
}
  if (mode === "speed") {
    return (
      <main className="min-h-screen bg-stone-50 text-stone-900">
        <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
          <div className="mb-8 flex items-center justify-between text-sm text-stone-500">
            <span>残り {speedTimeLeft} 秒</span>
            <span>{speedResults.length} 問</span>
          </div>

          <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm text-stone-500">主語のかたまりの最後の単語をタップします。</p>

            <div className="mt-5 select-none text-2xl leading-[2.3] tracking-tight sm:text-3xl">
              {speedQuestion.words.map((word, index) => {
                const selected =
                  speedSelectedEndIndex !== null && index <= speedSelectedEndIndex;
                const correctSubject =
                  speedSelectedEndIndex !== null && index <= speedQuestion.subjectEndIndex;
                const missingSubject =
                  speedSelectedEndIndex !== null &&
                  speedSelectedEndIndex < speedQuestion.subjectEndIndex &&
                  index > speedSelectedEndIndex &&
                  index <= speedQuestion.subjectEndIndex;
                const extraSelection =
                  speedSelectedEndIndex !== null &&
                  speedSelectedEndIndex > speedQuestion.subjectEndIndex &&
                  index > speedQuestion.subjectEndIndex &&
                  index <= speedSelectedEndIndex;
                const afterSubject =
                  speedSelectedEndIndex !== null &&
                  index > speedQuestion.subjectEndIndex &&
                  !extraSelection;

                return (
                  <button
                    key={`${speedQuestion.id}-${word}-${index}`}
                    type="button"
                    onClick={() => answerSpeed(index)}
                    disabled={Boolean(speedFeedback)}
                    className={[
                      "inline-block touch-manipulation rounded-md border border-transparent px-1.5 py-0.5 text-left transition",
                      !speedFeedback && "cursor-pointer hover:bg-amber-50",
                      selected && !speedFeedback && "bg-amber-50",
                      speedFeedback && correctSubject && "border-amber-300 bg-amber-100 text-stone-950",
                      speedFeedback && missingSubject && "border-orange-200 bg-orange-100 text-orange-800",
                      speedFeedback && extraSelection && "border-rose-200 bg-rose-100 text-rose-800",
                      speedFeedback && afterSubject && "text-stone-400",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {word}
                    {index < speedQuestion.words.length - 1 ? " " : ""}
                  </button>
                );
              })}
            </div>

          {speedFeedback && (
  <div
    className={[
      "mt-8 rounded-2xl border px-5 py-4 text-center text-lg font-medium",
      speedFeedback === "正解" &&
        "border-emerald-200 bg-emerald-50 text-emerald-800",
      speedFeedback === "短い" &&
        "border-orange-200 bg-orange-50 text-orange-800",
      speedFeedback === "長い" &&
        "border-rose-200 bg-rose-50 text-rose-800",
    ]
      .filter(Boolean)
      .join(" ")}
  >
    {speedFeedback}
  </div>
)}
          </section>

  <p className="mt-8 text-sm leading-7 text-stone-500">
  1文につき1回だけ切ります。結果画面で、あとから解説を確認できます。
</p>
        </div>
      </main>
    );
  }
if (mode === "verbSpeedResult") {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <p className="mb-4 text-sm tracking-[0.25em] text-stone-500">
          VERB RESULT
        </p>
        <h1 className="text-3xl font-semibold">動詞30秒の結果</h1>

        <p className="mt-6 text-lg text-stone-700">
          {verbSpeedResults.length}問中 {verbSpeedCorrectCount}問 正解
        </p>

        <p className="mt-3 text-stone-600">
          自己ベスト：
          {Math.max(verbSpeedBestScore, verbSpeedCorrectCount)}問
          {verbSpeedIsNewBest ? "（更新）" : ""}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
            <p className="text-sm text-emerald-700">正解</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-900">
              {verbSpeedCorrectCount}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-white p-4 shadow-sm">
            <p className="text-sm text-stone-500">ミス</p>
            <p className="mt-2 text-2xl font-semibold">
              {verbSpeedWrongCount}
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {verbSpeedResults.map((item, index) => {
            const answerIndex = getMainVerbIndex(item.question);
            const isOpen =
              openExplanationId === `verb-speed-${item.question.id}-${index}`;

            return (
              <section
                key={`verb-speed-${item.question.id}-${index}`}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className={[
                        "text-sm",
                        item.result === "correct" && "text-emerald-700",
                        item.result === "wrong" && "text-rose-700",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {index + 1}.{" "}
                      {item.result === "correct" ? "正解" : "ミス"}
                    </p>

                    <p className="mt-3 leading-8 text-stone-800">
                      {item.question.words.map((word, wordIndex) => {
                        const correctVerb = wordIndex === answerIndex;
                        const wrongSelected =
                          item.result === "wrong" &&
                          wordIndex === item.selectedIndex;
                        const inSubject =
                          wordIndex <= item.question.subjectEndIndex;

                        return (
                          <span
                            key={`verb-speed-result-${item.question.id}-${index}-${word}-${wordIndex}`}
                            className={[
                              correctVerb &&
                                "rounded-md border border-emerald-300 bg-emerald-100 px-1 py-0.5 text-emerald-900",
                              wrongSelected &&
                                "rounded-md border border-rose-200 bg-rose-100 px-1 py-0.5 text-rose-800",
                              inSubject &&
                                !correctVerb &&
                                !wrongSelected &&
                                "rounded-md bg-amber-50 px-1 py-0.5 text-stone-700",
                              !inSubject &&
                                !correctVerb &&
                                !wrongSelected &&
                                "text-stone-400",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          >
                            {word}
                            {wordIndex < item.question.words.length - 1
                              ? " "
                              : ""}
                          </span>
                        );
                      })}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setOpenExplanationId(
                        isOpen
                          ? null
                          : `verb-speed-${item.question.id}-${index}`
                      )
                    }
                    className="shrink-0 rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-600 transition hover:bg-stone-100"
                  >
                    {isOpen ? "閉じる" : "解説"}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-5 rounded-xl bg-stone-50 p-4">
                    <p className="text-stone-700">
                      {item.question.translation}
                    </p>
                    <p className="mt-3 leading-7 text-stone-700">
                      文全体の動詞は「
                      {item.question.words[answerIndex]}
                      」です。主語は「
                      {item.question.words
                        .slice(0, item.question.subjectEndIndex + 1)
                        .join(" ")}
                      」までです。
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <button
            onClick={startVerbSpeedMode}
            className="rounded-full border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
          >
            もう一度やる
          </button>

          <button
            onClick={backToTop}
            className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
          >
            トップに戻る
          </button>
        </div>
      </div>
    </main>
  );
}
return (
  <main className="min-h-screen bg-stone-50 text-stone-900">
    <div className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <p className="mb-4 text-sm tracking-[0.25em] text-stone-500">
          RESULT
        </p>
        <h1 className="text-3xl font-semibold">30秒の結果</h1>

        <p className="mt-6 text-lg text-stone-700">
          {speedResults.length}問中 {speedCorrectCount}問 正解
        </p>

        <p className="mt-3 text-stone-600">
          自己ベスト：{Math.max(bestScore, speedCorrectCount)}問
          {isNewBest ? "（更新）" : ""}
        </p>

        <p className="mt-6 leading-8 text-stone-600">
          {getResultComment(speedCorrectCount, speedResults.length, isNewBest)}
        </p>

<div className="mt-8 grid grid-cols-3 gap-3">
  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
    <p className="text-sm text-emerald-700">正解</p>
    <p className="mt-2 text-2xl font-semibold text-emerald-900">
      {speedCorrectCount}
    </p>
  </div>

<div className="rounded-2xl border border-orange-100 bg-orange-50/40 p-4 shadow-sm">
  <p className="text-sm text-orange-700">短い</p>
  <p className="mt-2 text-2xl font-semibold text-orange-900">{speedShortCount}</p>
</div>

<div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4 shadow-sm">
  <p className="text-sm text-rose-700">長い</p>
  <p className="mt-2 text-2xl font-semibold text-rose-900">{speedLongCount}</p>
</div>
</div>

        <div className="mt-8 space-y-4">
          {speedResults.map((item, index) => {
            const isOpen = openExplanationId === `${item.question.id}-${index}`;

            return (
              <section
                key={`${item.question.id}-${index}`}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                   <p
  className={[
    "text-sm",
    item.result === "correct" && "text-emerald-700",
    item.result === "short" && "text-orange-700",
    item.result === "long" && "text-rose-700",
  ]
    .filter(Boolean)
    .join(" ")}
>
  {index + 1}. {getSpeedLabel(item.result)}
</p>
                    <p className="mt-3 leading-8 text-stone-800">
                      {item.question.words.map((word, wordIndex) => {
                        const correctSubject = wordIndex <= item.question.subjectEndIndex;
                        const missingSubject =
                          item.result === "short" &&
                          wordIndex > item.selectedEndIndex &&
                          wordIndex <= item.question.subjectEndIndex;
                        const extraSelection =
                          item.result === "long" &&
                          wordIndex > item.question.subjectEndIndex &&
                          wordIndex <= item.selectedEndIndex;
                        const afterSubject =
                          wordIndex > item.question.subjectEndIndex && !extraSelection;

                        return (
                          <span
                            key={`${item.question.id}-${index}-${word}-${wordIndex}`}
                            className={[
                              correctSubject &&
                                "rounded-md border border-amber-300 bg-amber-100 px-1 py-0.5",
                              missingSubject &&
                                "rounded-md border border-orange-200 bg-orange-100 px-1 py-0.5 text-orange-800",
                              extraSelection &&
                                "rounded-md border border-rose-200 bg-rose-100 px-1 py-0.5 text-rose-800",
                              afterSubject && "text-stone-400",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          >
                            {word}
                            {wordIndex < item.question.words.length - 1 ? " " : ""}
                          </span>
                        );
                      })}
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setOpenExplanationId(isOpen ? null : `${item.question.id}-${index}`)
                    }
                    className="shrink-0 rounded-full border border-stone-300 px-3 py-1.5 text-xs text-stone-600 transition hover:bg-stone-100"
                  >
                    {isOpen ? "閉じる" : "解説"}
                  </button>
                </div>

                {isOpen && (
                  <div className="mt-5 rounded-xl bg-stone-50 p-4">
                    <p className="text-stone-700">{item.question.translation}</p>
                    <p className="mt-3 leading-7 text-stone-700">
                      {item.question.explanation}
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
<button
  onClick={startSpeedMode}
  className="rounded-full border border-amber-300 bg-amber-50 px-6 py-3 text-sm font-medium text-stone-900 transition hover:bg-amber-100"
>
  もう一度やる
</button>

          <button
            onClick={backToTop}
            className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
          >
            トップに戻る
          </button>
        </div>
      </div>
    </main>
  );
}