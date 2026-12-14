/**
 * 챗봇 서비스 - 사용자 메시지 분석 → 정부지원 검색
 */
const { searchAll } = require("./searchService");

const KEYWORDS = {
  창업: { field: "창업", label: "창업지원" },
  자금: { field: "자금", label: "자금지원" },
  교육: { field: "교육", label: "교육지원" },
  상권: { field: "상권", label: "상권분석" },
  마케팅: { field: "마케팅", label: "마케팅지원" },
  기술: { field: "기술", label: "기술지원" },
  인력: { field: "인력", label: "인력지원" },
  해외: { field: "수출", label: "해외진출" },
};

const REGIONS = ["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"];

function parseMessage(msg) {
  const text = msg.trim();
  let field = null;
  let region = null;
  let keyword = null;

  for (const [key, val] of Object.entries(KEYWORDS)) {
    if (text.includes(key)) { field = val.field; break; }
  }

  for (const r of REGIONS) {
    if (text.includes(r)) { region = r; break; }
  }

  keyword = text.replace(/지원|자금|창업|도와줘|알려줘|검색|찾아줘|어떤|있어|관련/g, "").trim();
  if (keyword.length < 2) keyword = null;

  return { field, region, keyword, original: text };
}

async function handleChat(msg) {
  const parsed = parseMessage(msg);

  // 인사말
  if (/^(안녕|하이|헬로|반갑)/.test(parsed.original)) {
    return {
      text: "안녕하세요! 🙋 소상공인 창업 지원자금 검색 챗봇입니다.\n\n이렇게 물어보세요:\n• \"창업 자금 알려줘\"\n• \"서울 창업 지원\"\n• \"마케팅 지원\"\n• \"경기도 자금\"",
      suggestions: ["창업 자금", "교육 지원", "서울 창업", "마케팅 지원"],
    };
  }

  // 검색 수행
  const results = await searchAll({ field: parsed.field, region: parsed.region, keyword: parsed.keyword });

  if (!results || results.length === 0) {
    return {
      text: `🔍 "${parsed.original}"에 대한 검색 결과가 없습니다.\n\n다른 키워드로 검색해보세요!`,
      suggestions: ["창업 자금", "교육 지원", "서울 창업", "마케팅 지원"],
    };
  }

  const formatted = results.slice(0, 5).map((item, i) => {
    const name = item.BizAsstNm || item.plancn || item.title || "제목 없음";
    const inst = item.SportInsttNm || item.sportInsttNm || item.mngtInsttNm || "";
    const amount = item.SportAmt || item.sportAmt || "";
    const period = item.AplyPrdCn || item.aplyPrdCn || "";
    return `${i + 1}. **${name}**\n   ${inst ? "기관: " + inst : ""}${amount ? " | 지원금: " + amount : ""}${period ? "\n   기간: " + period : ""}`;
  }).join("\n\n");

  return {
    text: `📋 검색 결과 (${results.length}건)\n\n${formatted}${results.length > 5 ? `\n\n...외 ${results.length - 5}건 더 있음` : ""}`,
    count: results.length,
    suggestions: ["더 자세히", "다른 키워드 검색"],
  };
}

module.exports = { handleChat, parseMessage };
